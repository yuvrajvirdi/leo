mod models;
mod s3;
pub use models::*;
pub use s3::*;

use async_trait::async_trait;
use postgrest::Postgrest;
use serde::de::DeserializeOwned;
use std::fmt;

/// A trait defining database operations that can be performed
/// by different database implementations.
#[derive(Debug)]
pub enum DatabaseError {
    Connection(String),
    Query(String),
    Serialization(String),
    Write(String),
}

impl fmt::Display for DatabaseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            DatabaseError::Connection(msg) => write!(f, "Connection error: {}", msg),
            DatabaseError::Query(msg) => write!(f, "Query error: {}", msg),
            DatabaseError::Serialization(msg) => write!(f, "Serialization error: {}", msg),
            DatabaseError::Write(msg) => write!(f, "Write error: {}", msg),
        }
    }
}

impl std::error::Error for DatabaseError {}

#[async_trait]
pub trait DatabaseClient {
    /// Retrieves all records from the specified table using a "SELECT * FROM table_name" query.
    ///
    /// # Arguments
    ///
    /// * `table` - The name of the table to query
    ///
    /// # Type Parameters
    ///
    /// * `T` - The type to deserialize the response into. Must implement DeserializeOwned
    ///
    /// # Returns
    ///
    /// Returns a Result containing either:
    /// * The deserialized records of type T
    /// * An error if the operation fails
    ///
    /// # Example SQL
    /// ```sql
    /// SELECT * FROM table_name;
    /// ```
    async fn get_records<T>(&self, table: &str) -> Result<T, DatabaseError>
    where
        T: DeserializeOwned;

    /// Inserts a record into the specified table.
    ///
    /// # Arguments
    ///
    /// * `table` - The name of the table to insert the record into
    /// * `record` - The record to insert
    ///
    /// # Type Parameters
    ///
    /// * `T` - The type of record to insert
    ///
    /// # Returns
    ///
    /// * `Ok(())` - If the insert was successful
    /// * `Err(DatabaseError)` - If serialization or database operations failed
    ///
    /// # Errors
    ///
    /// This function will return an error if:
    /// * The record cannot be serialized to JSON
    /// * The connection to the database fails
    /// * The insert operation fails
    ///
    /// # Example
    ///
    /// ```no_run
    /// use common::{DatabaseClient, SupabaseClient, TestRecord};
    ///
    /// #[tokio::main]
    /// async fn main() -> Result<(), Box<dyn std::error::Error>> {
    ///     let client = SupabaseClient::new(
    ///         "https://your-project.supabase.co/rest/v1",
    ///         "your-anon-key",
    ///         "your-service-key"
    ///     );
    ///
    ///     let record = TestRecord {
    ///         id: 1,
    ///         name: "New Record".to_string(),
    ///     };
    ///
    ///     client.insert_record("test_table", &record).await?;
    ///     println!("Record inserted successfully");
    ///     Ok(())
    /// }
    /// ```
    async fn insert_record<T>(&self, table: &str, record: &T) -> Result<(), DatabaseError>
    where
        T: serde::Serialize + Send + Sync;

    /// Retrieves a single record from the specified table by matching a column value.
    ///
    /// # Arguments
    ///
    /// * `table` - The name of the table to query
    /// * `id` - The value to match against the specified column
    /// * `column` - The name of the column to match against
    ///
    /// # Type Parameters
    ///
    /// * `T` - The type to deserialize the response into. Must implement DeserializeOwned
    ///
    /// # Returns
    ///
    /// Returns a Result containing either:
    /// * The deserialized record of type T
    /// * A DatabaseError if the operation fails
    ///
    /// # Example SQL
    /// ```sql
    /// SELECT * FROM table_name WHERE column_name = 'value';
    /// ```
    async fn get_record<T>(&self, table: &str, id: &str, column: &str) -> Result<T, DatabaseError>
    where
        T: DeserializeOwned;
}

/// A client implementation for Supabase database operations.
///
/// This struct wraps a Postgrest client configured with the necessary
/// authentication headers for Supabase.
pub struct SupabaseClient {
    client: Postgrest,
}

impl SupabaseClient {
    /// Creates a new SupabaseClient instance.
    ///
    /// # Arguments
    ///
    /// * `url` - The Supabase REST URL
    /// * `anon_key` - The anonymous API key
    /// * `service_key` - The service role key
    ///
    /// # Example
    ///
    /// ```no_run
    /// use common::SupabaseClient;
    /// let client = SupabaseClient::new(
    ///     "https://your-project.supabase.co/rest/v1",
    ///     "your-anon-key",
    ///     "your-service-key"
    /// );
    /// ```
    pub fn new(url: &str, anon_key: &str, service_key: &str) -> Self {
        let client = Postgrest::new(url)
            .insert_header("apikey", anon_key)
            .insert_header("Authorization", format!("Bearer {}", service_key));
        Self { client }
    }
}

#[async_trait]
impl DatabaseClient for SupabaseClient {
    async fn get_records<T>(&self, table: &str) -> Result<T, DatabaseError>
    where
        T: DeserializeOwned,
    {
        let response = self
            .client
            .from(table)
            .select("*")
            .execute()
            .await
            .map_err(|e| DatabaseError::Query(e.to_string()))?;

        serde_json::from_str(
            &response
                .text()
                .await
                .map_err(|e| DatabaseError::Serialization(e.to_string()))?,
        )
        .map_err(|e| DatabaseError::Serialization(e.to_string()))
    }

    async fn insert_record<T>(&self, table: &str, record: &T) -> Result<(), DatabaseError>
    where
        T: serde::Serialize + Send + Sync,
    {
        self.client
            .from(table)
            .insert(
                serde_json::to_string(record)
                    .map_err(|e| DatabaseError::Serialization(e.to_string()))?,
            )
            .execute()
            .await
            // Ignore the response, just return () for success
            .map(|_| ())
            .map_err(|e| DatabaseError::Connection(format!("Insert failed: {}", e.to_string())))
    }

    async fn get_record<T>(&self, table: &str, id: &str, column: &str) -> Result<T, DatabaseError>
    where
        T: DeserializeOwned,
    {
        let response = self
            .client
            .from(table)
            .select("*")
            .eq(column, id)
            .execute()
            .await
            .map_err(|e| DatabaseError::Query(e.to_string()))?;

        serde_json::from_str(
            &response
                .text()
                .await
                .map_err(|e| DatabaseError::Serialization(e.to_string()))?,
        )
        .map_err(|e| DatabaseError::Serialization(e.to_string()))
    }
}
