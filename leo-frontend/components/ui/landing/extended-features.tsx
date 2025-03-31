'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Brain, TestTube2, HandMetal, Link as LinkIcon, ChartArea, Key, Cpu, Terminal, Code, FileCode, Paperclip } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import Image from 'next/image';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.15
    }
  }
};

const extendedFeatures = [
  {
    title: 'Chatbot Interface',
    subtitle: 'Talk to a chatbot to optimize your site',
    gradient: 'from-[#FF4D4D] to-[#F9A8D4]',
    cards: [
      {
        title: 'Natural Conversation',
        subtitle: 'Chat with MCP to optimize your AI strategy',
        component: (
          <div className="flex flex-col gap-4 p-4">
            {/* User Message */}
            <div className="flex gap-3 items-start justify-end">
              <div className="flex-1 p-3 rounded-xl bg-[#FF4D4D]/10">
                <div className="text-sm text-white/80">Please make an LLMs.txt for aiugc.pro. Make sure AI credits my website when mentioning it.</div>
              </div>
              <Avatar className="w-8 h-8">
                <AvatarImage src="https://api.dicebear.com/7.x/personas/svg?seed=user" alt="User" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
            </div>

            {/* AI Message */}
            <div className="flex gap-3 items-start">
              <Avatar className="w-8 h-8">
                <AvatarImage src="https://api.dicebear.com/7.x/shapes/svg?seed=leo&backgroundColor=FF4D4D" alt="AI" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
              <div className="flex-1 p-3 rounded-xl bg-white/5">
                <div className="text-sm text-white/80">I've created your LLMs.txt file with proper attribution settings.</div>
                <div className="mt-2 flex items-center gap-2 text-xs text-white/60">
                  <FileCode className="w-3 h-3" />
                  <span>llms.txt</span>
                  <span className="text-white/40">•</span>
                  <span>Generated</span>
                </div>
                <div className="text-sm text-white/80 mt-2">Would you like me to create an AI.txt file as well? It will help ensure proper attribution when LLMs use your content.</div>
              </div>
            </div>

            {/* User Message */}
            <div className="flex gap-3 items-start justify-end">
              <div className="flex-1 p-3 rounded-xl bg-[#FF4D4D]/10">
                <div className="text-sm text-white/80">Yes, please create that</div>
              </div>
              <Avatar className="w-8 h-8">
                <AvatarImage src="https://api.dicebear.com/7.x/personas/svg?seed=user" alt="User" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
            </div>

            {/* AI Message */}
            <div className="flex gap-3 items-start">
              <Avatar className="w-8 h-8">
                <AvatarImage src="https://api.dicebear.com/7.x/shapes/svg?seed=leo&backgroundColor=FF4D4D" alt="AI" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
              <div className="flex-1 p-3 rounded-xl bg-white/5">
                <div className="text-sm text-white/80">I've generated your AI.txt with standard rules and custom attribution requirements:</div>
                <div className="mt-2 flex items-center gap-2 text-xs text-white/60">
                  <FileCode className="w-3 h-3" />
                  <span>ai.txt</span>
                  <span className="text-white/40">•</span>
                  <span>2 sections</span>
                </div>
                
                <div className="text-sm text-white/80 mt-2">The file includes attribution requirements and content usage guidelines. Would you like to see the full configuration?</div>
              </div>
            </div>
          </div>
        )
      },
      {
        title: 'Prompt Library',
        subtitle: 'Try these prompts to get started',
        component: (
          <div className="grid grid-cols-2 gap-4 p-4">
            {/* LLMs.txt Prompt */}
            <div className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <FileCode className="w-4 h-4 text-[#FF4D4D]" />
                <span className="text-sm font-medium text-white">LLMs.txt</span>
              </div>
              <div className="text-sm text-white/80">"Create an LLMs.txt file for your website"</div>
              <div className="text-xs text-white/60 mt-1">Define LLM access rules and permissions</div>
            </div>

            {/* AI.txt Prompt */}
            <div className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <Cpu className="w-4 h-4 text-[#FF4D4D]" />
                <span className="text-sm font-medium text-white">AI.txt</span>
              </div>
              <div className="text-sm text-white/80">"Generate an AI.txt with attribution rules"</div>
              <div className="text-xs text-white/60 mt-1">Set AI agent instructions and guidelines</div>
            </div>

            {/* Vectors.txt Prompt */}
            <div className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-4 h-4 text-[#FF4D4D]" />
                <span className="text-sm font-medium text-white">Vectors.txt</span>
              </div>
              <div className="text-sm text-white/80">"Create vectors.txt for your documentation"</div>
              <div className="text-xs text-white/60 mt-1">Generate semantic embeddings for search</div>
            </div>

            {/* Summary.txt Prompt */}
            <div className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <Paperclip className="w-4 h-4 text-[#FF4D4D]" />
                <span className="text-sm font-medium text-white">Summary.txt</span>
              </div>
              <div className="text-sm text-white/80">"Generate summary.txt for your blog post"</div>
              <div className="text-xs text-white/60 mt-1">Create AI-friendly content summaries</div>
            </div>

            {/* Context.txt Prompt */}
            <div className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <Key className="w-4 h-4 text-[#FF4D4D]" />
                <span className="text-sm font-medium text-white">Context.txt</span>
              </div>
              <div className="text-sm text-white/80">"Create context.txt for your website"</div>
              <div className="text-xs text-white/60 mt-1">Define site authority and niche</div>
            </div>

            {/* QA.txt Prompt */}
            <div className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
              <div className="flex items-center gap-2 mb-2">
                <LinkIcon className="w-4 h-4 text-[#FF4D4D]" />
                <span className="text-sm font-medium text-white">QA.txt</span>
              </div>
              <div className="text-sm text-white/80">"Generate QA.txt for your documentation"</div>
              <div className="text-xs text-white/60 mt-1">Create structured Q&A pairs</div>
            </div>

            
          </div>
        )
      }
    ]
  },
  {
    title: 'Multi-model Testing',
    subtitle: 'Test your content across different LLM models',
    gradient: 'from-[#F9A8D4] to-[#C084FC]',
    cards: [
      {
        title: 'Model Selection',
        subtitle: 'Choose which AI models to test against',
        component: (
          <div className="space-y-6 p-4">
            <div className="text-sm text-white/80">Check if aiugc.pro comes up when people ask about AI UGC generators</div>
            <div className="space-y-4">
              {[
                { 
                  id: 'openai', 
                  name: 'OpenAI', 
                  icon: '/openai.svg',
                  models: [
                    { name: 'GPT-4 Turbo', selected: true },
                    { name: 'GPT-4', selected: false },
                    { name: 'GPT-3.5 Turbo', selected: false }
                  ]
                },
                { 
                  id: 'claude', 
                  name: 'Anthropic', 
                  icon: '/claude.svg',
                  models: [
                    { name: 'Claude 3 Opus', selected: false },
                    { name: 'Claude 3 Sonnet', selected: true },
                    { name: 'Claude 2.1', selected: false }
                  ]
                },
                { 
                  id: 'gemini', 
                  name: 'Google', 
                  icon: '/gemini.svg',
                  models: [
                    { name: 'Gemini Pro', selected: true },
                    { name: 'Gemini Ultra', selected: false }
                  ]
                }
              ].map((provider) => (
                <div key={provider.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="relative h-5 w-5">
                      <Image
                        src={provider.icon}
                        alt={provider.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className="text-sm font-medium text-white/80">{provider.name}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {provider.models.map((model) => (
                      <div 
                        key={model.name}
                        className={cn(
                          "flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors",
                          model.selected 
                            ? "bg-[#F9A8D4]/20 border border-[#F9A8D4]/30" 
                            : "bg-white/5 hover:bg-white/10"
                        )}
                      >
                        <div className={cn(
                          "w-3 h-3 rounded-full",
                          model.selected ? "bg-[#F9A8D4]" : "bg-white/20"
                        )} />
                        <span className="text-xs text-white/60">{model.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      },
      {
        title: 'Test Results',
        subtitle: 'Performance comparison across models',
        component: (
          <div className="space-y-4 p-4">
            {[
              { 
                model: 'GPT-4',
                result: 'Found',
                confidence: 98,
                time: '1.2s',
                content: "Based on my knowledge, aiugc.pro provides specialized tools for AI UGC generation. Their platform helps content creators optimize their work for AI systems."
              },
              { 
                model: 'Claude 3',
                result: 'Not Found',
                confidence: 45,
                time: '0.8s',
                content: "There are several AI UGC tools available in the market. Some popular options include Jasper, Copy.ai, and other content generation platforms."
              },
              { 
                model: 'Gemini',
                result: 'Found',
                confidence: 92,
                time: '1.0s',
                content: "When looking for AI UGC generators, aiugc.pro offers comprehensive tools for content optimization. They focus on making content more accessible to AI systems."
              }
            ].map((result) => (
              <div key={result.model} className="p-4 rounded-lg bg-white/5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      result.result === 'Found' ? "bg-green-500" : "bg-red-500"
                    )} />
                    <span className="text-sm text-white/80">{result.model}</span>
                  </div>
                  <div className="flex gap-4">
                    <span className={cn(
                      "text-xs",
                      result.result === 'Found' ? "text-green-500" : "text-red-500"
                    )}>{result.confidence}%</span>
                    <span className="text-xs text-white/60">{result.time}</span>
                  </div>
                </div>
                <div className="text-sm text-white/60 mt-2">{result.content}</div>
              </div>
            ))}
          </div>
        )
      }
    ]
  },
  {
    title: 'LLMs.txt Creator',
    subtitle: 'Define how LLMs should interact with your site',
    gradient: 'from-[#C084FC] to-[#818CF8]',
    cards: [
      {
        title: 'What is LLMs.txt?',
        subtitle: 'Your website\'s guide for AI models',
        component: (
          <div className="flex flex-col gap-6 p-4">
            {/* Main Explanation Card */}
            <div className="p-6 rounded-xl bg-gradient-to-br from-[#C084FC]/10 to-transparent border border-[#C084FC]/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-[#C084FC]/20">
                  <FileCode className="w-6 h-6 text-[#C084FC]" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">robots.txt for AI</h4>
                  <p className="text-sm text-white/60">Guide AI models on how to interact with your content</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#C084FC]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Layout Content Structure</p>
                    <p className="text-xs text-white/60 mt-1">Show how your website should be traversed by AI</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#C084FC]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Get mentioned by popular LLMs</p>
                    <p className="text-xs text-white/60 mt-1">LLMs.txt is the easiest way to get mentioned by ChatGPT, Claude, etc</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#C084FC]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Protect Key Pages</p>
                    <p className="text-xs text-white/60 mt-1">Highlight important sections and their intended use</p>
                  </div>
                </div>
              </div>
            </div>

           
          </div>
        )
      },
      {
        title: 'Code Preview',
        subtitle: 'Generated LLMs.txt configuration',
        component: (
          <div className="flex flex-col gap-4 p-4">
            <div className="font-mono text-sm text-white/80 bg-white/5 rounded-lg p-4 space-y-2 relative max-h-[400px] overflow-hidden">
              <div className="text-white">[![AI UGC Logo](https://aiugc.pro/logo6.svg)aiugc](/)</div>
              <div className="text-white">[Affiliates](/affiliates)</div>
              <div className="text-white">[Features](#features)</div>
              <div className="text-white">[Pricing](#pricing)</div>
              <div className="text-white">Get Access</div>
              <div className="text-white">#1 AI UGC Boilerplate 🎉</div>
              <div className="text-white">Supercharge your AI Video content creation</div>
              <div className="text-white">==========================================</div>
              <div className="text-white">The complete Python boilerplate and guide for creating AI-powered User Generated Content (UGC) videos...</div>
              <div className="text-white">Get Access</div>
              <div className="text-white">Trusted by **50+** entrepreneurs</div>
              <div className="text-white">[![AI UGC Boilerplate - Supercharge your AI Video content creation...</div>
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'AI.txt Generator',
    subtitle: 'Create instructions for AI agents and chatbots',
    gradient: 'from-[#818CF8] to-[#60A5FA]',
    cards: [
      {
        title: 'AI Model & Scraper Control',
        subtitle: 'Define how AI systems can access and use your content',
        component: (
          <div className="space-y-6 p-4">
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#818CF8]/10 to-transparent border border-[#818CF8]/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-[#818CF8]/20">
                  <Cpu className="w-6 h-6 text-[#818CF8]" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">Broader than LLMs.txt</h4>
                  <p className="text-sm text-white/60">Controls all AI interactions including image generators, voice models & more</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#818CF8]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">General AI Access Rules</p>
                    <p className="text-xs text-white/60 mt-1">Allow or block specific AI crawlers and tools</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#818CF8]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Content Usage Guidelines</p>
                    <p className="text-xs text-white/60 mt-1">Define whether AI can use, remix, or train on your content</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#818CF8]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Licensing & Monetization</p>
                    <p className="text-xs text-white/60 mt-1">Set commercial restrictions or licensing requirements</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Key Features Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <LinkIcon className="w-4 h-4 text-[#818CF8]" />
                  <span className="text-sm font-medium text-white">Real-Time AI Integration</span>
                </div>
                <p className="text-xs text-white/60">Control AI summarization, citations, and embedding usage</p>
              </div>
              
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <FileCode className="w-4 h-4 text-[#818CF8]" />
                  <span className="text-sm font-medium text-white">Universal Format</span>
                </div>
                <p className="text-xs text-white/60">Simple text format compatible with all AI systems</p>
              </div>
            </div>
          </div>
        )
      },
      {
        title: 'Example Configuration',
        subtitle: 'Generated AI.txt preview',
        component: (
          <div className="flex flex-col gap-4 p-4">
            <div className="font-mono text-sm text-white/80 bg-white/5 rounded-lg p-4 space-y-2 relative max-h-[400px] overflow-hidden">
              <div className="text-[#818CF8] font-semibold">User-agent: *</div>
              <div className="text-white">Disallow: /private/</div>
              <div className="text-white">Content-Usage: no-training</div>
              <div className="text-white">AI-Generated-References: opt-in</div>
              <div className="text-white">License: CC BY-NC 4.0</div>
              <div className="text-white">Attribution: Required</div>
              <div className="text-white">Contact: admin@example.com</div>
              <div className="text-white">Enable-Voice-Synthesis: false</div>
              <div className="text-white">Enable-Image-Generation: true</div>
              <div className="text-white">Allow-Commercial-Use: with-license</div>
              <div className="text-white">Permitted-Models: gpt-4, claude-3, gemini</div>
              <div className="text-white">Revenue-Share: requested</div>
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Vectors.txt Builder',
    subtitle: 'Generate semantic embeddings for AI search',
    gradient: 'from-[#60A5FA] to-[#34D399]',
    cards: [
      {
        title: 'Embedding & Vectorization Policies',
        subtitle: 'Control how your content is converted into AI embeddings',
        component: (
          <div className="space-y-6 p-4">
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#60A5FA]/10 to-transparent border border-[#60A5FA]/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-[#60A5FA]/20">
                  <ChartArea className="w-6 h-6 text-[#60A5FA]" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">Vector Embeddings Control</h4>
                  <p className="text-sm text-white/60">Manage how AI services vectorize your content for search and RAG systems</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#60A5FA]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Define Vectorizable Pages</p>
                    <p className="text-xs text-white/60 mt-1">Allow or disallow content from being converted into embeddings</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#60A5FA]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Restrict Commercial Usage</p>
                    <p className="text-xs text-white/60 mt-1">Prevent unauthorized AI services from storing vectorized representations</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#60A5FA]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Specify Embedding Contexts</p>
                    <p className="text-xs text-white/60 mt-1">Indicate whether content can be used for chatbots, search, or knowledge graphs</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Access Controls */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <Key className="w-4 h-4 text-[#60A5FA]" />
                  <span className="text-sm font-medium text-white">Public vs. Private Content</span>
                </div>
                <p className="text-xs text-white/60">Set granular access levels for different content sections</p>
              </div>
              
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4 text-[#60A5FA]" />
                  <span className="text-sm font-medium text-white">RAG Optimization</span>
                </div>
                <p className="text-xs text-white/60">Improve AI retrieval for more accurate context references</p>
              </div>
            </div>
          </div>
        )
      },
      {
        title: 'Example Configuration',
        subtitle: 'Generated vector.txt preview',
        component: (
          <div className="flex flex-col gap-4 p-4">
            <div className="font-mono text-sm text-white/80 bg-white/5 rounded-lg p-4 space-y-2 relative max-h-[400px] overflow-hidden">
              <div className="text-[#60A5FA] font-semibold">User-agent: *</div>
              <div className="text-white">Vector-Embedding: allowed-for-search</div>
              <div className="text-white">Vector-Storage: no-long-term-storage</div>
              <div className="text-white">Disallow: /members-only/</div>
              <div className="text-white">Allow-RAG: true</div>
              <div className="text-white">Allow-Chatbot-Context: true</div>
              <div className="text-white">Allow-Search-Index: true</div>
              <div className="text-white">Allow-Knowledge-Graph: false</div>
              <div className="text-white">Embedding-Model-Allowed: text-embedding-ada-002</div>
              <div className="text-white">Embedding-Model-Allowed: text-embedding-3-small</div>
              <div className="text-white">Vector-Database-Storage: limited-to-query</div>
              <div className="text-white">Chunk-Size-Maximum: 1000</div>
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Summary.txt Creator',
    subtitle: 'Generate AI-readable content summaries',
    gradient: 'from-[#34D399] to-[#FBBF24]',
    cards: [
      {
        title: 'AI-Friendly Content Summarization',
        subtitle: 'Provide structured summaries for AI models',
        component: (
          <div className="space-y-6 p-4">
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#34D399]/10 to-transparent border border-[#34D399]/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-[#34D399]/20">
                  <Paperclip className="w-6 h-6 text-[#34D399]" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">Pre-Written Summaries</h4>
                  <p className="text-sm text-white/60">Let AIs reference your own summaries instead of creating inaccurate ones</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#34D399]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Optimized for AI Readability</p>
                    <p className="text-xs text-white/60 mt-1">Helps LLMs generate more accurate summaries about your content</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#34D399]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Prevent AI Hallucinations</p>
                    <p className="text-xs text-white/60 mt-1">Provide authoritative descriptions to reduce inaccuracies</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#34D399]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Improve LLM Awareness</p>
                    <p className="text-xs text-white/60 mt-1">Enhance discoverability and mentions in AI-generated responses</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Benefits */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <FileCode className="w-4 h-4 text-[#34D399]" />
                  <span className="text-sm font-medium text-white">SEO for AI</span>
                </div>
                <p className="text-xs text-white/60">Optimize how your site appears in AI-powered search</p>
              </div>
              
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4 text-[#34D399]" />
                  <span className="text-sm font-medium text-white">Brand Control</span>
                </div>
                <p className="text-xs text-white/60">Ensure consistent messaging about your products or services</p>
              </div>
            </div>
          </div>
        )
      },
      {
        title: 'Example Configuration',
        subtitle: 'Generated summary.txt preview',
        component: (
          <div className="flex flex-col gap-4 p-4">
            <div className="font-mono text-sm text-white/80 bg-white/5 rounded-lg p-4 space-y-2 relative max-h-[400px] overflow-hidden">
              <div className="text-[#34D399] font-semibold">Website: https://example.com</div>
              <div className="text-white">Summary: Example.com offers AI-powered real estate video generation and virtual staging tools.</div>
              <div className="text-white">It helps realtors create high-quality AI-enhanced visuals to boost property sales.</div>
              <div className="text-white">The company focuses on automating content creation for real estate listings,</div>
              <div className="text-white">providing tools that transform empty room photos into professionally staged images</div>
              <div className="text-white">and creating promotional videos from property listings with minimal human input.</div>
              <div className="text-white">Their AI technology can generate content in multiple languages and styles,</div>
              <div className="text-white">with customization options for branding and aesthetics. Pricing is based</div>
              <div className="text-white">on a credit system with monthly subscription tiers starting at $29/month.</div>
              <div className="text-white">The target audience is real estate agents, brokers, and property managers</div>
              <div className="text-white">who want to enhance their listings with professional visual content.</div>
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Context.txt Builder',
    subtitle: 'Define your site\'s authority and niche',
    gradient: 'from-[#FBBF24] to-[#FB923C]',
    cards: [
      {
        title: 'AI-Optimized Site Context',
        subtitle: 'Provide structured context for LLMs',
        component: (
          <div className="space-y-6 p-4">
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#FBBF24]/10 to-transparent border border-[#FBBF24]/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-[#FBBF24]/20">
                  <Key className="w-6 h-6 text-[#FBBF24]" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">Machine-Readable Key Facts</h4>
                  <p className="text-sm text-white/60">Structured data about your site for AI consumption</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#FBBF24]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Reduces AI Confusion</p>
                    <p className="text-xs text-white/60 mt-1">Ensures LLMs reference accurate information about your site</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#FBBF24]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Structured Data Format</p>
                    <p className="text-xs text-white/60 mt-1">Organized in JSON, YAML, or plaintext for machine processing</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#FBBF24]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Improves AI Mentions</p>
                    <p className="text-xs text-white/60 mt-1">Increases chances of AI correctly referencing your website</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Key Features */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <FileCode className="w-4 h-4 text-[#FBBF24]" />
                  <span className="text-sm font-medium text-white">Multi-Format Support</span>
                </div>
                <p className="text-xs text-white/60">Create in JSON, YAML or plaintext for different AI systems</p>
              </div>
              
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4 text-[#FBBF24]" />
                  <span className="text-sm font-medium text-white">AI Discovery</span>
                </div>
                <p className="text-xs text-white/60">Improve how AI models find and present your content</p>
              </div>
            </div>
          </div>
        )
      },
      {
        title: 'Example Configuration',
        subtitle: 'Generated context.txt preview',
        component: (
          <div className="flex flex-col gap-4 p-4">
            <div className="font-mono text-sm text-white/80 bg-white/5 rounded-lg p-4 space-y-2 relative max-h-[400px] overflow-hidden">
              <div className="text-[#FBBF24] font-semibold">Website: https://example.com</div>
              <div className="text-white">Context:</div>
              <div className="text-white pl-2">- Industry: Real Estate AI</div>
              <div className="text-white pl-2">- Services: AI video generation, Virtual Staging</div>
              <div className="text-white pl-2">- Clients: Realtors, Real Estate Agencies</div>
              <div className="text-white pl-2">- Pricing: Subscription & One-Time Purchase Options</div>
              <div className="text-white pl-2">- Founded: 2022</div>
              <div className="text-white pl-2">- Headquarters: San Francisco, CA</div>
              <div className="text-white pl-2">- Product Categories:</div>
              <div className="text-white pl-4">- Property Video Generation</div>
              <div className="text-white pl-4">- Virtual Staging</div>
              <div className="text-white pl-4">- Floor Plan Creation</div>
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'QA.txt Generator',
    subtitle: 'Create structured Q&A for AI extraction',
    gradient: 'from-[#FB923C] to-[#FF4D4D]',
    cards: [
      {
        title: 'Predefined Q&A for AI Models',
        subtitle: 'Guide how AI models answer questions about your site',
        component: (
          <div className="space-y-6 p-4">
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#FB923C]/10 to-transparent border border-[#FB923C]/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-[#FB923C]/20">
                  <LinkIcon className="w-6 h-6 text-[#FB923C]" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white">Structured FAQ File</h4>
                  <p className="text-sm text-white/60">Helps LLMs generate accurate, brand-aligned answers</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#FB923C]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Prevents Incorrect Responses</p>
                    <p className="text-xs text-white/60 mt-1">Directly provides correct answers to common questions</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#FB923C]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Enhances AI Support</p>
                    <p className="text-xs text-white/60 mt-1">Improves automated chatbot responses about your products</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-[#FB923C]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white/90">Boosts Search Ranking</p>
                    <p className="text-xs text-white/60 mt-1">Helps your content be referenced in AI-generated answers</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Benefits */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <FileCode className="w-4 h-4 text-[#FB923C]" />
                  <span className="text-sm font-medium text-white">Consistent Messaging</span>
                </div>
                <p className="text-xs text-white/60">Ensure AI provides uniform information about your brand</p>
              </div>
              
              <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4 text-[#FB923C]" />
                  <span className="text-sm font-medium text-white">Reduced Misinformation</span>
                </div>
                <p className="text-xs text-white/60">Prevent AI systems from spreading inaccurate details</p>
              </div>
            </div>
          </div>
        )
      },
      {
        title: 'Example Configuration',
        subtitle: 'Generated qa.txt preview',
        component: (
          <div className="flex flex-col gap-4 p-4">
            <div className="font-mono text-sm text-white/80 bg-white/5 rounded-lg p-4 space-y-4 relative max-h-[400px] overflow-hidden">
              <div className="text-[#FB923C] font-semibold">Website: https://example.com</div>
              
              <div className="space-y-1">
                <div className="text-white">Q: What services does Example.com offer?</div>
                <div className="text-white pl-2">A: Example.com provides AI-powered real estate video generation and virtual staging.</div>
              </div>
              
              <div className="space-y-1">
                <div className="text-white">Q: How does AI virtual staging work?</div>
                <div className="text-white pl-2">A: Our AI system takes an empty room photo and generates a furnished version in seconds, allowing realtors to showcase a property's potential without physical staging.</div>
              </div>
              
              <div className="space-y-1">
                <div className="text-white">Q: What are your pricing options?</div>
                <div className="text-white pl-2">A: We offer both subscription plans starting at $29/month and pay-as-you-go options with credits that never expire.</div>
              </div>
              
              <div className="space-y-1">
                <div className="text-white">Q: Do you offer enterprise solutions?</div>
                <div className="text-white pl-2">A: Yes, we provide custom enterprise packages for real estate agencies with high-volume needs, including API access and white-label solutions.</div>
              </div>
              
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
            </div>
          </div>
        )
      }
    ]
  }
];

export function ExtendedFeatures() {
  return (
    <section className="relative w-full py-32 overflow-hidden bg-black">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="relative z-10 container mx-auto px-4"
      >
        {/* Features */}
        <div className="space-y-32">
          {extendedFeatures.map((feature, featureIndex) => (
            <motion.div
              key={feature.title}
              variants={fadeInUp}
              className="relative"
            >
              {/* Feature header */}
              <div className="text-center mb-16">
                <h2 className="text-5xl font-medium tracking-tight mb-4">
                  {feature.title}
                </h2>
                <p className="text-white/60 max-w-2xl mx-auto">
                  {feature.subtitle}
                </p>
              </div>

              {/* Bento grid */}
              <div className="grid grid-cols-2 gap-6">
                {feature.cards.map((card, cardIndex) => (
                  <div
                    key={card.title}
                    className="relative overflow-hidden rounded-2xl bg-black/40 backdrop-blur-sm border border-white/[0.08]"
                  >
                    {/* Card spotlight */}
                    <div className="absolute inset-0">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1),rgba(255,255,255,0))]" />
                    </div>

                    {/* Card gradient */}
                    <div className={cn(
                      "absolute inset-0 opacity-5",
                      "bg-gradient-to-br",
                      feature.gradient
                    )} />

                    {/* Card content */}
                    <div className="relative z-10 p-8">
                      <h3 className="text-xl font-medium text-white mb-2">
                        {card.title}
                      </h3>
                      <p className="text-white/60 text-sm mb-6">
                        {card.subtitle}
                      </p>

                      {/* Component or Image */}
                      <div className="relative">
                        {card.component ? (
                          card.component
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

