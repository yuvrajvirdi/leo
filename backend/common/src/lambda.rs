use async_trait::async_trait;
use aws_config;
use aws_sdk_lambda::{primitives::Blob, types::InvocationType, Client};
use serde::{de::DeserializeOwned, Serialize};
use std::fmt;

#[derive(Debug)]
pub enum LambdaError {
    Invoke(String),
    Serialization(String),
}

impl fmt::Display for LambdaError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            LambdaError::Invoke(msg) => write!(f, "Lambda invoke error: {}", msg),
            LambdaError::Serialization(msg) => write!(f, "Lambda serialization error: {}", msg),
        }
    }
}

impl std::error::Error for LambdaError {}

#[async_trait]
pub trait LambdaClient {
    /// Invokes an AWS Lambda function synchronously and deserializes the response.
    ///
    /// # Arguments
    /// * `function_name` - The name or ARN of the Lambda function
    /// * `payload` - The payload to send to the Lambda function
    ///
    /// # Type Parameters
    /// * `T` - The type of the payload (must be serializable)
    /// * `R` - The expected response type (must be deserializable)
    ///
    /// # Returns
    /// Returns a Result containing the deserialized response, or a LambdaError if the invocation fails.
    ///
    /// # Example
    /// ```no_run
    /// # use common::LambdaClient;
    /// # use serde_json::json;
    /// # use serde::Deserialize;
    /// #
    /// #[derive(Deserialize)]
    /// struct MyResponse {
    ///     result: String,
    ///     count: i32,
    /// }
    ///
    /// # async fn example(client: impl LambdaClient) -> Result<(), Box<dyn std::error::Error>> {
    /// let payload = json!({ "key": "value" });
    /// let response: MyResponse = client.invoke("my-function", &payload).await?;
    /// println!("Result: {}, Count: {}", response.result, response.count);
    /// # Ok(())
    /// # }
    /// ```
    async fn invoke<T, R>(&self, function_name: &str, payload: &T) -> Result<R, LambdaError>
    where
        T: Serialize + Send + Sync,
        R: DeserializeOwned + Default;

    /// Invokes an AWS Lambda function asynchronously (Event invocation type).
    ///
    /// This method does not wait for the function to complete. It simply queues the event for processing.
    ///
    /// # Arguments
    /// * `function_name` - The name or ARN of the Lambda function
    /// * `payload` - The payload to send to the Lambda function
    ///
    /// # Returns
    /// Returns Ok(()) if the function was successfully queued, or a LambdaError if the invocation fails.
    ///
    /// # Example
    /// ```no_run
    /// # use common::LambdaClient;
    /// # use serde_json::json;
    /// # async fn example(client: impl LambdaClient) -> Result<(), Box<dyn std::error::Error>> {
    /// let payload = json!({ "key": "value" });
    /// client.invoke_async("my-function", &payload).await?;
    /// // Continue execution without waiting for the Lambda function to complete
    /// # Ok(())
    /// # }
    /// ```
    async fn invoke_async<T>(&self, function_name: &str, payload: &T) -> Result<(), LambdaError>
    where
        T: Serialize + Send + Sync;
}

pub struct LambdaClientImpl {
    client: Client,
}

impl LambdaClientImpl {
    /// Creates a new LambdaClientImpl using the default AWS credential provider chain.
    ///
    /// This method will attempt to load credentials from the following sources (in order):
    /// 1. Environment variables (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
    /// 2. AWS credentials file (~/.aws/credentials)
    /// 3. IAM role (if running on AWS Lambda)
    ///
    /// # Example
    /// ```no_run
    /// # async fn example() -> Result<(), Box<dyn std::error::Error>> {
    /// let client = LambdaClientImpl::new().await;
    /// # Ok(())
    /// # }
    /// ```
    pub async fn new() -> Self {
        let sdk_config = aws_config::load_defaults(aws_config::BehaviorVersion::latest()).await;

        let client = aws_sdk_lambda::Client::new(&sdk_config);
        Self { client }
    }

