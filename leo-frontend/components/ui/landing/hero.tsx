'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { BorderBeam } from '@/components/ui/border-beam';
import Image from 'next/image';
import Typewriter from 'typewriter-effect';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.2
    }
  }
};

export function Hero() {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement waitlist signup
    console.log('Email submitted:', email);
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center bg-gradient-to-b from-black via-black to-black">
      {/* Purple gradient light effects */}
      <div className="absolute inset-0 z-[0]">
        {/* Left spotlight */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_20%_80%_at_20%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
        {/* Center spotlight */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_20%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
        {/* Right spotlight */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_20%_80%_at_80%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
      </div>
      
      {/* Content */}
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={stagger}
        className="relative z-10 w-full max-w-[1200px] mx-auto px-4 pt-32"
      >
        <div className="flex flex-col items-center">
          {/* Title badge */}
          <motion.div 
            variants={fadeInUp}
            className="rounded-full bg-[#1a1a1a] bg-opacity-40 backdrop-blur-md px-4 py-1.5 mb-4 shadow-[0_0_1px_1px_rgba(255,77,77,0.1)]"
          >
            <span className="text-sm bg-gradient-to-r from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] bg-clip-text text-transparent font-medium">
              Enjoy 50% Off
            </span>
          </motion.div>

          {/* Main heading with gradient */}
          <motion.div 
            variants={fadeInUp}
            className="max-w-[900px] text-center mb-5"
          >
            <h1 className="text-[3.5rem] leading-[1.15] sm:text-[4.5rem] font-medium tracking-[-0.02em]">
              <span className="text-white">The ultimate LLM-powered </span>
              <br />
              <span className="bg-gradient-to-r from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] bg-clip-text text-transparent inline-flex items-center gap-[0.5rem]">
                SEO
                <Typewriter
                  options={{
                    strings: [
                      " platform",
                      " AI agent",
                      " blogs",
                      " insights",
                      " keywords",
                      " backlinks"
                    ],
                    autoStart: true,
                    loop: true,
                    delay: 100,
                    deleteSpeed: 40,
                  }}
                />
              </span>
            </h1>
          </motion.div>

          {/* Description */}
          <motion.p 
            variants={fadeInUp}
            className="text-xl text-white/60 max-w-[600px] text-center mb-4"
          >
            Robots.txt, llms.txt, blogs, keywords, insights, and more
          </motion.p>

          {/* Supported AI Platforms */}
          <motion.div
            variants={fadeInUp}
            className="flex items-center gap-3 mb-8"
          >
            <span className="text-sm text-white/40">Powered by</span>
            <div className="flex items-center gap-4">
              <Image
                src="/openai.svg"
                alt="OpenAI"
                width={22}
                height={22}
              />
              <Image
                src="/claude.svg"
                alt="Anthropic Claude"
                width={22}
                height={22}
              />
              <Image
                src="/gemini.svg"
                alt="Google Gemini"
                width={22}
                height={22}
              />
             
              <Image
                src="/deepseek.svg"
                alt="DeepSeek"
                width={22}
                height={22}
              />
            </div>
          </motion.div>

          {/* Email form */}
          <motion.form 
            variants={fadeInUp}
            onSubmit={handleSubmit} 
            className="flex w-full max-w-[440px] gap-3 mb-16"
          >
            <Input
              type="email"
              placeholder="Email address..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/40"
              required
            />
            <Button type="submit" className="h-12 px-6 bg-gradient-to-br from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] text-white hover:opacity-90 text-md">
              Sign up now
            </Button>
          </motion.form>

          {/* Bottom Images */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: { 
                opacity: 1, 
                y: 0,
                transition: {
                  delay: 0.4,
                  duration: 0.8,
                  ease: [0.04, 0.62, 0.23, 0.98]
                }
              }
            }}
            className="w-full max-w-[1000px]"
          >
            <div className="relative rounded-lg">
              <img
                src="https://www.launchuicomponents.com/app-dark.png"
                className="w-full rounded-lg border border-white/10"
                alt="Platform preview"
              />
              <BorderBeam 
                className="absolute inset-0"
                size={150}
                colorFrom="#C084FC"
                colorTo="#FF4D4D"
                duration={15}
                delay={2}
                initialOffset={30}
              />
              <BorderBeam 
                className="absolute inset-0"
                size={150}
                colorFrom="#C084FC"
                colorTo="#FF4D4D"
                duration={15}
                delay={2}
                initialOffset={60}
              />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
