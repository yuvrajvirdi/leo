use async_trait::async_trait;
use aws_config;
use aws_credential_types::Credentials;
use aws_sdk_s3::{
    primitives::{AggregatedBytes, ByteStream, SdkBody},
    Client,
};
use std::fmt;

#[derive(Debug)]
pub enum S3Error {
    PutObject(String),
    GetObject(String),
    // DeleteObject(String),
    // Configuration(String),
}

impl fmt::Display for S3Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            S3Error::PutObject(msg) => write!(f, "S3 put_object error: {}", msg),
            S3Error::GetObject(msg) => write!(f, "S3 get_object error: {}", msg),
            // S3Error::DeleteObject(msg) => write!(f, "S3 delete_object error: {}", msg),
            // S3Error::Configuration(msg) => write!(f, "S3 configuration error: {}", msg),
        }
    }
}

impl std::error::Error for S3Error {}

#[async_trait]
pub trait S3Client {
    /// Uploads data to an S3 bucket.
    ///
    /// # Arguments
    /// * `bucket` - The name of the S3 bucket
    /// * `key` - The object key/path in the bucket
    /// * `body` - The data to upload
    async fn put_object(&self, bucket: &str, key: &str, body: &[u8]) -> Result<(), S3Error>;

    /// Downloads data from an S3 bucket.
    ///
    /// # Arguments
    /// * `bucket` - The name of the S3 bucket
    /// * `key` - The object key/path in the bucket
    async fn get_object(&self, bucket: &str, key: &str) -> Result<Vec<u8>, S3Error>;

    /// Downloads data from an S3 bucket and returns it as a utf-8 string
    ///
    /// # Arguments
    /// * `bucket` - The name of the S3 bucket
    /// * `key` - The object key/path in the bucket
    async fn get_object_as_string(&self, bucket: &str, key: &str) -> Result<String, S3Error>;
}

#[derive(Debug)]
pub struct S3ClientImpl {
    client: Client,
}

impl S3ClientImpl {
    pub async fn new(access_key: &str, secret_key: &str, endpoint_url: &str) -> Self {
        let credentials = Credentials::from_keys(access_key, secret_key, None);
        let creds_provider =
            aws_credential_types::provider::SharedCredentialsProvider::new(credentials);

        let sdk_config = aws_config::SdkConfig::builder()
            .behavior_version(aws_config::BehaviorVersion::latest())
            .region(aws_config::Region::new("us-east-1"))
            .endpoint_url(endpoint_url)
            .credentials_provider(creds_provider)
            .build();

        let client = aws_sdk_s3::Client::new(&sdk_config);
        Self { client }
    }
}

#[async_trait]
impl S3Client for S3ClientImpl {
    async fn put_object(&self, bucket: &str, key: &str, body: &[u8]) -> Result<(), S3Error> {
        self.client
            .put_object()
            .bucket(bucket)
            .key(key)
            .body(ByteStream::from(SdkBody::from(body)))
            .send()
            .await
            .map(|_| ())
            .map_err(|e| {
                eprintln!("Error uploading object to S3: {:?}", e);
                S3Error::PutObject(format!(
                    "Error uploading file {key} to bucket {bucket}: {:?}",
                    e
                ))
            })
    }

    async fn get_object(&self, bucket: &str, key: &str) -> Result<Vec<u8>, S3Error> {
        // println!(
        //     "Getting object from bucket: {:?} with key: {:?}",
        //     bucket, key
        // );
        let resp = self
            .client
            .get_object()
            .bucket(bucket)
            .key(key)
            .send()
            .await
            .map_err(|e| {
                eprintln!("Error getting object from S3: {:?}", e);
                S3Error::GetObject(format!(
                    "Error getting file {key} from bucket {bucket}: {:?}",
                    e
                ))
            })?;

        // println!("Successfully retrieved object from S3, reading body...");

        resp.body
            .collect()
            .await
            .map_err(|e| {
                eprintln!("Error reading object body: {:?}", e);
                S3Error::GetObject(format!(
                    "Error reading body for file {key} from bucket {bucket}: {:?}",
                    e
                ))
            })
            .map(|body: AggregatedBytes| {
                let bytes = body.to_vec();
                // println!("Successfully read {} bytes from object", bytes.len());
                bytes
            })
    }

    async fn get_object_as_string(&self, bucket: &str, key: &str) -> Result<String, S3Error> {
        let body: Vec<u8> = self.get_object(bucket, key).await?;
        String::from_utf8(body).map_err(|e| {
            eprintln!("Error converting bytes to UTF-8 string: {}", e);
            S3Error::GetObject(format!("Error converting bytes to UTF-8 string: {}", e))
        })
    }
}

#[cfg(test)]
mod tests {
    // use super::*;

    // async fn get_test_client() -> S3ClientImpl {
    //     S3ClientImpl::new(
    //         "apikey",
    //         "secret",
    //         "s3compaitble-endpoint-url.com",
    //     )
    //     .await
    // }

    // #[tokio::test]
    // async fn test_put_object() {
    //     let client = get_test_client().await;
    //     let result = client.put_object("test-leo", "test", b"test").await;
    //     assert!(result.is_ok());
    //     println!("Result: {:?}", result.unwrap());
    // }

    // #[tokio::test]
    // async fn test_get_object() {
    //     let client = get_test_client().await;
    //     let result = client.get_object("test-leo", "throwaway.txt").await;
    //     assert!(result.is_ok());
    //     println!("Result: {:?}", result.unwrap());
    // }

    // #[tokio::test]
    // async fn test_get_object_as_string() {
    //     let client = get_test_client().await;
    //     let result = client
    //         .get_object_as_string("test-leo", "throwaway.txt")
    //         .await;
    //     assert!(result.is_ok());
    //     println!("Result: {:?}", result.unwrap());
    // }
}