    /// Creates a new LambdaClientImpl with a custom endpoint URL.
    ///
    /// This is useful for local development or testing against non-standard endpoints.
    ///
    /// # Arguments
    /// * `endpoint_url` - The custom endpoint URL (e.g., "http://localhost:9000")
    ///
    /// # Example
    /// ```no_run
    /// # async fn example() -> Result<(), Box<dyn std::error::Error>> {
    /// // Connect to a local Lambda runtime
    /// let client = LambdaClientImpl::new_with_endpoint("http://localhost:9000").await;
    /// # Ok(())
    /// # }
    /// ```
    pub async fn new_with_endpoint(endpoint_url: &str) -> Self {
        let config = aws_config::defaults(aws_config::BehaviorVersion::latest())
            .endpoint_url(endpoint_url)
            .load()
            .await;

        let client = aws_sdk_lambda::Client::new(&config);
        Self { client }
    }
}

#[async_trait]
impl LambdaClient for LambdaClientImpl {
    async fn invoke<T, R>(&self, function_name: &str, payload: &T) -> Result<R, LambdaError>
    where
        T: Serialize + Send + Sync,
        R: DeserializeOwned + Default,
    {
        let payload_json = serde_json::to_vec(payload).map_err(|e| {
            LambdaError::Serialization(format!("Failed to serialize payload: {}", e))
        })?;

        let response = self
            .client
            .invoke()
            .function_name(function_name)
            .payload(Blob::new(payload_json))
            .invocation_type(InvocationType::RequestResponse)
            .send()
            .await
            .map_err(|e| {
                eprintln!("Error invoking Lambda function {}: {}", function_name, e);
                LambdaError::Invoke(format!(
                    "Failed to invoke Lambda function {}: {}",
                    function_name, e
                ))
            })?;

        // Check for function errors
        if let Some(error) = response.function_error() {
            eprintln!(
                "Lambda function {} returned an error: {}",
                function_name, error
            );
            return Err(LambdaError::Invoke(format!(
                "Lambda function {} returned an error: {}",
                function_name, error
            )));
        }

        // Extract and return the response payload
        match response.payload() {
            Some(blob) => {
                let response_json = String::from_utf8(blob.as_ref().to_vec()).map_err(|e| {
                    LambdaError::Serialization(format!("Failed to deserialize response: {}", e))
                })?;
                serde_json::from_str(&response_json).map_err(|e| {
                    LambdaError::Serialization(format!("Failed to deserialize response: {}", e))
                })
            }
            None => Ok(R::default()), // Return default value if no payload
        }
    }

    async fn invoke_async<T>(&self, function_name: &str, payload: &T) -> Result<(), LambdaError>
    where
        T: Serialize + Send + Sync,
    {
        let payload_json = serde_json::to_vec(payload).map_err(|e| {
            LambdaError::Serialization(format!("Failed to serialize payload: {}", e))
        })?;

        self.client
            .invoke()
            .function_name(function_name)
            .payload(Blob::new(payload_json))
            .invocation_type(InvocationType::Event)
            .send()
            .await
            .map_err(|e| {
                eprintln!("Error queuing Lambda function {}: {}", function_name, e);
                LambdaError::Invoke(format!(
                    "Failed to queue Lambda function {}: {}",
                    function_name, e
                ))
            })?;

        Ok(())
    }
}

#[cfg(test)]
mod tests {
    // use super::*;
    // use serde_json::json;

    // #[tokio::test]
    // async fn test_invoke() {
    //     let client = LambdaClientImpl::new().await;
    //     let payload = json!({ "key": "value" });
    //     #[derive(Debug, Deserialize, Default)]
    //     struct MyResponse {
    //         result: String,
    //     }
    //     let response: MyResponse = client.invoke("my-function", &payload).await.unwrap();
    //     assert_eq!(response.result, "value");
    // }

    // #[tokio::test]
    // async fn test_invoke_with_endpoint() {
    //     let client = LambdaClientImpl::new_with_endpoint("http://localhost:3002").await;
    // }
}
