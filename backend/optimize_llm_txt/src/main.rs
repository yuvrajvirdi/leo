use common::{
    ApiKey, DatabaseClient, Job, JobStatus, JobStatusType, JobType, KeyType, OpenAIClient,
    OpenAIClientImpl, S3Client, S3ClientImpl, SupabaseClient, TableName,
};
use lambda_http::{run, service_fn, tracing, Body, Error, Request, Response};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::env;
use std::str::FromStr;

struct LambdaContext {
    db_client: SupabaseClient,
    s3_client: S3ClientImpl,
    bucket_name: String,
}

impl LambdaContext {
    pub async fn new() -> Self {
        let supabase_url =
            env::var("SUPABASE_URL").expect("SUPABASE_URL environment variable is required");
        let supabase_anon_key = env::var("SUPABASE_ANON_KEY")
            .expect("SUPABASE_ANON_KEY environment variable is required");
        let supabase_service_key = env::var("SUPABASE_SERVICE_ROLE_KEY")
            .expect("SUPABASE_SERVICE_ROLE_KEY environment variable is required");
        let s3_access_key =
            env::var("S3_ACCESS_KEY").expect("S3_ACCESS_KEY environment variable is required");
        let s3_secret_key =
            env::var("S3_SECRET_KEY").expect("S3_SECRET_KEY environment variable is required");
        let s3_endpoint_url =
            env::var("S3_ENDPOINT_URL").expect("S3_ENDPOINT_URL environment variable is required");
        let bucket_name =
            env::var("S3_BUCKET_NAME").expect("S3_BUCKET_NAME environment variable is required");

        let db_client =
            SupabaseClient::new(&supabase_url, &supabase_anon_key, &supabase_service_key);
        let s3_client = S3ClientImpl::new(&s3_access_key, &s3_secret_key, &s3_endpoint_url).await;

        Self {
            db_client,
            s3_client,
            bucket_name,
        }
    }

    // Create an OpenAI client with the given API key and key type
    pub async fn create_openai_client(&self, api_key: &str, key_type: KeyType) -> OpenAIClientImpl {
        OpenAIClientImpl::new(api_key, key_type).await
    }
}

#[derive(Debug, Deserialize)]
struct OptimizeLlmRequest {
    user_id: String,
    job_id: String,
    api_key_id: String,
    object_key: String,
    llm_provider: String,
    model: String,
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    tracing::init_default_subscriber();
    println!("Starting LLM Optimize Lambda function");

    let lambda_context = LambdaContext::new().await;
    println!("Lambda context initialized");

    run(service_fn(|event| process_event(event, &lambda_context))).await?;
    Ok(())
}

/// Processes a Lambda event for LLM optimization jobs.
///
/// Extracts job details from the event payload, retrieves the API key,
/// gets the content from S3, sends it to the LLM for optimization,
/// and stores the optimized content back in S3.
///
/// Expected event payload shape:
/// ```json
/// {
///     "user_id": "456",       // ID of the user who initiated the job
///     "job_id": "123",        // Unique identifier for the job
///     "api_key_id": "789",    // ID of the API key to use
///     "object_key": "path/to/content", // S3 object key of the content to optimize
///     "llm_provider": "openai", // LLM provider to use (must match the API key type)
///     "model": "gpt-4"        // Model to use for optimization
/// }
/// ```
async fn process_event(
    event: Request,
    lambda_context: &LambdaContext,
) -> Result<Response<Body>, Error> {
    let body = event.body().to_vec();
    let payload: OptimizeLlmRequest = serde_json::from_slice(&body).map_err(|e| {
        let error_msg = format!("Failed to parse request body: {}", e);
        println!("{}", error_msg);
        tracing::error!("{}", error_msg);
        Error::from(error_msg)
    })?;

    println!("Processing LLM optimization request: {:?}", payload);

    // Save processing status
    save_status(
        &payload.job_id,
        &payload.user_id,
        JobStatusType::Processing,
        &lambda_context.db_client,
    )
    .await?;

    // Get API key from database
    let api_key = lambda_context
        .db_client
        .get_record::<ApiKey>(
            &TableName::ApiKeyTable.to_string(),
            &payload.api_key_id,
            "id",
        )
        .await
        .map_err(|e| {
            let error_msg = format!("Failed to retrieve API key: {}", e);
            println!("{}", error_msg);
            tracing::error!("{}", error_msg);
            Error::from(error_msg)
        })?;

    // Verify that the API key type matches the requested LLM provider
    let requested_key_type = KeyType::from_str(&payload.llm_provider).map_err(|_| {
        let error_msg = format!("Invalid LLM provider: {}", payload.llm_provider);
        println!("{}", error_msg);
        tracing::error!("{}", error_msg);
        Error::from(error_msg)
    })?;

    if api_key.key_type != requested_key_type {
        let error_msg = format!(
            "API key type ({:?}) does not match requested LLM provider ({:?})",
            api_key.key_type, requested_key_type
        );
        println!("{}", error_msg);
        tracing::error!("{}", error_msg);

        save_failed_status(
            &payload.job_id,
            Some(&payload.user_id),
            &error_msg,
            &lambda_context.db_client,
        )
        .await?;

        return create_error_response(&error_msg);
    }

    // Use a helper function to handle errors with proper async status saving
    match process_optimization(&payload, lambda_context, &api_key).await {
        Ok(optimized_key) => {
            // Save job record
            save_job(
                &payload.job_id,
                &payload.user_id,
                JobType::LlmOptimize,
                &lambda_context.db_client,
            )
            .await?;

            // Save completed status
            save_status(
                &payload.job_id,
                &payload.user_id,
                JobStatusType::Completed,
                &lambda_context.db_client,
            )
            .await?;

            // Return success response
            Ok(Response::builder()
                .status(200)
                .header("Content-Type", "application/json")
                .body(Body::from(
                    json!({
                        "jobId": payload.job_id,
                        "userId": payload.user_id,
                        "status": "completed",
                        "message": "Successfully optimized content",
                        "objectKey": optimized_key
                    })
                    .to_string(),
                ))?)
        }
        Err(error_msg) => {
            // If we get an error, try to save the failed status
            if let Err(save_err) = save_failed_status(
                &payload.job_id,
                Some(&payload.user_id),
                &error_msg,
                &lambda_context.db_client,
            )
            .await
            {
                println!("Failed to save error status: {}", save_err);
            }

            Err(Error::from(error_msg))
        }
    }
}

