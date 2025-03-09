/**
 * Defines the supported job types in the system.
 * - Crawl: Web crawling jobs
 * - LlmOptimize: LLM optimization and fine-tuning jobs
 */
export enum JobType {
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