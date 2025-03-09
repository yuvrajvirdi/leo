'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Link as LinkIcon, Github, Zap, TestTube2, LogOut, Computer,
  Brain, HandMetal, ChartArea, Key, Settings, User, Cpu
 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';
import { Badge } from '@/components/ui/badge';

// Organize sidebar items into categories
const sidebarCategories = [
  {
    name: 'General',
    items: [
      { name: 'Home', icon: Home, href: '/dashboard' },
    ]
  },

  {
    name: 'LLM Tools',
    items: [
      { name: 'LLMs.txt Creator', icon: Brain, href: '/dashboard/llms' },
      { name: 'Multi-model Testing', icon: TestTube2, href: '/dashboard/testing' },
    ]
  },
  {
    name: 'SEO Tools',
    items: [
      { name: 'Robots.txt Creator', icon: HandMetal, href: '/dashboard/robots' },
      { name: 'Blog Generator', icon: LinkIcon, href: '/dashboard/blogs' },
      { name: 'Website Insights', icon: ChartArea, href: '/dashboard/seo' },
      { name: 'Keywords Research', icon: Key, href: '/dashboard/keywords' },
      { name: 'Backlink Campaign', icon: LinkIcon, href: '/dashboard/backlinks' },
    ]
  },
  {
    name: 'Settings',
    items: [
      { name: 'LLM Providers', icon: Cpu, href: '/dashboard/providers' },
      { name: 'Account Settings', icon: User, href: '/dashboard/account' },
    ]
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="flex h-screen w-72 flex-col border-r border-border/40 bg-gradient-to-b from-background to-muted/20">
      <div className="flex h-16 items-center px-6">
        <h2 className="text-xl font-bold">
          LLM SEO
        </h2>
      </div>
      <nav className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-6">
          {sidebarCategories.map((category) => (
            <div key={category.name} className="space-y-2">
              <div className="px-4 py-1">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {category.name}
                </h3>
              </div>
              <div className="space-y-1">
                {category.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'group flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'bg-gradient-to-r from-primary/20 to-primary/10 text-primary shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)] hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)]'
                          : 'text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground/90',
                        'hover:scale-[1.02]'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon 
                          className={cn(
                            "h-4 w-4 transition-transform duration-200",
                            "group-hover:scale-110",
                            isActive && "text-primary"
                          )} 
                        />
                        {item.name}
                      </div>
                      
                    </Link>
                  );
                })}
              </div>
              
              {/* Add logout button to Settings section */}
              {category.name === 'Settings' && (
                <div className="space-y-1 pt-2">
                  <button
                    onClick={handleLogout}
                    className={cn(
                      'group flex w-full items-center rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200',
                      'text-muted-foreground hover:bg-destructive/10 hover:text-destructive hover:scale-[1.02]'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <LogOut 
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          "group-hover:scale-110"
                        )} 
                      />
                      Logout
                    </div>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
} 