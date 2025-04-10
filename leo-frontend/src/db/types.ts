/**
 * Defines the supported job types in the system.
 * - Crawl: Web crawling jobs
 * - LlmOptimize: LLM optimization and fine-tuning jobs
 */
export enum JobType {
  Scrape = 'scrape',
  Crawl = 'crawl',
  LlmOptimize = 'llm_optimize'
}

/**
 * Defines the supported API key types in the system.
 * - Deepseek: DeepSeek API key
 * - OpenAI: OpenAI API key
 * - Anthropic: Anthropic API key
 * - Gemini: Gemini API key
 * - Llama: Llama API key
 * - Groq: Groq API key
 */
export enum ApiKeyType {
  Deepseek = 'deepseek',
  OpenAI = 'openai',
  Anthropic = 'anthropic',
  Gemini = 'gemini',
  Llama = 'llama',
  Groq = 'groq',
}

/**
 * Represents a job request for scraping a URL
 */
export type ScrapeJobRequest = {
  /** Unique identifier for the job */
  job_id: string; 
  
  /** ID of the user who initiated the job */
  user_id: string; 
  
  /** Type of job to perform (currently only "scrape" is supported) */
  job_type: JobType.Scrape; 
  
  /** URL to scrape */
  url: string; 
};