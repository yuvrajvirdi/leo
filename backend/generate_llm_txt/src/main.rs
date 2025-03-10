use common::{DatabaseClient, SupabaseClient, TableName};
use lambda_http::{run, service_fn, tracing, Body, Error, Request, Response};
use serde_json;
use std::env;

#[tokio::main]
async fn main() -> Result<(), Error> {
    tracing::init_default_subscriber();

    let supabase_url =
        env::var("SUPABASE_URL").expect("SUPABASE_URL environment variable is required");
    let supabase_anon_key =
        env::var("SUPABASE_ANON_KEY").expect("SUPABASE_ANON_KEY environment variable is required");
    let supabase_service_key = env::var("SUPABASE_SERVICE_ROLE_KEY")
        .expect("SUPABASE_SERVICE_ROLE_KEY environment variable is required");

    let db_client = SupabaseClient::new(&supabase_url, &supabase_anon_key, &supabase_service_key);

    run(service_fn(|event| process_event(event, &db_client))).await
}

/// This is the main body for the function.
/// Write your code inside it.
/// There are some code example in the following URLs:
/// - https://github.com/awslabs/aws-lambda-rust-runtime/tree/main/examples
async fn process_event(
    event: Request,
    db_client: &impl DatabaseClient,
) -> Result<Response<Body>, Error> {
    let records: common::ApiKey = db_client
        .get_record(
            &TableName::ApiKeyTable.to_string(),
            "d7ff114a-7905-44ad-a8ec-accb9e6cc7ca",
            "id",
        )
        .await
        .map_err(|e| Error::from(e.to_string()))?;
    println!("records: {:?}", records);

    Ok(Response::builder()
        .status(200)
        .header("content-type", "application/json")
        .body(serde_json::to_string(&records)?.into())
        .map_err(Error::from)?)
}
