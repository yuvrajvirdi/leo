'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { scrollY } = useScroll();
  const [hasScrolled, setHasScrolled] = useState(false);

  // Background opacity transform
  const backgroundColor = useTransform(
    scrollY,
    [0, 50],
    ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.4)']
  );

  const backdropBlur = useTransform(
    scrollY,
    [0, 50],
    ['blur(0px)', 'blur(12px)']
  );

  // Update scroll state
  useEffect(() => {
    const updateScroll = () => {
      setHasScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', updateScroll);
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      <motion.nav
        className={cn(
          "flex items-center w-full px-6 h-[72px]",
          hasScrolled && "border-b border-white/5"
        )}
        style={{
          backgroundColor,
          backdropFilter: backdropBlur,
        }}
      >
        <div className="flex items-center justify-between w-full max-w-[1200px] mx-auto">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] flex items-center justify-center">
              
            </div>
            <span className="text-white font-medium">Leo</span>
          </Link>

          {/* Right side: Navigation + Button */}
          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-6">
              <Link href="/features" className="text-sm text-white/60 hover:text-white transition-colors">
                Features
              </Link>
              <Link href="/blog" className="text-sm text-white/60 hover:text-white transition-colors">
                Blog
              </Link>
              <Link href="/changelog" className="text-sm text-white/60 hover:text-white transition-colors">
                Changelog
              </Link>
              <Link href="/pricing" className="text-sm text-white/60 hover:text-white transition-colors">
                Pricing
              </Link>
            </div>

            <Button 
              className="bg-gradient-to-br from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] text-white hover:opacity-90 transition-opacity px-5 py-2"
              onClick={() => window.location.href = '/login'}
            >
              Join waitlist
            </Button>
          </div>
        </div>
      </motion.nav>
    </div>
  );
}
