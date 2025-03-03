'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/ui/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Check, Eye, EyeOff, Info, Shield, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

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

export default function ProvidersPage() {
  const [loading, setLoading] = useState(true);
  const [apiKeys, setApiKeys] = useState<{[key: string]: string}>({});
  const [visibleKeys, setVisibleKeys] = useState<{[key: string]: boolean}>({});
  const [savedProviders, setSavedProviders] = useState<{[key: string]: boolean}>({});

  // Load saved keys on mount
  useEffect(() => {
    const loadSavedKeys = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('No user found');

        const { data: keys, error } = await supabase
          .from('user_api_keys')
          .select('*')
          .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
          throw error;
        }

        // Mark providers as saved if they exist
        if (keys) {
          const savedState = Object.keys(keys).reduce((acc, key) => {
            if (key.endsWith('_key') && keys[key]) {
              const providerId = key.replace('_key', '');
              acc[providerId] = true;
            }
            return acc;
          }, {} as {[key: string]: boolean});
          
          setSavedProviders(savedState);
        }
      } catch (error) {
        console.error('Error loading API keys:', error);
        toast.error('Failed to load saved API keys');
      } finally {
        setLoading(false);
      }
    };

    loadSavedKeys();
  }, []);

  // Handle input change for API keys
  const handleApiKeyChange = (providerId: string, value: string) => {
    setApiKeys(prev => ({
      ...prev,
      [providerId]: value
    }));
    
    // If a provider was previously saved but the key is changed, mark it as unsaved
    if (savedProviders[providerId]) {
      setSavedProviders(prev => ({
        ...prev,
        [providerId]: false
      }));
    }
  };

  // Toggle visibility of API key
  const toggleKeyVisibility = (providerId: string) => {
    setVisibleKeys(prev => ({
      ...prev,
      [providerId]: !prev[providerId]
    }));
  };

  // Update saveApiKey function
  const saveApiKey = async (providerId: string) => {
    if (!apiKeys[providerId]?.trim()) {
      toast.error('Please enter a valid API key');
      return;
    }

    try {
      setLoading(true);
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error('No user found');

      // Create the update object with the specific key and user_id
      const updateData = {
        user_id: user.id,
        [`${providerId}_key`]: apiKeys[providerId]
      };

      const { error } = await supabase
        .from('user_api_keys')
        .upsert(updateData)
        .select();

      if (error) throw error;

      // Update UI state
      setSavedProviders(prev => ({
        ...prev,
        [providerId]: true
      }));

      // Clear the key from client-side state for security
      setApiKeys(prev => ({
        ...prev,
        [providerId]: ''
      }));

      toast.success(`${llmProviders.find(p => p.id === providerId)?.name} API key saved successfully`);
    } catch (error) {
      console.error('Error saving API key:', error);
      toast.error('Failed to save API key. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Update the return JSX to handle loading state
  if (loading) {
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
                {savedProviders[provider.id] && (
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
                      placeholder={provider.placeholder}
                      value={apiKeys[provider.id] || ''}
                      onChange={(e) => handleApiKeyChange(provider.id, e.target.value)}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => toggleKeyVisibility(provider.id)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {visibleKeys[provider.id] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <Button 
                    onClick={() => saveApiKey(provider.id)}
                    disabled={!apiKeys[provider.id] || savedProviders[provider.id]}
                  >
                    Save
                  </Button>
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
