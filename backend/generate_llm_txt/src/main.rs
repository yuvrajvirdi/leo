use common::{FirecrawlClientImpl, S3ClientImpl, SupabaseClient};
use lambda_http::{run, service_fn, tracing, Error, Request};
use std::env;

struct LambdaContext {
    db_client: SupabaseClient,
    firecrawl_client: FirecrawlClientImpl,
    s3_client: S3ClientImpl,
}

impl LambdaContext {
    pub fn new() -> Self {
        let supabase_url =
            env::var("SUPABASE_URL").expect("SUPABASE_URL environment variable is required");
        let supabase_anon_key =
            env::var("SUPABASE_ANON_KEY").expect("SUPABASE_ANON_KEY environment variable is required");
        let supabase_service_key = env::var("SUPABASE_SERVICE_ROLE_KEY")
            .expect("SUPABASE_SERVICE_ROLE_KEY environment variable is required");

        let db_client = SupabaseClient::new(&supabase_url, &supabase_anon_key, &supabase_service_key);
        let firecrawl_client = FirecrawlClientImpl::new();
        let s3_client = S3ClientImpl::new();
    }
}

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
    Ok(())
}

/// Processes an incoming Lambda event to handle web scraping jobs
///
/// This function performs the following steps:
/// 1. Parses the event payload to extract:
///    - Job ID that uniquely identifies this scraping request
///    - Target URL that needs to be scraped
/// 2. Sends the URL to the Firecrawl API for scraping
///    - Makes HTTP request to Firecrawl endpoint
///    - Retrieves scraped content response
/// 3. Stores the scraped content in AWS S3/R2 storage
///    - Uploads raw response data to designated bucket
/// 4. Updates job status in Supabase database
///    - Records job completion status
///    - Links to stored content location
///
/// # Arguments
/// * `event` - The Lambda function request event
/// * `db_client` - Database client for interacting with Supabase
///
/// # Returns
/// Returns a Lambda response indicating success/failure
async fn process_event(event: Request, db_client: &impl DatabaseClient) -> Result<(), Error> {
    // let records: common::ApiKey = db_client
    //     .get_record(
    //         &TableName::ApiKeyTable.to_string(),
    //         "d7ff114a-7905-44ad-a8ec-accb9e6cc7ca",
    //         "id",
    //     )
    //     .await
    //     .map_err(|e| Error::from(e.to_string()))?;
    // println!("records: {:?}", records);

    //  event: {
    //     "jobId": "123",
    //     "jobType": "scrape",
    //     "url": "https://www.google.com"
    // }

    // 1. parse the event
    // - get the job id from the event
    // - get the url to scrape
    // 2. send the url to the firecrawl API
    // - get the response
    // 3. save response to R2
    // 4. Save job id to supabase
    Ok(())
}
