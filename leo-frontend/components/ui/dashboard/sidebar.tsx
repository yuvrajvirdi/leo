'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Link as LinkIcon, Github, Zap, TestTube2, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const sidebarItems = [
  { name: 'Home', icon: Home, href: '/dashboard' },
  { name: 'URL', icon: LinkIcon, href: '/dashboard/url' },
  { name: 'Repo', icon: Github, href: '/dashboard/repo' },
  { name: 'Optimize', icon: Zap, href: '/dashboard/optimize' },
  { name: 'Agentic Testing', icon: TestTube2, href: '/dashboard/testing' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-72 flex-col border-r border-border/40 bg-gradient-to-b from-background to-muted/20">
      <div className="flex h-16 items-center px-6">
        <h2 className="text-xl font-bold">
          LLM SEO
        </h2>
      </div>
      <nav className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-2">
          {sidebarItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'group flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-primary/20 to-primary/10 text-primary shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)] hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)]'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground/90',
                  'hover:scale-[1.02]'
                )}
              >
                <item.icon 
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    "group-hover:scale-110",
                    isActive && "text-primary"
                  )} 
                />
                {item.name}
              </Link>
            );
          })}
        </div>
        <Button 
          variant="ghost" 
          className="mt-auto w-full justify-start text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </nav>
    </div>
  );
} 