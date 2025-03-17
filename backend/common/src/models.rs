use serde::{Deserialize, Serialize};
use std::str::FromStr;
use strum::{Display, EnumString};

#[derive(Debug, Serialize, Deserialize, PartialEq)]
pub struct ApiKey {
    pub id: String,
    pub user_id: String,
    pub key_type: KeyType,
    pub encrypted_key: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, PartialEq)]
pub struct Job {
    pub id: String,
    pub job_id: String,
    pub user_id: String,
    pub job_type: JobType,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, PartialEq)]
pub struct JobStatus {
    pub job_id: String,
    pub user_id: Option<String>,
    pub status: JobStatusType,
    pub error_message: Option<String>,
    pub updated_at: String,
}

#[derive(Debug, PartialEq, EnumString, Display)]
#[strum(serialize_all = "lowercase")]
pub enum JobType {
    // crawl not implemented
    Crawl,
    // Use for sending llm txt to the LLM
    LlmOptimize,
    // Use scrape for Generating LLM txt
    Scrape,
}

#[derive(Debug, PartialEq, EnumString, Display, Clone)]
#[strum(serialize_all = "lowercase")]
pub enum KeyType {
    DeepSeek,
    OpenAI,
    Anthropic,
    Gemini,
    Llama,
    Grok,
    Groq,
}

#[derive(Debug, PartialEq, EnumString, Display)]
#[strum(serialize_all = "lowercase")]
pub enum JobStatusType {
    Pending,
    Processing,
    Completed,
    Failed,
}

// PostGresql requires all enums to be serialized as lowercase strings
impl Serialize for KeyType {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        let lowercase_str = self.to_string().to_lowercase();
        serializer.serialize_str(&lowercase_str)
    }
}

impl Serialize for JobType {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        let lowercase_str = self.to_string().to_lowercase();
        serializer.serialize_str(&lowercase_str)
    }
}

impl Serialize for JobStatusType {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        let lowercase_str = self.to_string().to_lowercase();
        serializer.serialize_str(&lowercase_str)
    }
}

impl KeyType {
    pub fn get_api_base(&self) -> String {
        // TODO: verify these are correct
        match self {
            KeyType::DeepSeek => "https://api.deepseek.com/v1".to_string(),
            KeyType::OpenAI => "https://api.openai.com/v1".to_string(),
            KeyType::Anthropic => "https://api.anthropic.com/v1".to_string(),
            KeyType::Gemini => "https://api.google.com/v1".to_string(),
            KeyType::Llama => "https://api.llama.com/v1".to_string(),
            KeyType::Grok => "https://api.x.ai/v1".to_string(),
            KeyType::Groq => "https://api.groq.com/openai/v1".to_string(),
        }
    }
}

#[derive(Debug, Display, EnumString)]
pub enum TableName {
    #[strum(serialize = "leo_api_keys")]
    ApiKeyTable,
    #[strum(serialize = "leo_jobs")]
    JobTable,
    #[strum(serialize = "leo_job_status")]
    JobStatusTable,
}

impl<'de> Deserialize<'de> for KeyType {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: serde::Deserializer<'de>,
    {
        let s = String::deserialize(deserializer)?;
        KeyType::from_str(&s).map_err(serde::de::Error::custom)
    }
}

impl<'de> Deserialize<'de> for JobType {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: serde::Deserializer<'de>,
    {
        let s: String = String::deserialize(deserializer)?;
        JobType::from_str(&s).map_err(serde::de::Error::custom)
    }
}

impl<'de> Deserialize<'de> for JobStatusType {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: serde::Deserializer<'de>,
    {
        let s = String::deserialize(deserializer)?;
        JobStatusType::from_str(&s).map_err(serde::de::Error::custom)
    }
}
