use serde::{Deserialize, Serialize};

/// Represents a record in the test table
#[derive(Debug, Serialize, Deserialize, PartialEq)]
pub struct TestRecord {
    /// Unique identifier for the record
    pub id: i32,
    /// Name field of the record
    pub name: String,
}

// /// Represents a collection of records
// #[derive(Debug, Serialize, Deserialize, PartialEq)]
// pub struct Records<T> {
//     /// Vector of records of type T
//     pub data: Vec<T>,
// }
