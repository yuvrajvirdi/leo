'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Copy, RotateCcw, ChevronDown, Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Textarea } from "@/components/ui/textarea";

const llmOptions = [
  { 
    id: 'openai', 
    name: 'OpenAI', 
    icon: '/openai.svg',
    models: [
      'gpt-4-turbo-preview',
      'gpt-4',
      'gpt-3.5-turbo',
    ]
  },
  { 
    id: 'claude', 
    name: 'Claude', 
    icon: '/claude.svg',
    models: [
      'claude-3-opus',
      'claude-3-sonnet',
      'claude-2.1',
    ]
  },
  { 
    id: 'gemini', 
    name: 'Gemini', 
    icon: '/gemini.svg',
    models: [
      'gemini-pro',
      'gemini-ultra',
    ]
  },
  { 
    id: 'llama', 
    name: 'Llama', 
    icon: '/meta.svg',
    models: [
      'llama-2-70b',
      'llama-2-13b',
      'llama-2-7b',
    ]
  },
  { 
    id: 'deepseek', 
    name: 'DeepSeek', 
    icon: '/deepseek.svg',
    models: [
      'deepseek-coder-33b',
      'deepseek-67b',
    ]
  },
];

const exampleText = `# Example Blog Post

## The Future of AI in Healthcare
The integration of artificial intelligence in healthcare is revolutionizing patient care and medical research. From early disease detection to personalized treatment plans, AI is becoming an invaluable tool for healthcare professionals.

Key Points:
- Early disease detection using machine learning
- Personalized treatment recommendations
- Improved patient care through data analysis
- Enhanced medical imaging interpretation

[Read more about healthcare innovations](https://example.com/healthcare)`;

async function getUserApiKeys() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('No user found');

  const { data: keys, error } = await supabase
    .from('user_api_keys')
    .select('*')
    .single();

  if (error && error.code !== 'PGRST116') {
    throw error;
  }

  const savedState = keys ? Object.keys(keys).reduce((acc, key) => {
    if (key.endsWith('_key') && keys[key]) {
      const providerId = key.replace('_key', '');
      acc[providerId] = true;
    }
    return acc;
  }, {} as {[key: string]: boolean}) : {};

  return savedState;
}

export default function BlogsPage() {
  const [selectedLLM, setSelectedLLM] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [blogDescription, setBlogDescription] = useState('');
  const [blogCount, setBlogCount] = useState<number>(3);
  const [generatedTexts, setGeneratedTexts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  const { data: savedApiKeys, isLoading: isLoadingKeys } = useQuery({
    queryKey: ['apiKeys'],
    queryFn: getUserApiKeys,
    retry: 1,
    staleTime: 30000,
  });

  const handleGenerate = async () => {
    if (!url) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          url,
          llm: selectedLLM,
          model: selectedModel,
          type: 'blog',
          description: blogDescription,
          count: blogCount
        })
      });

      if (!response.ok) {
        throw new Error('Failed to scrape URL');
      }

      const data = await response.json();
      if (data.success) {
        setGeneratedTexts(data.data);
      } else {
        throw new Error(data.error || 'Failed to generate blogs');
      }
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('Failed to generate blogs. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedLLMData = llmOptions.find(llm => llm.id === selectedLLM);

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const handleRetry = () => {
    setGeneratedTexts([]);
    setUrl('');
    setBlogDescription('');
    setBlogCount(3);
    setSelectedLLM(null);
    setSelectedModel(null);
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">URL to Blog Posts</h1>
          <p className="mt-2 text-muted-foreground">
            Transform web content into engaging blog posts
          </p>
        </div>

        <div className="space-y-8 rounded-lg border bg-card p-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {llmOptions.map((llm) => {
              const isLocked = !savedApiKeys?.[llm.id];
              
              const button = (
                <button
                  key={llm.id}
                  onClick={() => {
                    if (!isLocked) {
                      setSelectedLLM(llm.id);
                      setSelectedModel(null);
                    } else {
                      toast.error(
                        <div>
                          Please set up your {llm.name} API key in the{' '}
                          <a 
                            href="/dashboard/providers" 
                            className="font-medium underline hover:text-primary"
                          >
                            providers page
                          </a>
                        </div>
                      );
                    }
                  }}
                  className={cn(
                    'group relative flex flex-col items-center gap-3 rounded-lg border p-4 transition-all hover:border-primary/50',
                    selectedLLM === llm.id && 'border-primary bg-accent',
                    isLocked && 'cursor-not-allowed'
                  )}
                >
                  <div className="relative h-10 w-10">
                    <Image
                      src={llm.icon}
                      alt={llm.name}
                      fill
                      className={cn(
                        "object-contain",
                        isLocked && "grayscale opacity-50"
                      )}
                    />
                  </div>
                  <span className={cn(
                    "text-sm font-medium",
                    isLocked && "text-muted-foreground"
                  )}>{llm.name}</span>
                  
                  {isLocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-background/40">
                      <Lock className="h-4 w-4 text-muted-foreground" />
                      <span className="mt-1 text-xs font-medium text-muted-foreground">Set up API key</span>
                    </div>
                  )}
                </button>
              );

              return isLocked ? (
                <TooltipProvider key={llm.id}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      {button}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Set up your {llm.name} API key in Providers to use this model</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                button
              );
            })}
          </div>

          {selectedLLM && (
            <Select value={selectedModel || ''} onValueChange={setSelectedModel}>
              <SelectTrigger>
                <SelectValue placeholder="Select model version" />
              </SelectTrigger>
              <SelectContent>
                {selectedLLMData?.models.map((model) => (
                  <SelectItem key={model} value={model}>
                    {model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="space-y-4">
            <Input
              placeholder="Enter website URL..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isLoading}
            />
            
            <Textarea
              placeholder="Describe how you want the blogs to be written... (e.g., 'Write in a casual, friendly tone focusing on AI technology trends')"
              value={blogDescription}
              onChange={(e) => setBlogDescription(e.target.value)}
              className="min-h-[100px]"
              disabled={isLoading}
            />

            <div className="flex gap-3">
              <Input
                type="number"
                min={1}
                max={5}
                value={blogCount}
                onChange={(e) => setBlogCount(Number(e.target.value))}
                className="w-24"
                disabled={isLoading}
              />
              
              <Button
                onClick={handleGenerate}
                disabled={!selectedLLM || !selectedModel || !url || !blogDescription || isLoading}
                size="lg"
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate'
                )}
              </Button>
            </div>
          </div>

          {!generatedTexts.length && (
            <div className="rounded-lg border bg-muted p-4">
              <pre className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                {exampleText}
              </pre>
            </div>
          )}

          {generatedTexts.length > 0 && (
            <div className="space-y-6">
              {generatedTexts.map((text, index) => (
                <div key={index} className="space-y-4">
                  <div className="rounded-lg border bg-muted p-4">
                    <pre className="whitespace-pre-wrap break-words text-sm">
                      {text}
                    </pre>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => handleCopy(text)}
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Copy Blog {index + 1}
                  </Button>
                </div>
              ))}
              
              <Button 
                variant="outline"
                className="w-full"
                onClick={handleRetry}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}