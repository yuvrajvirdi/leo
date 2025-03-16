use common::{
    DatabaseClient, FirecrawlClient, FirecrawlClientImpl, Job, JobStatus, JobStatusType, JobType,
    S3Client, S3ClientImpl, SupabaseClient, TableName,
};
use lambda_http::{
    run, service_fn,
    tracing::{self},
    Body, Error, Request, Response,
};
use serde_json::json;
use std::env;

struct LambdaContext {
    db_client: SupabaseClient,
    firecrawl_client: FirecrawlClientImpl,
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
        let firecrawl_client = FirecrawlClientImpl::new().await;
        let s3_client = S3ClientImpl::new(&s3_access_key, &s3_secret_key, &s3_endpoint_url).await;

        Self {
            db_client,
            firecrawl_client,
            s3_client,
            bucket_name,
        }
    }
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    tracing::init_default_subscriber();

    let lambda_context = LambdaContext::new().await;

    run(service_fn(|event| process_event(event, &lambda_context))).await?;
    Ok(())
}

/// Processes a Lambda event for web scraping jobs.
///
/// Extracts job details from the event payload, scrapes the target URL using Firecrawl,
/// stores the scraped content in S3, and updates job status in the database.
/// Expected event payload shape:
/// ```json
/// {
///     "job_id": "123",     // Unique identifier for the job
///     "user_id": "456",    // ID of the user who initiated the job
///     "job_type": "scrape", // Type of job to perform (currently only "scrape" is supported)
///     "url": "https://aiugc.pro" // URL to scrape
/// }
/// ```
///
/// # Arguments
/// * `event` - The Lambda request containing job_id, user_id, job_type and url
/// * `lambda_context` - Context with database, Firecrawl and S3 clients
///
/// # Returns
/// Returns a JSON response with the job details on success, or an error response
/// if required fields are missing or processing fails.
///
async fn process_event(
    event: Request,
    lambda_context: &LambdaContext,
) -> Result<Response<Body>, Error> {
    let body = event.body().to_vec();
    let payload: serde_json::Value = serde_json::from_slice(&body)?;

    let job_id = match payload["job_id"].as_str() {
        Some(id) => id,
        None => {
            return create_error_response("Missing job_id field");
        }
    };

    let user_id = match payload["user_id"].as_str() {
        Some(id) => id,
        None => {
            save_failed_status(
                job_id,
                None,
                "Missing user_id field",
                &lambda_context.db_client,
            )
            .await?;
            return create_error_response("Missing user_id field");
        }
    };

    let job_type = match payload["job_type"].as_str() {
        Some(jt) => jt,
        None => {
            save_failed_status(
                job_id,
                Some(user_id),
                "Missing job_type field",
                &lambda_context.db_client,
            )
            .await?;
            return create_error_response("Missing job_type field");
        }
    };

    let url = match payload["url"].as_str() {
        Some(u) => u,
        None => {
            save_failed_status(
                job_id,
                Some(user_id),
                "Missing url field",
                &lambda_context.db_client,
            )
            .await?;
            return create_error_response("Missing url field");
        }
    };

    save_status(
        job_id,
        user_id,
        JobStatusType::Processing,
        &lambda_context.db_client,
    )
    .await?;

    // TODO: Improve error handling
    let firecrawl_response = lambda_context.firecrawl_client.scrape(url).await?;

    // TODO: Improve error handling
    lambda_context
        .s3_client
        .put_object(
            &lambda_context.bucket_name,
            format!("{}/{}/{}", user_id, job_type, job_id).as_str(),
            &firecrawl_response.as_bytes(),
        )
        .await?;

    save_job(job_id, user_id, JobType::Scrape, &lambda_context.db_client).await?;

    save_status(
        job_id,
        user_id,
        JobStatusType::Completed,
        &lambda_context.db_client,
    )
    .await?;

    Ok(Response::builder()
        .status(200)
        .header("Content-Type", "application/json")
        .body(Body::from(
            json!({
                "jobId": job_id,
                "jobType": job_type,
                "url": url
            })
            .to_string(),
        ))?)
}

fn create_error_response(message: &str) -> Result<Response<Body>, Error> {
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
    tracing::info!(
        "Saving failed status for job: {}, with error: {}",
        job_id,
        error_message
    );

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
    println!("Saving status for job: {}, with status: {}", job_id, status);
    tracing::info!("Saving status for job: {}, with status: {}", job_id, status);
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
    tracing::info!("Saving {} job: {}", job_type, job_id);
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
