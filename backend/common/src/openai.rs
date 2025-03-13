use async_openai::{
    config::OpenAIConfig,
    types::{
        ChatCompletionRequestMessage, ChatCompletionRequestSystemMessage,
        ChatCompletionRequestSystemMessageContent, ChatCompletionRequestUserMessage,
        ChatCompletionRequestUserMessageContent, CreateChatCompletionRequest, FinishReason,
    },
    Client,
};
use async_trait::async_trait;
use std::fmt;

use crate::{KeyType, SYSTEM_PROMPT};

#[derive(Debug)]
pub enum OpenAIError {
    ChatCompletion(String),
    ChatRefused(String),
}

impl fmt::Display for OpenAIError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            OpenAIError::ChatCompletion(msg) => write!(f, "OpenAI chat completion error: {}", msg),
            OpenAIError::ChatRefused(msg) => {
                write!(f, "OpenAI chat refused to complete chat error: {}", msg)
            }
        }
    }
}

impl std::error::Error for OpenAIError {}

#[async_trait]
/// A trait for interacting with the OpenAI Chat Completions API
///
/// See the [OpenAI API Reference](https://platform.openai.com/docs/api-reference/) for more details.
pub trait OpenAIClient {
    /// Creates a single message chat completion
    ///
    /// See the [OpenAI API Reference](https://platform.openai.com/docs/api-reference/chat/create) for more details.
    /// # Arguments
    ///
    /// * `message` - The user message to send to the chat completion
    /// * `model` - Optional model name to use. If None, uses the default model.
    ///
    /// # Returns
    ///
    /// Returns the assistant's response message as a String, or an OpenAIError if the request fails
    async fn create_chat_completion_single_message(
        &self,
        message: String,
        model: Option<String>,
    ) -> Result<String, OpenAIError>;
}

pub struct OpenAIClientImpl {
    client: Client<OpenAIConfig>,
}

impl OpenAIClientImpl {
    pub async fn new(api_key: &str, key_type: KeyType) -> Self {
        let config = OpenAIConfig::new()
            .with_api_base(key_type.get_api_base())
            .with_api_key(api_key);
        let client = Client::with_config(config);
        Self { client }
    }
}

#[async_trait]
impl OpenAIClient for OpenAIClientImpl {
    async fn create_chat_completion_single_message(
        &self,
        message: String,
        model: Option<String>,
    ) -> Result<String, OpenAIError> {
        let completion = self
            .client
            .chat()
            .create(CreateChatCompletionRequest {
                model: model.unwrap_or_default(),
                messages: vec![
                    ChatCompletionRequestMessage::System(ChatCompletionRequestSystemMessage {
                        content: ChatCompletionRequestSystemMessageContent::Text(
                            SYSTEM_PROMPT.to_string(),
                        ),
                        name: None,
                    }),
                    ChatCompletionRequestMessage::User(ChatCompletionRequestUserMessage {
                        content: ChatCompletionRequestUserMessageContent::Text(message),
                        name: None,
                    }),
                ],
                ..Default::default()
            })
            .await
            .map_err(|e| {
                OpenAIError::ChatCompletion(format!("Error creating chat completion: {:?}", e))
            })?;

        let content: Option<String> = completion.choices[0].message.content.clone();
        let finish_reason: Option<FinishReason> = completion.choices[0].finish_reason.clone();

        if let Some(reason) = finish_reason {
            if reason != FinishReason::Stop {
                // TODO: determine how to tell user that the chat was refused
                eprintln!("OpenAI finish reason not due to stop: {:?}", reason);
                return Err(OpenAIError::ChatRefused(format!(
                    "OpenAI finish reason not due to stop: {:?}",
                    reason
                )));
            }
        }

        Ok(content.ok_or_else(|| {
            eprintln!(
                "OpenAI returned empty content for completion: {:?}",
                completion
            );
            OpenAIError::ChatCompletion("OpenAI returned empty content".to_string())
        })?)
    }
}
