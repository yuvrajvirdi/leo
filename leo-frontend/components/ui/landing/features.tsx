'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Globe, Shield, Bot, Search, FileText, Settings } from 'lucide-react';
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
    title: 'One-Click Generation',
    subtitle: 'Simply enter your website URL and get a perfectly formatted LLMs.txt file instantly',
    icon: Globe,
    gradient: 'from-[#FF4D4D] to-[#F9A8D4]'
  },
  {
    title: 'AI Visibility Control',
    subtitle: 'Define exactly how AI chatbots like ChatGPT can access and reference your content',
    icon: Shield,
    gradient: 'from-[#F9A8D4] to-[#C084FC]'
  },
  {
    title: 'ChatGPT Ready',
    subtitle: 'Ensure your content appears naturally in AI chat conversations',
    icon: Bot,
    gradient: 'from-[#FF4D4D] to-[#C084FC]'
  },
  {
    title: 'SEO Enhancement',
    subtitle: 'Boost your visibility in both search engines and AI platforms',
    icon: Search,
    gradient: 'from-[#C084FC] to-[#F9A8D4]'
  },
  {
    title: 'Content Guidelines',
    subtitle: 'Set clear rules for how AI should interpret and present your content',
    icon: FileText,
    gradient: 'from-[#F9A8D4] to-[#FF4D4D]'
  },
  {
    title: 'Guided Customization',
    subtitle: 'Edit your generated file with step-by-step explanations of each setting',
    icon: Settings,
    gradient: 'from-[#FF4D4D] to-[#C084FC]'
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
          <h2 className="text-4xl font-medium tracking-tight mb-4 text-white">
            Create your LLMs.txt in seconds
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Make your website AI-readable with a simple, powerful LLMs.txt generator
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
                  <div className={cn(
                    "flex items-center justify-center w-12 h-12 rounded-2xl mb-6",
                    "bg-gradient-to-br",
                    feature.gradient
                  )}>
                    <feature.icon className="w-6 h-6 text-white" />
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
