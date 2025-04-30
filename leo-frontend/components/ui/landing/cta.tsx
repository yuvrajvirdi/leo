'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export function CTA() {
  return (
    <section className="relative w-full py-24 overflow-hidden bg-black">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="relative z-10 container mx-auto px-4"
      >
        <motion.div
          variants={fadeInUp}
          className="relative max-w-[900px] mx-auto"
        >
          <div className="relative overflow-hidden rounded-[32px] bg-black/40 backdrop-blur-sm border border-white/[0.08]">
            {/* Card spotlight effect */}
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.1),rgba(255,255,255,0))]" />
            </div>

            {/* Card gradient */}
            <div className="absolute inset-0 opacity-5 bg-gradient-to-br from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC]" />
            
            <div className="relative z-10 flex flex-col items-center text-center p-12 md:p-16">
              <h2 className="text-4xl md:text-5xl font-medium text-white mb-6">
                Make your website <br />
                AI-readable today
              </h2>
              <p className="text-xl text-white/60 mb-8 max-w-[600px]">
                Join the AI revolution with a one-time payment of $10. 
                No subscriptions, no hidden fees.
              </p>
              <Button 
                className="h-12 px-8 bg-gradient-to-br from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] text-white hover:opacity-90 text-lg group"
              >
                Get Started
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
} 