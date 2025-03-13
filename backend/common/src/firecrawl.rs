use std::fmt;

use async_trait::async_trait;
use firecrawl::scrape::ScrapeOptions;
use firecrawl::FirecrawlApp;

#[derive(Debug)]
pub enum FirecrawlError {
    Scrape(String),
}

impl fmt::Display for FirecrawlError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            FirecrawlError::Scrape(msg) => write!(f, "Firecrawl scrape error: {}", msg),
        }
    }
}

impl std::error::Error for FirecrawlError {}

#[async_trait]
pub trait FirecrawlClient {
    /// Scrapes a URL using the Firecrawl API.
    ///
    /// # Arguments
    /// * `url` - The URL to scrape
    ///
    /// # Returns
    /// Returns a Result containing the scraped content as a markdown string, or a FirecrawlError if the scraping fails.
    /// Currently only returns markdown format, other formats like HTML, raw HTML, links, screenshots and LLM extractions
    /// are not yet supported.
    ///
    /// # Example
    /// ```no_run
    /// # use firecrawl::FirecrawlClient;
    /// # async fn example(client: impl FirecrawlClient) -> Result<(), Box<dyn std::error::Error>> {
    /// let content = client.scrape("https://example.com").await?;
    /// println!("Scraped content: {}", content);
    /// # Ok(())
    /// # }
    /// ```
    async fn scrape(&self, url: &str) -> Result<String, FirecrawlError>;
}

pub struct FirecrawlClientImpl {
    client: FirecrawlApp,
}

impl FirecrawlClientImpl {
    pub async fn new() -> Self {
        let firecrawl_app = FirecrawlApp::new_selfhosted("https://api.cruzluna.dev", None::<&str>)
            .expect("Failed to create FirecrawlApp");
        Self {
            client: firecrawl_app,
        }
    }
}

#[async_trait]
impl FirecrawlClient for FirecrawlClientImpl {
    async fn scrape(&self, url: &str) -> Result<String, FirecrawlError> {
        let response = match self.client.scrape_url(url, ScrapeOptions::default()).await {
            Ok(resp) => resp,
            Err(e) => {
                let err = FirecrawlError::Scrape(format!("Failed to scrape url {}: {}", url, e));
                return Err(err);
            }
        };

        response.markdown.map(|h| h.to_string()).ok_or_else(|| {
            let err = FirecrawlError::Scrape(format!("No markdown content found for url {}", url));
            eprintln!("{}", err);
            err
        })
    }
}

#[cfg(test)]
mod tests {
    // use super::*;
    // use tokio;

    // // cargo test -- --nocapture
    // #[tokio::test]
    // async fn test_scrape_url() {
    //     let client = FirecrawlClientImpl::new().await;
    //     let result = client.scrape("https://www.rust-lang.org").await;
    //     assert!(result.is_ok());
    //     let resp = result.unwrap();
    //     println!("resp: {}", resp);
    //     assert!(!resp.is_empty());
    //     assert!(resp.contains("Rust"));
    // }
}
