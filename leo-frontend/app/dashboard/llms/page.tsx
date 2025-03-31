'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Copy, RotateCcw, ChevronDown, Loader2, Lock, Brain, Cpu, FileCode, Paperclip, ChartArea, Link as LinkIcon, Key } from 'lucide-react';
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

const exampleText = `# aiugc.pro llms.txt

- [AIUGC Privacy Policy](https://www.aiugc.pro/privacy): Data protection, security, and information we collect.
- [AI UGC Terms of Service](https://www.aiugc.pro/terms): Terms of service for AI UGC video creation Python boilerplate; one-time payment, refund policy, user obligations, and contact info.
- [AI UGC Video Creation](https://www.aiugc.pro/): Python boilerplate and guide for creating AI-powered UGC videos; unlimited generation, customization, and bulk creation.`;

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

export default function URLPage() {
  const [selectedLLM, setSelectedLLM] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fileType, setFileType] = useState<string>('llms');

  const fileTypes = [
    { id: 'llms', name: 'LLMs.txt', icon: Brain, description: 'Define LLM access rules and permissions' },
    { id: 'ai', name: 'AI.txt', icon: Cpu, description: 'Set AI agent instructions and guidelines' },
    { id: 'vectors', name: 'Vectors.txt', icon: ChartArea, description: 'Generate semantic embeddings for search' },
    { id: 'summary', name: 'Summary.txt', icon: Paperclip, description: 'Create AI-friendly content summaries' },
    { id: 'context', name: 'Context.txt', icon: Key, description: 'Define site authority and niche' },
    { id: 'qa', name: 'QA.txt', icon: LinkIcon, description: 'Create structured Q&A pairs' },
  ];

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
          fileType,
          model: selectedModel,
          provider: selectedLLM
        })
      });

      if (!response.ok) {
        throw new Error('Failed to scrape URL');
      }

      const data = await response.json();
      if (data.success) {
        setGeneratedText(data.data);
      } else {
        throw new Error(data.error || 'Failed to generate text');
      }
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('Failed to generate text. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedLLMData = llmOptions.find(llm => llm.id === selectedLLM);

  const handleCopy = async () => {
    if (generatedText) {
      await navigator.clipboard.writeText(generatedText);
      toast.success('Copied to clipboard');
    }
  };

  const handleRetry = () => {
    setGeneratedText(null);
    setUrl('');
    setSelectedLLM(null);
    setSelectedModel(null);
    setFileType('llms');
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">AI File Generator</h1>
          <p className="mt-2 text-muted-foreground">
            Create specialized files to optimize how AI models interact with your content
          </p>
        </div>

        <div className="space-y-8 rounded-lg border bg-card p-6">
          {/* File Type Selector */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Select File Type</h3>
            <div className="grid grid-cols-3 gap-3">
              {fileTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setFileType(type.id)}
                    className={cn(
                      'group flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-all hover:border-primary/50',
                      fileType === type.id && 'border-primary bg-accent'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={cn(
                        "h-4 w-4",
                        fileType === type.id ? "text-primary" : "text-muted-foreground"
                      )} />
                      <span className="text-sm font-medium">{type.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{type.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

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

          <div className="flex gap-3">
            <Input
              placeholder="Enter website URL..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1"
              disabled={isLoading}
            />
            <Button
              onClick={handleGenerate}
              disabled={!selectedLLM || !selectedModel || !url || isLoading}
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                `Generate ${fileTypes.find(f => f.id === fileType)?.name || 'File'}`
              )}
            </Button>
          </div>

          {generatedText && (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">
                    Generated {fileTypes.find(f => f.id === fileType)?.name || 'File'}
                  </h3>
                </div>
                <div className="rounded-lg border bg-muted p-4">
                  <pre className="whitespace-pre-wrap break-words text-sm">
                    {generatedText}
                  </pre>
                </div>
              </div>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={handleCopy}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy
                </Button>
                <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={handleRetry}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
} 