"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/ui/dashboard/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import {
  Eye,
  EyeOff,
  Info,
  Shield,
  Loader2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ApiKeyType } from "@/src/db/types";
import { useUser } from "@/lib/supabase/hooks";
import {
  useDeleteApiKey,
  useStoreApiKey,
  useUserApiKeys,
} from "@/src/hooks/useApiKeys";
import { llmProviders } from "@/lib/consts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ProvidersPage() {
  const [apiKey, setApiKey] = useState<string>("");
  const [isKeyVisible, setIsKeyVisible] = useState(false);
  const { data: user, isLoading: isUserLoading } = useUser();
  const { data: savedProviders, isLoading: isKeysLoading } = useUserApiKeys(user?.id);
  const { mutate: storeApiKey, isPending: isStoring } = useStoreApiKey();
  const { mutate: deleteApiKey, isPending: isDeleting } = useDeleteApiKey();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Initialize apiKey with saved value when available
  useEffect(() => {
    if (savedProviders?.[ApiKeyType.OpenAI]) {
      setApiKey(savedProviders[ApiKeyType.OpenAI].value);
    }
  }, [savedProviders]);

  const handleSaveApiKey = () => {
    if (!user?.id) {
      toast.error("You must be logged in to save API keys");
      return;
    }

    if (!apiKey?.trim()) {
      toast.error("Please enter a valid API key");
      return;
    }

    storeApiKey(
      {
        userId: user.id,
        keyType: ApiKeyType.OpenAI,
        encryptedKey: apiKey,
        name: "OpenAI API Key",
      },
      {
        onSuccess: () => {
          toast.success("OpenAI API key saved successfully");
        },
        onError: (error) => {
          console.error("Error saving API key:", error);
          toast.error("Failed to save API key. Please try again.");
        },
      }
    );
  };

  const handleDeleteApiKey = () => {
    setDeleteModalOpen(true);
  };

  const confirmDeleteApiKey = () => {
    if (!user?.id || !savedProviders?.[ApiKeyType.OpenAI]) return;

    const keyData = savedProviders[ApiKeyType.OpenAI];
    if (!keyData) return;

    deleteApiKey(
      {
        keyId: keyData.id,
        userId: user.id,
        keyType: ApiKeyType.OpenAI,
      },
      {
        onSuccess: () => {
          toast.success("OpenAI API key deleted successfully");
          setApiKey("");
          setDeleteModalOpen(false);
        },
        onError: (error) => {
          console.error("Error deleting API key:", error);
          toast.error("Failed to delete API key. Please try again.");
          setDeleteModalOpen(false);
        },
      }
    );
  };

  if (isUserLoading || isKeysLoading) {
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
          <h1 className="text-3xl font-bold">OpenAI API Key</h1>
          <p className="mt-2 text-muted-foreground">
            Configure your OpenAI API key to use GPT-4 and GPT-3.5 models
          </p>
        </div>

        {/* Security notice */}
        <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4 text-sm">
          <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
          <div>
            <p className="font-medium">Your API key is stored securely</p>
            <p className="mt-1 text-muted-foreground">
              Your API key is encrypted and only used to make requests to OpenAI on your behalf.
              We follow industry best practices for securing your credentials.
            </p>
          </div>
        </div>

        {/* API Key Input Section */}
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-md">
                <Image
                  src="/openai.svg"
                  alt="OpenAI"
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div>
                <h3 className="font-medium">OpenAI</h3>
                <p className="text-sm text-muted-foreground">
                  Required for GPT-4 and GPT-3.5 Turbo
                </p>
              </div>
            </div>
            {savedProviders?.[ApiKeyType.OpenAI] && (
              <div className="flex items-center text-sm font-medium text-green-500">
                <Shield className="mr-1 h-4 w-4" />
                Saved
              </div>
            )}
          </div>

          <div className="mt-4 space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  type={isKeyVisible ? "text" : "password"}
                  placeholder="sk-..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="pr-20"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">
                  {savedProviders?.[ApiKeyType.OpenAI] && (
                    <button
                      type="button"
                      onClick={handleDeleteApiKey}
                      className="text-muted-foreground hover:text-foreground"
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsKeyVisible(!isKeyVisible)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {isKeyVisible ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                onClick={handleSaveApiKey}
                disabled={!apiKey || isStoring}
              >
                {isStoring ? (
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
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Get your OpenAI API key
              </a>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-dashed p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Need help with API keys? Contact our support team at{" "}
            <a
              href="mailto:support@aireadable.com"
              className="text-primary hover:underline"
            >
              support@aireadable.com
            </a>
          </p>
        </div>
      </div>

      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete API Key</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete your OpenAI API Key?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteApiKey}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
