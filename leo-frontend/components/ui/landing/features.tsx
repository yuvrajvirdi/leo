'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Brain, TestTube2, HandMetal, Link as LinkIcon, ChartArea, Key, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const features = [
  {
    title: 'MCP Interface',
    subtitle: 'Autonomous SEO optimization powered by our MCP chatbot',
    icon: Cpu,
    gradient: 'from-[#FF4D4D] to-[#F9A8D4]'
  },
  {
    title: 'LLMs.txt Creator',
    subtitle: 'Define and control how AI crawlers interact with your content',
    icon: Brain,
    gradient: 'from-[#F9A8D4] to-[#C084FC]'
  },
  {
    title: 'Multi-model Testing',
    subtitle: 'Test your content across different LLM models',
    icon: TestTube2,
    gradient: 'from-[#C084FC] to-[#818CF8]'
  },
  {
    title: 'Robots.txt Creator',
    subtitle: 'Generate and optimize your robots.txt file',
    icon: HandMetal,
    gradient: 'from-[#818CF8] to-[#60A5FA]'
  },
  {
    title: 'Blog Generator',
    subtitle: 'Create SEO-optimized blog content with AI assistance',
    icon: LinkIcon,
    gradient: 'from-[#60A5FA] to-[#34D399]'
  },
  {
    title: 'Website Insights',
    subtitle: 'Get deep insights into your website\'s SEO performance',
    icon: ChartArea,
    gradient: 'from-[#34D399] to-[#FBBF24]'
  },
  {
    title: 'Keywords Research',
    subtitle: 'Discover and analyze high-impact keywords',
    icon: Key,
    gradient: 'from-[#FBBF24] to-[#FB923C]'
  },
  {
    title: 'Backlink Campaign',
    subtitle: 'Build and manage your backlink strategy',
    icon: LinkIcon,
    gradient: 'from-[#FB923C] to-[#FF4D4D]'
  }
];

export function Features() {
  return (
    <section className="relative w-full py-24 overflow-hidden bg-black">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="relative z-10 container mx-auto px-4"
      >
        {/* Section header */}
        <motion.div 
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-medium tracking-tight mb-4">
            Everything you need for SEO
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Comprehensive tools to help you optimize your content for both search engines and AI models
          </p>
        </motion.div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={fadeInUp}
              className="relative group"
            >
              <div className="relative overflow-hidden rounded-2xl bg-black/40 backdrop-blur-sm border border-white/[0.08] p-8 h-full">
                {/* Card spotlight effect */}
                <div className="absolute inset-0">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1),rgba(255,255,255,0))]" />
                </div>

                {/* Card gradient */}
                <div className={cn(
                  "absolute inset-0 opacity-5",
                  "bg-gradient-to-br",
                  feature.gradient
                )} />

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-start justify-between mb-6">
                    <div className={cn(
                      "flex items-center justify-center w-12 h-12 rounded-2xl",
                      "bg-gradient-to-br",
                      feature.gradient
                    )}>
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>

                    <Button
                      variant="link"
                      size="sm"
                      className={cn(
                        "text-sm font-normal",
                        "bg-gradient-to-br bg-clip-text text-transparent",
                        feature.gradient
                      )}
                    >
                      Learn more →
                    </Button>
                  </div>
                  
                  <h3 className="text-xl font-medium text-white mb-3">
                    {feature.title}
                  </h3>
                  
                  <p className="text-white/60 text-sm">
                    {feature.subtitle}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
