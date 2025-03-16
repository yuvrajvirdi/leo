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
    Network(String),
}

impl fmt::Display for DatabaseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            DatabaseError::Connection(msg) => write!(f, "Connection error: {}", msg),
            DatabaseError::Query(msg) => write!(f, "Query error: {}", msg),
            DatabaseError::Serialization(msg) => write!(f, "Serialization error: {}", msg),
            DatabaseError::Write(msg) => write!(f, "Write error: {}", msg),
            DatabaseError::Network(msg) => write!(f, "Network error: {}", msg),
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
    async fn insert_record<T>(&self, table: &str, record: &T) -> Result<(), DatabaseError>
    where
        T: serde::Serialize + Send + Sync;

    async fn upsert_record<T>(
        &self,
        table: &str,
        record: &T,
        conflict_col: &str,
    ) -> Result<(), DatabaseError>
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
    pub fn new(url: &str, anon_key: &str, service_key: &str) -> Self {
        println!("Creating new SupabaseClient with URL: {}", url);
        let client = Postgrest::new(format!("{}/rest/v1", url))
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
        println!("Getting all records from table: {}", table);
        let response = self
            .client
            .from(table)
            .select("*")
            .execute()
            .await
            .map_err(|e| {
                eprintln!("Query error getting records from {}: {}", table, e);
                DatabaseError::Query(e.to_string())
            })?;

        let text = response.text().await.map_err(|e| {
            eprintln!("Serialization error getting response text: {}", e);
            DatabaseError::Serialization(e.to_string())
        })?;

        serde_json::from_str(&text).map_err(|e| {
            eprintln!("Serialization error parsing JSON: {}", e);
            DatabaseError::Serialization(e.to_string())
        })
    }

    async fn insert_record<T>(&self, table: &str, record: &T) -> Result<(), DatabaseError>
    where
        T: serde::Serialize + Send + Sync,
    {
        println!("Inserting record into table: {}", table);
        let json = serde_json::to_string(record).map_err(|e| {
            eprintln!("Serialization error converting record to JSON: {}", e);
            DatabaseError::Serialization(e.to_string())
        })?;
        println!("Inserting record: {}", json);

        self.client
            .from(table)
            .insert(json)
            .execute()
            .await
            .map_err(|e| {
                eprintln!("Network error inserting record: {}", e);
                DatabaseError::Network(format!(
                    "Network error inserting record into {}: {}",
                    table, e
                ))
            })?
            .error_for_status()
            .map_err(|e| {
                let status = e.status().unwrap_or_default();
                let error_msg = format!("Error inserting record into {}: Status {}", table, status);
                eprintln!("{}", error_msg);
                DatabaseError::Write(error_msg)
            })?;

        println!("Successfully inserted record into table: {}", table);
        Ok(())
    }

    async fn get_record<T>(&self, table: &str, id: &str, column: &str) -> Result<T, DatabaseError>
    where
        T: DeserializeOwned,
    {
        println!(
            "Getting record from table: {} where {} = {}",
            table, column, id
        );

        let response = self
            .client
            .from(table)
            .select("*")
            .eq(column, id)
            .single()
            .execute()
            .await
            .map_err(|e| {
                eprintln!("Query error getting record: {}", e);
                DatabaseError::Query(e.to_string())
            })?
            .error_for_status()
            .map_err(|e| {
                let status = e.status().unwrap_or_default();
                let error_msg = format!("Error getting record from {}: Status {}", table, status);
                eprintln!("{}", error_msg);
                DatabaseError::Query(error_msg)
            })?;

        response
            .text()
            .await
            .map_err(|e| {
                eprintln!("Serialization error getting response text: {}", e);
                DatabaseError::Serialization(e.to_string())
            })
            .and_then(|text| {
                serde_json::from_str(&text).map_err(|e| {
                    eprintln!("Serialization error parsing JSON: {}", e);
                    DatabaseError::Serialization(e.to_string())
                })
            })
    }

    async fn upsert_record<T>(
        &self,
        table: &str,
        record: &T,
        conflict_col: &str,
    ) -> Result<(), DatabaseError>
    where
        T: serde::Serialize + Send + Sync,
    {
        println!("Upserting record into table: {}", table);
        let json = serde_json::to_string(record).map_err(|e| {
            eprintln!("Serialization error converting record to JSON: {}", e);
            DatabaseError::Serialization(e.to_string())
        })?;
        println!("Upserting record: {}", json);
        self.client
            .from(table)
            .upsert(json)
            .on_conflict(conflict_col)
            .execute()
            .await
            .map_err(|e| {
                eprintln!("Network error upserting record: {}", e);
                DatabaseError::Network(format!(
                    "Network error upserting record into {}: {}",
                    table, e
                ))
            })?
            .error_for_status()
            .map_err(|e| {
                let status = e.status().unwrap_or_default();
                let error_msg = format!(
                    "Error upserting record into {}: Status {}, error {}",
                    table, status, e
                );
                eprintln!("{}", error_msg);
                DatabaseError::Write(error_msg)
            })?;

        println!("Successfully upserted record into table: {}", table);
        Ok(())
    }
}