/// Helper function to handle the optimization process
/// Returns the S3 key of the optimized content or an error message
async fn process_optimization(
    payload: &OptimizeLlmRequest,
    lambda_context: &LambdaContext,
    api_key: &ApiKey,
) -> Result<String, String> {
    // Get content from S3
    let content = lambda_context
        .s3_client
        .get_object_as_string(&lambda_context.bucket_name, &payload.object_key)
        .await
        .map_err(|e| {
            let error_msg = format!("Failed to retrieve content from S3: {}", e);
            println!("{}", error_msg);
            tracing::error!("{}", error_msg);
            error_msg
        })?;

    // Create OpenAI client and send content for optimization
    let openai_client = lambda_context
        .create_openai_client(&api_key.encrypted_key, api_key.key_type.clone())
        .await;

    let optimized_content = openai_client
        .create_chat_completion_single_message(content, payload.model.clone())
        .await
        .map_err(|e| {
            let error_msg = format!("Failed to optimize content with LLM: {}", e);
            println!("{}", error_msg);
            tracing::error!("{}", error_msg);
            error_msg
        })?;

    // Save optimized content to S3
    let optimized_key = format!("{}/{}/{}", payload.user_id, "llm_optimize", payload.job_id);

    lambda_context
        .s3_client
        .put_object(
            &lambda_context.bucket_name,
            &optimized_key,
            optimized_content.as_bytes(),
        )
        .await
        .map_err(|e| {
            let error_msg = format!("Failed to save optimized content to S3: {}", e);
            println!("{}", error_msg);
            tracing::error!("{}", error_msg);
            error_msg
        })?;

    Ok(optimized_key)
}

fn create_error_response(message: &str) -> Result<Response<Body>, Error> {
    println!("Error: {}", message);
    tracing::error!("Error: {}", message);
    Ok(Response::builder()
        .status(400)
        .header("Content-Type", "application/json")
        .body(Body::from(json!({ "error": message }).to_string()))?)
}

async fn save_failed_status(
    job_id: &str,
    user_id: Option<&str>,
    error_message: &str,
    db_client: &SupabaseClient,
) -> Result<(), Error> {
    let log_message = format!(
        "Saving failed status for job: {}, with error: {}",
        job_id, error_message
    );
    println!("{}", log_message);
    tracing::info!("{}", log_message);

    let job_status = JobStatus {
        job_id: job_id.to_string(),
        status: JobStatusType::Failed,
        error_message: Some(error_message.to_string()),
        user_id: user_id.map(|id| id.to_string()),
        updated_at: chrono::Utc::now().to_rfc3339(),
    };
    db_client
        .upsert_record(
            &TableName::JobStatusTable.to_string(),
            &job_status,
            "job_id",
        )
        .await?;
    Ok(())
}

async fn save_status(
    job_id: &str,
    user_id: &str,
    status: JobStatusType,
    db_client: &SupabaseClient,
) -> Result<(), Error> {
    let log_message = format!("Saving status for job: {}, with status: {}", job_id, status);
    println!("{}", log_message);
    tracing::info!("{}", log_message);

    let job_status = JobStatus {
        job_id: job_id.to_string(),
        status,
        user_id: Some(user_id.to_string()),
        error_message: None,
        updated_at: chrono::Utc::now().to_rfc3339(),
    };
    db_client
        .upsert_record(
            &TableName::JobStatusTable.to_string(),
            &job_status,
            "job_id",
        )
        .await?;
    Ok(())
}

async fn save_job(
    job_id: &str,
    user_id: &str,
    job_type: JobType,
    db_client: &SupabaseClient,
) -> Result<(), Error> {
    let log_message = format!("Saving {} job: {}", job_type, job_id);
    println!("{}", log_message);
    tracing::info!("{}", log_message);

    let job = Job {
        id: job_id.to_string(),
        job_id: job_id.to_string(),
        user_id: user_id.to_string(),
        job_type,
        updated_at: chrono::Utc::now().to_rfc3339(),
    };
    db_client
        .upsert_record(&TableName::JobTable.to_string(), &job, "job_id")
        .await?;
    Ok(())
}
