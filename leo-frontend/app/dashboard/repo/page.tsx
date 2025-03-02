'use client';

import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Lock, Unlock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const mockRepos = [
  { 
    name: 'personal-website', 
    lastEdited: '4h ago',
    isPrivate: true 
  },
  { 
    name: 'open-source-project', 
    lastEdited: '2d ago',
    isPrivate: false 
  }
];

export default function RepoPage() {
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Repository to LLM.txt</h1>
            <p className="mt-2 text-muted-foreground">
              Transform repository content into LLM-ready inferencing and training data
            </p>
          </div>
          <Badge variant="outline" className="bg-primary/5 text-primary">
            Coming Soon
          </Badge>
        </div>

        <div className="space-y-4">
          {mockRepos.map((repo) => (
            <div
              key={repo.name}
              className="w-full rounded-lg border bg-card p-4 text-left"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {repo.isPrivate ? (
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Unlock className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="font-medium">{repo.name}</span>
                </div>
                <span className="text-sm text-muted-foreground">{repo.lastEdited}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-dashed p-8">
          <div className="text-center text-muted-foreground">
            <p className="text-sm">
              Soon you'll be able to select a repository and transform its content into an enriched LLM-ready format.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
} 