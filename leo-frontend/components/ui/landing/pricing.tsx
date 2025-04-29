'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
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

export function Pricing() {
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
            Simple, transparent pricing
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Get lifetime access to all features for a one-time payment
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-[1000px] mx-auto">
          {/* Our Plan */}
          <motion.div
            variants={fadeInUp}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] p-[1px]"
          >
            <div className="relative h-full rounded-2xl bg-black p-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1),rgba(255,255,255,0))]" />
              
              <div className="relative z-10">
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-white mb-2">aireadable</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-white">$10</span>
                    <span className="text-white/60">one-time</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-white">
                    <Check className="w-5 h-5 text-[#34D399]" />
                    <span>Lifetime access to all features</span>
                  </li>
                  <li className="flex items-center gap-3 text-white">
                    <Check className="w-5 h-5 text-[#34D399]" />
                    <span>Unlimited LLMs.txt generation</span>
                  </li>
                  <li className="flex items-center gap-3 text-white">
                    <Check className="w-5 h-5 text-[#34D399]" />
                    <span>Use your own OpenAI API key</span>
                  </li>
                  <li className="flex items-center gap-3 text-white">
                    <Check className="w-5 h-5 text-[#34D399]" />
                    <span>Free updates forever</span>
                  </li>
                </ul>

                <Button 
                  className="w-full bg-gradient-to-br from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] text-white hover:opacity-90"
                >
                  Get Started
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Competitors */}
          <motion.div
            variants={fadeInUp}
            className="relative overflow-hidden rounded-2xl bg-white/5 p-8"
          >
            <div className="mb-8">
              <h3 className="text-2xl font-medium text-white/60 mb-2">Other Platforms</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-white/60">$20</span>
                <span className="text-white/40">/month</span>
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3 text-white/60">
                <X className="w-5 h-5 text-[#FF4D4D]" />
                <span>Limited monthly generations</span>
              </li>
              <li className="flex items-center gap-3 text-white/60">
                <X className="w-5 h-5 text-[#FF4D4D]" />
                <span>Expensive monthly fees</span>
              </li>
              <li className="flex items-center gap-3 text-white/60">
                <X className="w-5 h-5 text-[#FF4D4D]" />
                <span>No customization options</span>
              </li>
              <li className="flex items-center gap-3 text-white/60">
                <X className="w-5 h-5 text-[#FF4D4D]" />
                <span>Feature limitations</span>
              </li>
              <li className="flex items-center gap-3 text-white/60">
                <X className="w-5 h-5 text-[#FF4D4D]" />
                <span>Poor quality</span>
              </li>
            </ul>

            {/* <div className="text-sm text-white/40 italic">
              * Average pricing based on competitor research
            </div> */}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
} 