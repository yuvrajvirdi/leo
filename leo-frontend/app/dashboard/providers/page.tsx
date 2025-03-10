'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Check, Eye, EyeOff, Info, Shield, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Reuse the LLM options structure from other pages
const llmProviders = [
  { 
    id: 'openai', 
    name: 'OpenAI', 
    icon: '/openai.svg',
    placeholder: 'sk-...',
    description: 'Used for GPT-4, GPT-3.5 Turbo models'
  },
  { 
    id: 'anthropic', 
    name: 'Anthropic', 
    icon: '/claude.svg',
    placeholder: 'sk-ant-...',
    description: 'Used for Claude 3 Opus, Sonnet models'
  },
  { 
    id: 'google', 
    name: 'Google AI', 
    icon: '/gemini.svg',
    placeholder: 'AIza...',
    description: 'Used for Gemini Pro, Gemini Ultra models'
  },
  { 
    id: 'meta', 
    name: 'Meta AI', 
    icon: '/meta.svg',
    placeholder: 'meta_llama_...',
    description: 'Used for Llama 2 and Llama 3 models'
  },
  { 
    id: 'deepseek', 
    name: 'DeepSeek', 
    icon: '/deepseek.svg',
    placeholder: 'sk-...',
    description: 'Used for DeepSeek Coder and other models'
  },
];

// Move API functions outside the component
async function getUserApiKeys() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('No user found');

  const { data: keys, error } = await supabase
    .from('user_api_keys')
    .select('*')
    .single();

  if (error && error.code !== 'PGRST116') {
    throw error;
  }

  // Transform the data into the format we need
  const savedState = keys ? Object.keys(keys).reduce((acc, key) => {
    if (key.endsWith('_key') && keys[key]) {
      const providerId = key.replace('_key', '');
      acc[providerId] = true;
    }
    return acc;
  }, {} as {[key: string]: boolean}) : {};

  return savedState;
}

async function saveApiKeyToDb(providerId: string, apiKey: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('No user found');

  const updateData = {
    user_id: user.id,
    [`${providerId}_key`]: apiKey
  };

  const { data, error } = await supabase
    .from('user_api_keys')
    .upsert(updateData, { onConflict: 'user_id' })
    .select();

  if (error) throw error;
  return data;
}

