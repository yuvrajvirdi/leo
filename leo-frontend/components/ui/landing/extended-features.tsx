'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Brain, TestTube2, HandMetal, Link as LinkIcon, ChartArea, Key, Cpu, Terminal, Code, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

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
    title: 'MCP Interface',
    subtitle: 'Autonomous SEO optimization powered by our MCP chatbot',
    gradient: 'from-[#FF4D4D] to-[#F9A8D4]',
    cards: [
      {
        title: 'Natural Conversation',
        subtitle: 'Chat with MCP to optimize your SEO strategy',
        component: (
          <div className="flex flex-col gap-4 p-4">
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF4D4D] to-[#F9A8D4] flex items-center justify-center">
                <Terminal className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 p-3 rounded-xl bg-white/5">
                How can I improve my website's SEO?
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF4D4D] to-[#F9A8D4] flex items-center justify-center">
                <Cpu className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 p-3 rounded-xl bg-white/5">
                Let me analyze your site and provide actionable recommendations...
              </div>
            </div>
          </div>
        )
      },
      {
        title: 'Performance Metrics',
        subtitle: 'Real-time SEO analysis and recommendations',
        component: (
          <div className="grid grid-cols-2 gap-4 p-4">
            {[
              { label: 'SEO Score', value: '92/100', change: '+5' },
              { label: 'Keywords', value: '156', change: '+12' },
              { label: 'Backlinks', value: '1.2K', change: '+89' },
              { label: 'Traffic', value: '25K', change: '+2.1K' }
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-lg bg-white/5">
                <div className="text-sm text-white/60">{stat.label}</div>
                <div className="flex items-end gap-2">
                  <div className="text-xl font-medium text-white">{stat.value}</div>
                  <div className="text-sm text-[#FF4D4D]">{stat.change}</div>
                </div>
              </div>
            ))}
          </div>
        )
      }
    ]
  },
  {
    title: 'LLMs.txt Creator',
    subtitle: 'Define and control how AI crawlers interact with your content',
    gradient: 'from-[#F9A8D4] to-[#C084FC]',
    cards: [
      {
        title: 'Interactive Editor',
        subtitle: 'Configure your LLMs.txt settings',
        component: (
          <div className="flex flex-col gap-4 p-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#F9A8D4]" />
                <span className="text-sm text-white/80">Model Access Control</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {['GPT-4', 'Claude 3', 'Gemini', 'DeepSeek'].map((model) => (
                  <div key={model} className="flex items-center gap-2 p-2 rounded-lg bg-white/5">
                    <div className="w-4 h-4 rounded border border-[#F9A8D4]" />
                    <span className="text-sm text-white/60">{model}</span>
                  </div>
                ))}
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
            <div className="font-mono text-sm text-white/80 bg-white/5 rounded-lg p-4">
              <div className="text-[#F9A8D4]"># LLMs.txt configuration</div>
              <div className="text-white">User-agent: GPT-4</div>
              <div className="text-white">Allow: /blog/*</div>
              <div className="text-white">Disallow: /admin/*</div>
              <div className="text-[#F9A8D4]"># Custom parameters</div>
              <div className="text-white">Max-tokens: 1000</div>
              <div className="text-white">Temperature: 0.7</div>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Multi-model Testing',
    subtitle: 'Test your content across different LLM models',
    gradient: 'from-[#C084FC] to-[#818CF8]',
    cards: [
      {
        title: 'Model Selection',
        subtitle: 'Choose which AI models to test against',
        component: (
          <div className="space-y-4 p-4">
            <Input 
              placeholder="Search models..."
              className="bg-white/5 border-white/10"
            />
            <div className="grid grid-cols-2 gap-3">
              {['GPT-4', 'Claude 3', 'Gemini', 'DeepSeek'].map((model) => (
                <div key={model} className="flex items-center gap-2 p-3 rounded-lg bg-white/5">
                  <div className="w-3 h-3 rounded-full bg-[#818CF8]" />
                  <span className="text-sm text-white/80">{model}</span>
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
          <div className="space-y-3 p-4">
            {[
              { model: 'GPT-4', score: 98, time: '1.2s' },
              { model: 'Claude 3', score: 96, time: '0.8s' },
              { model: 'Gemini', score: 94, time: '1.0s' }
            ].map((result) => (
              <div key={result.model} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#818CF8]" />
                  <span className="text-sm text-white/80">{result.model}</span>
                </div>
                <div className="flex gap-4">
                  <span className="text-xs text-[#818CF8]">{result.score}%</span>
                  <span className="text-xs text-white/60">{result.time}</span>
                </div>
              </div>
            ))}
          </div>
        )
      }
    ]
  },
  {
    title: 'Robots.txt Creator',
    subtitle: 'Generate and optimize your robots.txt file',
    gradient: 'from-[#818CF8] to-[#60A5FA]',
    cards: [
      {
        title: 'Rule Configuration',
        subtitle: 'Set up crawling rules and permissions',
        component: (
          <div className="space-y-4 p-4">
            <div className="space-y-2">
              {['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Sitemap: /sitemap.xml'].map((rule) => (
                <div key={rule} className="flex items-center gap-2 p-3 rounded-lg bg-white/5">
                  <Code className="w-4 h-4 text-[#60A5FA]" />
                  <span className="font-mono text-sm text-white/80">{rule}</span>
                </div>
              ))}
            </div>
          </div>
        )
      },
      {
        title: 'Site Structure',
        subtitle: 'Visual sitemap and crawl paths',
        component: (
          <div className="space-y-3 p-4">
            <div className="space-y-2">
              {[
                { path: '/', type: 'Homepage', status: 'Allow' },
                { path: '/blog/*', type: 'Blog Posts', status: 'Allow' },
                { path: '/admin/*', type: 'Admin Area', status: 'Block' },
                { path: '/api/*', type: 'API Routes', status: 'Block' }
              ].map((item) => (
                <div key={item.path} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-[#60A5FA]" />
                    <span className="text-sm text-white/80">{item.path}</span>
                  </div>
                  <span className={cn(
                    "text-xs px-2 py-1 rounded-full",
                    item.status === 'Allow' ? "bg-[#60A5FA]/20 text-[#60A5FA]" : "bg-red-500/20 text-red-500"
                  )}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Blog Generator',
    subtitle: 'Create SEO-optimized blog content with AI assistance',
    gradient: 'from-[#60A5FA] to-[#34D399]',
    cards: [
      {
        title: 'Content Editor',
        subtitle: 'Write and optimize your blog posts',
        component: (
          <div className="space-y-4 p-4">
            <div className="space-y-2">
              <Input 
                placeholder="Blog post title..."
                className="bg-white/5 border-white/10"
              />
              <div className="h-32 rounded-lg bg-white/5 border border-white/10 p-3 text-white/60">
                Start writing your blog post...
              </div>
              <div className="flex gap-2">
                <div className="px-2 py-1 rounded-md bg-[#34D399]/20 text-[#34D399] text-xs">
                  SEO Score: 92
                </div>
                <div className="px-2 py-1 rounded-md bg-[#60A5FA]/20 text-[#60A5FA] text-xs">
                  Readability: Good
                </div>
              </div>
            </div>
          </div>
        )
      },
      {
        title: 'Topic Research',
        subtitle: 'AI-powered content suggestions',
        component: (
          <div className="space-y-4 p-4">
            <div className="space-y-3">
              {[
                { topic: 'AI in SEO: Future Trends', score: 98, difficulty: 'Medium' },
                { topic: 'LLM Content Optimization', score: 95, difficulty: 'High' },
                { topic: 'SEO Best Practices 2024', score: 92, difficulty: 'Low' }
              ].map((topic) => (
                <div key={topic.topic} className="p-3 rounded-lg bg-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-white/80">{topic.topic}</span>
                    <span className="text-xs text-[#34D399]">{topic.score}%</span>
                  </div>
                  <div className="text-xs text-white/60">
                    Difficulty: {topic.difficulty}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Website Insights',
    subtitle: 'Get deep insights into your website\'s SEO performance',
    gradient: 'from-[#34D399] to-[#FBBF24]',
    cards: [
      {
        title: 'Performance Overview',
        subtitle: 'Key metrics and trends',
        component: (
          <div className="grid grid-cols-2 gap-4 p-4">
            {[
              { label: 'Domain Rating', value: '72/100', trend: '+5' },
              { label: 'Backlinks', value: '1.2K', trend: '+89' },
              { label: 'Keywords', value: '8.5K', trend: '+256' },
              { label: 'Traffic Value', value: '$25K', trend: '+12%' }
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-lg bg-white/5">
                <div className="text-sm text-white/60">{stat.label}</div>
                <div className="flex items-end gap-2">
                  <div className="text-xl font-medium text-white">{stat.value}</div>
                  <div className="text-sm text-[#34D399]">{stat.trend}</div>
                </div>
              </div>
            ))}
          </div>
        )
      },
      {
        title: 'Page Performance',
        subtitle: 'Individual page metrics',
        component: (
          <div className="space-y-3 p-4">
            {[
              { page: '/home', score: 98, traffic: '15K' },
              { page: '/blog', score: 95, traffic: '8K' },
              { page: '/features', score: 92, traffic: '5K' }
            ].map((page) => (
              <div key={page.page} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <span className="text-sm text-white/80">{page.page}</span>
                <div className="flex gap-4 items-center">
                  <div className="px-2 py-1 rounded-md bg-[#FBBF24]/20 text-[#FBBF24] text-xs">
                    Score: {page.score}
                  </div>
                  <span className="text-xs text-white/60">{page.traffic}/mo</span>
                </div>
              </div>
            ))}
          </div>
        )
      }
    ]
  },
  {
    title: 'Keywords Research',
    subtitle: 'Discover and analyze high-impact keywords',
    gradient: 'from-[#FBBF24] to-[#FB923C]',
    cards: [
      {
        title: 'Keyword Explorer',
        subtitle: 'Find and analyze keywords',
        component: (
          <div className="space-y-4 p-4">
            <Input 
              placeholder="Search for keywords..."
              className="bg-white/5 border-white/10"
            />
            <div className="space-y-2">
              {[
                { keyword: 'seo optimization', volume: '22K', difficulty: 'Medium' },
                { keyword: 'ai seo tools', volume: '15K', difficulty: 'Low' },
                { keyword: 'llm optimization', volume: '8K', difficulty: 'High' }
              ].map((item) => (
                <div key={item.keyword} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                  <span className="text-sm text-white/80">{item.keyword}</span>
                  <div className="flex gap-3">
                    <span className="text-xs text-white/60">{item.volume}/mo</span>
                    <span className="text-xs text-[#FB923C]">{item.difficulty}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      },
      {
        title: 'Competitor Analysis',
        subtitle: 'Track competitor keywords',
        component: (
          <div className="space-y-4 p-4">
            {[
              { competitor: 'competitor.com', shared: 156, unique: 89 },
              { competitor: 'example.com', shared: 98, unique: 45 },
              { competitor: 'sample.com', shared: 78, unique: 34 }
            ].map((comp) => (
              <div key={comp.competitor} className="p-3 rounded-lg bg-white/5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-white/80">{comp.competitor}</span>
                  <div className="flex gap-2">
                    <span className="text-xs text-[#FB923C]">{comp.shared} shared</span>
                    <span className="text-xs text-white/60">{comp.unique} unique</span>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-white/10">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-[#FBBF24] to-[#FB923C]"
                    style={{ width: `${(comp.shared / (comp.shared + comp.unique)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )
      }
    ]
  },
  {
    title: 'Backlink Campaign',
    subtitle: 'Build and manage your backlink strategy',
    gradient: 'from-[#FB923C] to-[#FF4D4D]',
    cards: [
      {
        title: 'Campaign Overview',
        subtitle: 'Monitor your backlink growth',
        component: (
          <div className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Links', value: '1.2K', change: '+89' },
                { label: 'Domain Rating', value: '85', change: '+2' },
                { label: 'Referring Domains', value: '450', change: '+15' },
                { label: 'Monthly Traffic', value: '25K', change: '+2.1K' }
              ].map((stat) => (
                <div key={stat.label} className="p-3 rounded-lg bg-white/5">
                  <div className="text-sm text-white/60 mb-1">{stat.label}</div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-medium text-white">{stat.value}</span>
                    <span className="text-xs text-[#FF4D4D]">{stat.change}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      },
      {
        title: 'Link Management',
        subtitle: 'Track and analyze your backlinks',
        component: (
          <div className="space-y-4 p-4">
            {[
              { site: 'techcrunch.com', dr: 92, status: 'Active' },
              { site: 'searchenginejournal.com', dr: 89, status: 'Pending' },
              { site: 'moz.com', dr: 94, status: 'Active' }
            ].map((link) => (
              <div key={link.site} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#FF4D4D]" />
                  <span className="text-sm text-white/80">{link.site}</span>
                </div>
                <div className="flex gap-3 items-center">
                  <span className="text-xs text-white/60">DR {link.dr}</span>
                  <span className={cn(
                    "text-xs px-2 py-1 rounded-full",
                    link.status === 'Active' ? "bg-[#FF4D4D]/20 text-[#FF4D4D]" : "bg-white/10 text-white/60"
                  )}>
                    {link.status}
                  </span>
                </div>
              </div>
            ))}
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
