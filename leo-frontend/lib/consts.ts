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
}> = [
  {
    llmProviderType: ApiKeyType.OpenAI,
    name: 'OpenAI',
    icon: '/openai.svg', 
    description: 'Used for GPT-4, GPT-3.5 Turbo models'
  },
  { 
    llmProviderType: ApiKeyType.Anthropic,
    name: 'Anthropic', 
    icon: '/claude.svg',
    description: 'Used for Claude 3 Opus, Sonnet models'
  },
  { 
    llmProviderType: ApiKeyType.Gemini, 
    name: 'Google AI', 
    icon: '/gemini.svg',
    description: 'Used for Gemini Pro, Gemini Ultra models'
  },
  { 
    llmProviderType: ApiKeyType.Llama, 
    name: 'Meta AI', 
    icon: '/meta.svg',
    description: 'Is llama openai compatible?'
  },
  { 
    llmProviderType: ApiKeyType.Deepseek, 
    name: 'DeepSeek', 
    icon: '/deepseek.svg',
    description: 'Used for DeepSeek Coder and other models'
  },
];