export default function ProvidersPage() {
  const queryClient = useQueryClient();
  const [apiKeys, setApiKeys] = useState<{[key: string]: string}>({});
  const [visibleKeys, setVisibleKeys] = useState<{[key: string]: boolean}>({});
  const [editMode, setEditMode] = useState<{[key: string]: boolean}>({});

  // Replace useEffect with useQuery
  const { data: savedProviders, isLoading } = useQuery({
    queryKey: ['apiKeys'],
    queryFn: getUserApiKeys,
    retry: 1,
    staleTime: 30000, // Consider data fresh for 30 seconds
  });

  // Replace saveApiKey with useMutation
  const { mutate: saveApiKey, isPending: isSaving } = useMutation({
    mutationFn: async (providerId: string) => {
      if (!apiKeys[providerId]?.trim()) {
        throw new Error('Please enter a valid API key');
      }
      return saveApiKeyToDb(providerId, apiKeys[providerId]);
    },
    onSuccess: (_, providerId) => {
      // Update the cache
      queryClient.setQueryData(['apiKeys'], (old: any) => ({
        ...old,
        [providerId]: true
      }));

      // Clear the key from client-side state
      setApiKeys(prev => ({
        ...prev,
        [providerId]: ''
      }));

      toast.success(`${llmProviders.find(p => p.id === providerId)?.name} API key saved successfully`);
    },
    onError: (error) => {
      console.error('Error saving API key:', error);
      toast.error('Failed to save API key. Please try again.');
    }
  });

  // Add a new mutation for updating API keys
  const { mutate: updateApiKey, isPending: isUpdating } = useMutation({
    mutationFn: async (providerId: string) => {
      if (!apiKeys[providerId]?.trim()) {
        throw new Error('Please enter a valid API key');
      }
      const result = await saveApiKeyToDb(providerId, apiKeys[providerId]);
      if (!result) throw new Error('Failed to update API key');
      return result;
    },
    onSuccess: (_, providerId) => {
      // Update the cache
      queryClient.setQueryData(['apiKeys'], (old: any) => ({
        ...old,
        [providerId]: true
      }));

      // Clear the key from client-side state
      setApiKeys(prev => ({
        ...prev,
        [providerId]: ''
      }));

      // Exit edit mode
      setEditMode(prev => ({
        ...prev,
        [providerId]: false
      }));

      // Reset visibility
      setVisibleKeys(prev => ({
        ...prev,
        [providerId]: false
      }));

      toast.success(`${llmProviders.find(p => p.id === providerId)?.name} API key updated successfully`);
    },
    onError: (error: Error) => {
      console.error('Error updating API key:', error.message);
      toast.error('Failed to update API key. Please try again.');
    }
  });

  // Other handlers remain the same
  const handleApiKeyChange = (providerId: string, value: string) => {
    setApiKeys(prev => ({
      ...prev,
      [providerId]: value
    }));
  };

  const toggleKeyVisibility = (providerId: string) => {
    setVisibleKeys(prev => ({
      ...prev,
      [providerId]: !prev[providerId]
    }));
  };

  // Update loading state check
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-[200px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">LLM Providers</h1>
          <p className="mt-2 text-muted-foreground">
            Configure your API keys for different LLM providers
          </p>
        </div>

        {/* Security notice at the top */}
        <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4 text-sm">
          <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
          <div>
            <p className="font-medium">Your API keys are stored securely</p>
            <p className="mt-1 text-muted-foreground">
              API keys are only used to make requests to the respective providers on your behalf. 
              We follow industry best practices for securing your credentials.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {llmProviders.map((provider) => (
            <div 
              key={provider.id}
              className="rounded-lg border bg-card p-6 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 overflow-hidden rounded-md">
                    <Image
                      src={provider.icon}
                      alt={provider.name}
                      fill
                      className="object-contain p-1"
                    />
                  </div>
                  <div>
                    <h3 className="font-medium">{provider.name}</h3>
                    <p className="text-sm text-muted-foreground">{provider.description}</p>
                  </div>
                </div>
                {savedProviders?.[provider.id] && (
                  <div className="flex items-center text-sm font-medium text-green-500">
                    <Check className="mr-1 h-4 w-4" />
                    Saved
                  </div>
                )}
              </div>
              
              <div className="mt-4 space-y-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={visibleKeys[provider.id] ? "text" : "password"}
                      placeholder={
                        savedProviders?.[provider.id] && !editMode[provider.id]
                          ? "••••••••••••••••"
                          : provider.placeholder
                      }
                      value={apiKeys[provider.id] || ''}
                      onChange={(e) => handleApiKeyChange(provider.id, e.target.value)}
                      className="pr-10"
                      disabled={savedProviders?.[provider.id] && !editMode[provider.id]}
                    />
                    {/* Show visibility toggle when key is not saved OR in edit mode */}
                    {(!savedProviders?.[provider.id] || editMode[provider.id]) && (
                      <button
                        type="button"
                        onClick={() => toggleKeyVisibility(provider.id)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {visibleKeys[provider.id] ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                  {savedProviders?.[provider.id] ? (
                    <Button 
                      variant={editMode[provider.id] ? "default" : "secondary"}
                      onClick={() => {
                        if (editMode[provider.id]) {
                          // If we're in edit mode and have a new key, update it
                          if (apiKeys[provider.id]) {
                            updateApiKey(provider.id);
                          } else {
                            // Just exit edit mode if no new key was entered
                            setEditMode(prev => ({
                              ...prev,
                              [provider.id]: false
                            }));
                            setVisibleKeys(prev => ({
                              ...prev,
                              [provider.id]: false
                            }));
                          }
                        } else {
                          // Enter edit mode
                          setEditMode(prev => ({
                            ...prev,
                            [provider.id]: true
                          }));
                        }
                      }}
                      disabled={isUpdating}
                    >
                      {isUpdating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Updating...
                        </>
                      ) : editMode[provider.id] ? (
                        apiKeys[provider.id] ? 'Update' : 'Cancel'
                      ) : (
                        'Edit'
                      )}
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => saveApiKey(provider.id)}
                      disabled={!apiKeys[provider.id] || isSaving}
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        'Save'
                      )}
                    </Button>
                  )}
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  <Info className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <a 
                    href={`https://${provider.id === 'anthropic' ? 'console.anthropic.com' : 
                           provider.id === 'openai' ? 'platform.openai.com' : 
                           provider.id === 'google' ? 'ai.google.dev' : 
                           provider.id === 'meta' ? 'ai.meta.com' : 
                           'deepseek.ai'}/api-keys`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Get your {provider.name} API key
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="rounded-lg border border-dashed p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Need help with API keys? Contact our support team at <a href="mailto:support@llmseo.com" className="text-primary hover:underline">support@llmseo.com</a>
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
