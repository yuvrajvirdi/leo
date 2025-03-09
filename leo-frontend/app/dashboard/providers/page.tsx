"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/ui/dashboard/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { Check, Eye, EyeOff, Info, Shield, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ApiKeyType } from "@/src/db/types";
import { useUser } from "@/lib/supabase/hooks";
import { useStoreApiKey, useUserApiKeys } from "@/src/hooks/useApiKeys";
import { llmProviders } from "@/lib/consts";

export default function ProvidersPage() {
  const [apiKeys, setApiKeys] = useState<Partial<Record<ApiKeyType, string>>>(
    {}
  );
  const [visibleKeys, setVisibleKeys] = useState<
    Partial<Record<ApiKeyType, boolean>>
  >({});
  const [savingProvider, setSavingProvider] = useState<ApiKeyType | null>(null);
  const { data: user, isLoading: isUserLoading } = useUser();

  const { data: savedProviders, isLoading: isKeysLoading } = useUserApiKeys(
    user?.id
  );

  const { mutate: storeApiKey, isPending: isStoring } = useStoreApiKey();
  // TODO: Add a

  // Initialize apiKeys with saved values when they become available
  useEffect(() => {
    if (savedProviders) {
      // Copy saved keys to apiKeys state for editing
      const savedKeys: Partial<Record<ApiKeyType, string>> = {};
      Object.entries(savedProviders).forEach(([key, value]) => {
        savedKeys[key as ApiKeyType] = value;
      });
      setApiKeys((prev) => ({ ...prev, ...savedKeys }));
    }
  }, [savedProviders]);

  const handleSaveApiKey = (apiKey: string, providerType: ApiKeyType) => {
    if (!user?.id) {
      toast.error("You must be logged in to save API keys");
      return;
    }

    if (!apiKey?.trim()) {
      toast.error("Please enter a valid API key");
      return;
    }

    // Set which provider is being saved
    setSavingProvider(providerType);

    storeApiKey(
      {
        userId: user.id,
        keyType: providerType,
        encryptedKey: apiKey,
        name: "optional text name",
      },
      {
        onSuccess: () => {
          toast.success(
            `${
              llmProviders.find((p) => p.llmProviderType === providerType)?.name
            } API key saved successfully`
          );

          // Reset saving state
          setSavingProvider(null);
        },
        onError: (error) => {
          console.error("Error saving API key:", error);
          toast.error("Failed to save API key. Please try again.");

          // Reset saving state
          setSavingProvider(null);
        },
      }
    );
  };

  const handleApiKeyChange = (providerType: ApiKeyType, value: string) => {
    setApiKeys((prev) => ({
      ...prev,
      [providerType]: value,
    }));
  };

  const toggleKeyVisibility = (providerType: ApiKeyType) => {
    setVisibleKeys((prev) => ({
      ...prev,
      [providerType]: !prev[providerType],
    }));
  };

  // Update loading state check
  const isLoading = isUserLoading || isKeysLoading;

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
              API keys are only used to make requests to the respective
              providers on your behalf. We follow industry best practices for
              securing your credentials.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {llmProviders.map((provider) => (
            <div
              key={provider.llmProviderType}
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
                    <p className="text-sm text-muted-foreground">
                      {provider.description}
                    </p>
                  </div>
                </div>
                {savedProviders?.[provider.llmProviderType] && (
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
                      type={
                        visibleKeys[provider.llmProviderType]
                          ? "text"
                          : "password"
                      }
                      placeholder={provider.name}
                      onChange={(e) =>
                        handleApiKeyChange(
                          provider.llmProviderType,
                          e.target.value
                        )
                      }
                      value={apiKeys[provider.llmProviderType] || ""}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        toggleKeyVisibility(provider.llmProviderType)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {visibleKeys[provider.llmProviderType] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <Button
                    onClick={() =>
                      handleSaveApiKey(
                        apiKeys[provider.llmProviderType] || "",
                        provider.llmProviderType
                      )
                    }
                    disabled={
                      !apiKeys[provider.llmProviderType] ||
                      (savingProvider === provider.llmProviderType && isStoring)
                    }
                  >
                    {/* Only disable save button for the provider that is being saved */}
                    {savingProvider === provider.llmProviderType ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save"
                    )}
                  </Button>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Info className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <a
                    href={`https://${
                      provider.llmProviderType === ApiKeyType.Anthropic
                        ? "console.anthropic.com"
                        : provider.llmProviderType === ApiKeyType.OpenAI
                        ? "platform.openai.com"
                        : provider.llmProviderType === ApiKeyType.Gemini
                        ? "ai.google.dev"
                        : provider.llmProviderType === ApiKeyType.Llama
                        ? "ai.meta.com"
                        : "deepseek.ai"
                    }/api-keys`}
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
            Need help with API keys? Contact our support team at{" "}
            <a
              href="mailto:support@llmseo.com"
              className="text-primary hover:underline"
            >
              support@llmseo.com
            </a>
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
