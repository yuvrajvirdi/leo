'use client';

import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { Shield, Mail, LogOut, User as UserIcon, Loader2 } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useUser, useSignOut } from '@/lib/supabase/hooks';

export default function AccountPage() {
  const router = useRouter();
  
  // Use the custom hooks
  const { data: user, isLoading, error } = useUser();
  const { mutate: handleSignOut, isPending: isSigningOut } = useSignOut();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !user) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">Error Loading Account</h1>
          <p className="text-muted-foreground">
            {error instanceof Error ? error.message : 'Failed to load user data'}
          </p>
          <Button onClick={() => router.push('/login')}>Go to Login</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Account Settings</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your account details and preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Profile Section */}
          <div className="rounded-lg border bg-card p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <UserIcon className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold">Profile Details</h2>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <div className="mt-1 flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{user?.email}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Account Type</label>
                    <div className="mt-1 flex items-center gap-2">
                      <Shield className="h-4 w-4 text-muted-foreground" />
                      <span className="capitalize">{user?.app_metadata?.provider || 'Email'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions Section */}
          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold">Account Actions</h2>
            <div className="mt-4">
              <Button 
                variant="destructive" 
                className="w-full sm:w-auto"
                onClick={() => handleSignOut()}
                disabled={isSigningOut}
              >
                {isSigningOut ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
} 