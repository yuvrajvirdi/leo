import { ApiKeyType } from "@/src/db/types";

/**
 * List of LLM providers with their details
 * 
 * TODO: Need to document if they're compatible with openai or not
 */
export const llmProviders: Array<{
  llmProviderType: ApiKeyType;
  name: string;
  icon: string;
  description: string;
  models?: string[];
}> = [
  {
    llmProviderType: ApiKeyType.OpenAI,
    name: 'OpenAI',
    icon: '/openai.svg', 
    description: 'Configure your OpenAI API key to use GPT-4 and GPT-3.5 models',
    models: ["gpt-4-turbo-preview", "gpt-4", "gpt-3.5-turbo"],
  },
  { 
    llmProviderType: ApiKeyType.Anthropic,
    name: 'Anthropic', 
    icon: '/claude.svg',
    description: 'Used for Claude 3 Opus, Sonnet models',
    models: ["claude-3-opus", "claude-3-sonnet", "claude-2.1"],
  },
  { 
    llmProviderType: ApiKeyType.Gemini, 
    name: 'Google AI', 
    icon: '/gemini.svg',
    description: 'Used for Gemini Pro, Gemini Ultra models',
    models: ["gemini-pro", "gemini-ultra"],
  },
  { 
    llmProviderType: ApiKeyType.Llama, 
    name: 'Meta AI', 
    icon: '/meta.svg',
    description: 'Is llama openai compatible?',
    models: ["llama-2-70b", "llama-2-13b", "llama-2-7b"],
  },
  { 
    llmProviderType: ApiKeyType.Deepseek, 
    name: 'DeepSeek', 
    icon: '/deepseek.svg',
    description: 'Used for DeepSeek Coder and other models',
    models: ["deepseek-coder-33b", "deepseek-67b"],
  },
];