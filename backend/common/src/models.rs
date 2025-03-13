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
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, PartialEq)]
pub enum JobType {
    Crawl,
    LlmOptimize,
}

#[derive(Debug, Serialize, PartialEq, EnumString, Display)]
#[strum(serialize_all = "lowercase")]
pub enum KeyType {
    DeepSeek,
    OpenAI,
    Anthropic,
    Gemini,
    Llama,
    // TODO: I incorrectly added Groq as enum in the db, but it should be grok :kek:
    // Grok,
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
        }
    }
}

#[derive(Debug, Display)]
pub enum TableName {
    #[strum(serialize = "leo_api_keys")]
    ApiKeyTable,
    #[strum(serialize = "leo_jobs")]
    JobTable,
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
