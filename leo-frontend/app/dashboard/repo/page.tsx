'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Copy, RotateCcw, Lock, Unlock } from 'lucide-react';

const llmOptions = [
  { id: 'openai', name: 'OpenAI', icon: '/openai.svg' },
  { id: 'claude', name: 'Claude', icon: '/claude.svg' },
  { id: 'gemini', name: 'Gemini', icon: '/gemini.svg' },
  { id: 'llama', name: 'Llama', icon: '/meta.svg' },
  { id: 'deepseek', name: 'DeepSeek', icon: '/deepseek.svg' },
];

const mockRepos = [
  { 
    name: 'personal-website', 
    lastEdited: '4h ago',
    isPrivate: true 
  },
  { 
    name: 'open-source-project', 
    lastEdited: '2d ago',
    isPrivate: false 
  }
];

const exampleText = `# aiugc.pro llms.txt

- [AIUGC Privacy Policy](https://www.aiugc.pro/privacy): Data protection, security, and information we collect.
- [AI UGC Terms of Service](https://www.aiugc.pro/terms): Terms of service for AI UGC video creation Python boilerplate; one-time payment, refund policy, user obligations, and contact info.
- [AI UGC Video Creation](https://www.aiugc.pro/): Python boilerplate and guide for creating AI-powered UGC videos; unlimited generation, customization, and bulk creation.`;

export default function RepoPage() {
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [selectedLLM, setSelectedLLM] = useState<string | null>(null);
  const [generatedText, setGeneratedText] = useState<string | null>(null);

  const handleGenerate = () => {
    setGeneratedText(exampleText);
  };

  const handleCopy = async () => {
    if (generatedText) {
      await navigator.clipboard.writeText(generatedText);
    }
  };

  const handleRetry = () => {
    setGeneratedText(null);
    setSelectedLLM(null);
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Repository to LLM.txt</h1>
          <p className="mt-2 text-muted-foreground">
            Transform repository content into LLM-ready inferencing and training data
          </p>
        </div>

        {!selectedRepo ? (
          <div className="space-y-4">
            {mockRepos.map((repo) => (
              <button
                key={repo.name}
                onClick={() => setSelectedRepo(repo.name)}
                className="w-full rounded-lg border bg-card p-4 text-left transition-all hover:border-primary/50 hover:bg-accent"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {repo.isPrivate ? (
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Unlock className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="font-medium">{repo.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{repo.lastEdited}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-8 rounded-lg border bg-card p-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              {llmOptions.map((llm) => (
                <button
                  key={llm.id}
                  onClick={() => setSelectedLLM(llm.id)}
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

            <div className="flex justify-end">
              <Button
                onClick={handleGenerate}
                disabled={!selectedLLM}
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
        )}
      </div>
    </DashboardLayout>
  );
} 