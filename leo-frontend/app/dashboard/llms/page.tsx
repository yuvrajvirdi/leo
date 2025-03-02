'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Copy, RotateCcw, ChevronDown } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

export default function URLPage() {
  const [selectedLLM, setSelectedLLM] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [generatedText, setGeneratedText] = useState<string | null>(null);

  const handleGenerate = () => {
    setGeneratedText(exampleText);
  };

  const selectedLLMData = llmOptions.find(llm => llm.id === selectedLLM);

  const handleCopy = async () => {
    if (generatedText) {
      await navigator.clipboard.writeText(generatedText);
    }
  };

  const handleRetry = () => {
    setGeneratedText(null);
    setUrl('');
    setSelectedLLM(null);
    setSelectedModel(null);
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">URL to LLMs.txt</h1>
          <p className="mt-2 text-muted-foreground">
            Transform web content into LLM-ready inferencing and training data
          </p>
        </div>

        <div className="space-y-8 rounded-lg border bg-card p-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {llmOptions.map((llm) => (
              <button
                key={llm.id}
                onClick={() => {
                  setSelectedLLM(llm.id);
                  setSelectedModel(null);
                }}
                className={cn(
                  'flex flex-col items-center gap-3 rounded-lg border p-4 transition-all hover:border-primary/50 hover:bg-accent',
                  selectedLLM === llm.id && 'border-primary bg-accent'
                )}
              >
                <div className="relative h-10 w-10">
                  <Image
                    src={llm.icon}
                    alt={llm.name}
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="text-sm font-medium">{llm.name}</span>
              </button>
            ))}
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
            />
            <Button
              onClick={handleGenerate}
              disabled={!selectedLLM || !selectedModel || !url}
              size="lg"
            >
              Generate
            </Button>
          </div>

          {generatedText && (
            <>
              <div className="rounded-lg border bg-muted p-4">
                <pre className="whitespace-pre-wrap break-words text-sm">
                  {generatedText}
                </pre>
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