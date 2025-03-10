'use client';

// EXACT SAME IMPORTS as llms/page.tsx
import { useState } from 'react';
import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Copy, RotateCcw, ChevronDown, Loader2, Lock, TrendingUp, Link2, Globe, Search, Share2 } from 'lucide-react';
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// EXACT SAME llmOptions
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

// EXACT SAME getUserApiKeys function
async function getUserApiKeys() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return {}; // Return empty object if no user

    const { data: keys, error } = await supabase
      .from('user_api_keys')
      .select('*')
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching API keys:', error);
      return {}; // Return empty object on error
    }

    // Transform the data into the format we need
    const savedState = keys ? Object.keys(keys).reduce((acc, key) => {
      if (key.endsWith('_key') && keys[key]) {
        const providerId = key.replace('_key', '');
        acc[providerId] = true;
      }
      return acc;
    }, {} as {[key: string]: boolean}) : {};

    return savedState;
  } catch (error) {
    console.error('Error in getUserApiKeys:', error);
    return {}; // Return empty object on any error
  }
}

interface SEOInsights {
  score: number;
  metrics: {
    performance: number;
    accessibility: number;
    seo: number;
    bestPractices: number;
  };
  keywords: Array<{ word: string; count: number }>;
  backlinks: number;
  loadTime: number;
  mobileOptimized: boolean;
  recommendations: string[];
}

const defaultSeoData: SEOInsights = {
  score: 0,
  metrics: {
    performance: 0,
    accessibility: 0,
    seo: 0,
    bestPractices: 0
  },
  keywords: [],
  backlinks: 0,
  loadTime: 0,
  mobileOptimized: false,
  recommendations: []
};

export default function SeoPage() {
  const [selectedLLM, setSelectedLLM] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [seoData, setSeoData] = useState<SEOInsights>(defaultSeoData);

  const router = useRouter();

  // EXACT SAME useQuery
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
          type: 'seo'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to analyze URL');
      }

      const data = await response.json();
      if (data.success) {
        setSeoData(data.data);
      } else {
        throw new Error(data.error || 'Failed to generate SEO insights');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Failed to analyze website. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedLLMData = llmOptions.find(llm => llm.id === selectedLLM);

  const handleRetry = () => {
    setSeoData(defaultSeoData);
    setUrl('');
    setSelectedLLM(null);
    setSelectedModel(null);
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">SEO Insights</h1>
          <p className="mt-2 text-muted-foreground">
            Get detailed SEO analysis and recommendations for any website
          </p>
        </div>

        <div className="space-y-8 rounded-lg border bg-card p-6">
          {/* EXACT SAME LLM grid from LLMs.txt */}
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

          {/* EXACT SAME model selector */}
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
                  Analyzing...
                </>
              ) : (
                'Analyze'
              )}
            </Button>
          </div>

          {seoData && (
            <div className="space-y-8">
              {/* Overall Score Card */}
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-2xl font-bold">
                    Overall SEO Score
                  </CardTitle>
                  <div className="text-4xl font-bold text-primary">
                    {seoData.score}/100
                  </div>
                </CardHeader>
              </Card>

              {/* Metrics Grid */}
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {seoData?.metrics?.performance ?? 0}%
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Accessibility
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {seoData?.metrics?.accessibility ?? 0}%
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Search className="h-4 w-4" />
                      SEO
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {seoData?.metrics?.seo ?? 0}%
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Link2 className="h-4 w-4" />
                      Best Practices
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {seoData?.metrics?.bestPractices ?? 0}%
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Keywords Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Keywords</CardTitle>
                  <CardDescription>Most frequently used keywords on your site</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {seoData?.keywords?.map((keyword, index) => (
                      <div
                        key={index}
                        className="rounded-full bg-primary/10 px-3 py-1 text-sm"
                      >
                        {keyword.word} ({keyword.count})
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                  <CardDescription>Actions to improve your SEO score</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {seoData?.recommendations?.map((rec, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <div className="mt-1 h-2 w-2 rounded-full bg-primary" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Button 
                variant="outline"
                className="w-full"
                onClick={handleRetry}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Analyze Another URL
              </Button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}