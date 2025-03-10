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
    async fn put_object(&self, bucket: &str, key: &str, body: &[u8]) -> Result<(), S3Error>;
    async fn get_object(&self, bucket: &str, key: &str) -> Result<Vec<u8>, S3Error>;
}

pub struct S3ClientImpl {
    client: Client,
}

impl S3ClientImpl {
    pub async fn new(access_key: &str, secret_key: &str) -> Self {
        let credentials = Credentials::from_keys(access_key, secret_key, None);
        let creds_provider =
            aws_credential_types::provider::SharedCredentialsProvider::new(credentials);

        let sdk_config = aws_config::SdkConfig::builder()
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
                S3Error::PutObject(format!(
                    "Error uploading file {key} to bucket {bucket}: {:?}",
                    e
                ))
            })
    }

    async fn get_object(&self, bucket: &str, key: &str) -> Result<Vec<u8>, S3Error> {
        let resp = self
            .client
            .get_object()
            .bucket(bucket)
            .key(key)
            .send()
            .await
            .map_err(|e| {
                S3Error::GetObject(format!(
                    "Error getting file {key} from bucket {bucket}: {:?}",
                    e
                ))
            })?;

        resp.body
            .collect()
            .await
            .map_err(|e| {
                S3Error::GetObject(format!(
                    "Error reading body for file {key} from bucket {bucket}: {:?}",
                    e
                ))
            })
            .map(|body: AggregatedBytes| body.to_vec())
    }
}
