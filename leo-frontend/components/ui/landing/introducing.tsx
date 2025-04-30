'use client';

import { motion } from 'framer-motion';
import { FileText, Bot, Globe } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function Introducing() {
  const features = [
    {
      icon: <FileText className="w-6 h-6" />,
      title: "LLMs.txt Standard",
      description: "A simple text file that defines how AI should interact with your website, similar to robots.txt for search engines."
    },
    {
      icon: <Bot className="w-6 h-6" />,
      title: "AI Interaction Control",
      description: "Specify permissions, guidelines, and preferences for how AI systems should access and interpret your content."
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Universal Compatibility",
      description: "Get your content seen by major AI platforms like ChatGPT, Claude, and others, ensuring maximum visibility in AI conversations."
    }
  ];

  return (
    <section className="py-24 bg-black">
      <div className="max-w-[1200px] mx-auto px-4">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-medium mb-6 text-white">
            What is LLMs.txt?
          </h2>
          <p className="text-xl text-white/60 max-w-[800px] mx-auto">
            LLMs.txt is the new standard that makes your website visible and accessible to AI chatbots like ChatGPT. 
            Just like robots.txt helps search engines find your site, LLMs.txt ensures your content appears 
            in AI chat conversations and is properly understood by AI systems.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              variants={fadeInUp}
              className="bg-white/5 rounded-xl p-6 border border-white/10 hover:border-white/20 transition-colors"
            >
              <div className="bg-gradient-to-br from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-white/60">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 }}
          variants={fadeInUp}
          className="mt-16 w-full max-w-[900px] mx-auto"
        >
          <div className="p-8 rounded-[20px] bg-[#111111] border border-white/5">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#FF605C]"></div>
                <div className="w-3 h-3 rounded-full bg-[#FFBD44]"></div>
                <div className="w-3 h-3 rounded-full bg-[#00CA4E]"></div>
              </div>
              <span className="text-white/40 text-sm">LLMs.txt</span>
            </div>
            <div className="relative">
              <pre className="text-[15px] leading-[1.8] text-white/80 font-mono">
                <code>{`# AIREADABLE.com LLMs.txt
# Version 1.0

User-agent: *
Allow: /blog/*
Allow: /docs/*
Disallow: /admin/*

# Site Information
Site-Name: AIREADABLE
Site-URL: https://aireadable.com
Description: AI-first website standard
Language: en-US

# Content Guidelines
Content-Type: documentation, blog
Preferred-Summary-Length: 200
AI-Training: allowed

# Important Pages
- [Documentation](https://aireadable.com/docs)
- [Blog](https://aireadable.com/blog)`}</code>
              </pre>
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-transparent to-[#111111]"></div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}