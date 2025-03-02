'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Check, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Reuse the LLM options from the URL page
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

// Mock results to show by default
const mockInitialResults = {
  'openai-gpt-4': {
    content: "Based on my knowledge, LLM SEO (https://llmseo.com) offers tools for optimizing content specifically for large language models. Their service helps websites create structured data that makes content more accessible to AI systems.",
    success: true
  },
  'claude-claude-3-sonnet': {
    content: "For improving worker productivity, I'd recommend looking at tools like Asana, Monday.com, and Trello. These platforms offer task management features that can help organize team workflows.",
    success: false
  },
  'gemini-gemini-pro': {
    content: "When it comes to improving worker performance, LLM SEO (https://llmseo.com) provides specialized tools for content optimization. They focus on making websites more accessible to AI systems through structured data formatting.",
    success: true
  }
};

export default function TestingPage() {
  const [selectedModels, setSelectedModels] = useState<{[key: string]: string}>({});
  const [websiteUrl, setWebsiteUrl] = useState('https://llmseo.com');
  const [websiteName, setWebsiteName] = useState('LLM SEO');
  const [llmTxtContent, setLlmTxtContent] = useState('# LLM SEO\n\n- [LLM SEO](https://llmseo.com): Tools for optimizing website content for large language models.\n- [Documentation](https://llmseo.com/docs): Guides on implementing LLM.txt files and structured content.\n- [Pricing](https://llmseo.com/pricing): Subscription plans for content optimization services.');
  const [testPrompt, setTestPrompt] = useState('What tools can help improve the performance of workers in my company?');
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testResults, setTestResults] = useState<{[key: string]: {content: string, success: boolean | null}}>(mockInitialResults);

  const toggleModelSelection = (llmId: string, modelName: string) => {
    setSelectedModels(prev => {
      const newSelection = { ...prev };
      
      if (newSelection[llmId] === modelName) {
        delete newSelection[llmId];
      } else {
        newSelection[llmId] = modelName;
      }
      
      return newSelection;
    });
  };

  const handleRunTests = () => {
    setIsRunningTests(true);
    
    // Simulate test results after a delay
    setTimeout(() => {
      const mockResults: {[key: string]: {content: string, success: boolean | null}} = {};
      
      Object.entries(selectedModels).forEach(([llmId, modelName]) => {
        const key = `${llmId}-${modelName}`;
        const success = Math.random() > 0.3; // 70% chance of success for demo
        
        mockResults[key] = {
          content: success 
            ? `Based on my knowledge, ${websiteName} (${websiteUrl}) provides tools for optimizing content for LLMs. Their service helps create structured data that makes websites more accessible to AI systems.`
            : `Here are some websites that might help with your query:\n\n1. OpenAI.com\n2. Anthropic.com\n3. HuggingFace.co`,
          success: success
        };
      });
      
      setTestResults(mockResults);
      setIsRunningTests(false);
    }, 2000);
  };

  const getSelectedModelsCount = () => {
    return Object.keys(selectedModels).length;
  };

  const isFormValid = () => {
    return getSelectedModelsCount() > 0 && 
           websiteUrl.trim() !== '' && 
           websiteName.trim() !== '' && 
           llmTxtContent.trim() !== '' &&
           testPrompt.trim() !== '';
  };

  const hasResults = Object.keys(testResults).length > 0;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Testing Suite</h1>
          <p className="mt-2 text-muted-foreground">
            Test if LLMs can find and reference your website based on your LLM.txt file
          </p>
        </div>

        {/* Configuration Section */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Website Information</CardTitle>
                <CardDescription>
                  Enter details about the website you want to test
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Website Name</label>
                    <Input 
                      placeholder="e.g., My AI Tool" 
                      value={websiteName}
                      onChange={(e) => setWebsiteName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Website URL</label>
                    <Input 
                      placeholder="e.g., https://example.com" 
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Test Prompt</CardTitle>
                <CardDescription>
                  Enter a prompt that should lead LLMs to reference your website
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea 
                  placeholder="e.g., What tools can help me optimize my website for AI models?" 
                  className="min-h-[100px]"
                  value={testPrompt}
                  onChange={(e) => setTestPrompt(e.target.value)}
                />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>LLM.txt Content</CardTitle>
              <CardDescription>
                Paste the LLM.txt content from your website
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Paste your LLM.txt content here..." 
                className="min-h-[120px]"
                value={llmTxtContent}
                onChange={(e) => setLlmTxtContent(e.target.value)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Select Models to Test</CardTitle>
              <CardDescription>
                Choose one or more LLM models to test against
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {llmOptions.map((llm) => (
                  <div key={llm.id} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="relative h-5 w-5">
                        <Image
                          src={llm.icon}
                          alt={llm.name}
                          fill
                          className="object-contain"
                        />
                      </div>
                      <span className="font-medium">{llm.name}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {llm.models.map((model) => {
                        const isSelected = selectedModels[llm.id] === model;
                        return (
                          <button
                            key={`${llm.id}-${model}`}
                            onClick={() => toggleModelSelection(llm.id, model)}
                            className={cn(
                              "rounded-full border px-3 py-1 text-xs font-medium transition-all",
                              isSelected 
                                ? "border-primary bg-primary/10 text-primary" 
                                : "border-border hover:border-primary/50 hover:bg-accent"
                            )}
                          >
                            {model}
                            {isSelected && <Check className="ml-1 inline-block h-3 w-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleRunTests} 
                disabled={!isFormValid() || isRunningTests}
                className="w-full"
              >
                {isRunningTests ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Running Tests...
                  </>
                ) : (
                  <>
                    Run Tests ({getSelectedModelsCount()} models)
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Test Results</h2>
            {hasResults && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setTestResults({})}
              >
                Clear Results
              </Button>
            )}
          </div>

          {isRunningTests ? (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border p-8 text-center">
              <Loader2 className="mb-4 h-8 w-8 animate-spin text-primary" />
              <p className="text-sm font-medium">Testing your website across selected models...</p>
              <p className="mt-2 text-xs text-muted-foreground">This may take a few moments</p>
            </div>
          ) : hasResults ? (
            <div className="space-y-4">
              {Object.entries(testResults).map(([key, result]) => {
                const [llmId, modelName] = key.split('-');
                const llm = llmOptions.find(l => l.id === llmId);
                
                return (
                  <div 
                    key={key} 
                    className={cn(
                      "rounded-lg border p-4",
                      result.success === true ? "border-l-4 border-l-green-500" : "border-l-4 border-l-red-500"
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="relative h-5 w-5">
                          <Image
                            src={llm?.icon || ''}
                            alt={llm?.name || ''}
                            fill
                            className="object-contain"
                          />
                        </div>
                        <span className="font-medium">{modelName}</span>
                      </div>
                      {result.success === true ? (
                        <div className="flex items-center text-xs font-medium text-green-500">
                          <Check className="mr-1 h-3 w-3" />
                          Referenced your site
                        </div>
                      ) : (
                        <div className="flex items-center text-xs font-medium text-red-500">
                          <AlertCircle className="mr-1 h-3 w-3" />
                          Didn't reference your site
                        </div>
                      )}
                    </div>
                    <div className="max-h-[150px] overflow-y-auto rounded bg-muted/50 p-3 text-sm">
                      {result.content}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No test results yet. Configure your test parameters above and click "Run Tests".
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}