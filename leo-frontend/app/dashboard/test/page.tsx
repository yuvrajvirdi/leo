"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/ui/dashboard/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Copy, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useUserApiKeys } from "@/src/hooks/useApiKeys";
import { ApiKeyType } from "@/src/db/types";
import { supabase } from "@/lib/supabase";
const SYSTEM_PROMPT = `You are an LLMs.txt optimizer. Your job is to make the content more useful for LLMs to understand. Follow these rules:

1. First add a BRIEF summary at the top (2-3 sentences max):
   - What is it?
   - Key features?
   - Main limitations?

2. Then go through the content and add helpful context:
   - Clarify ambiguous terms
   - Add brief explanations where meaning isn't clear
   - Connect related concepts
   - Add examples where helpful

3. Keep the structure exactly as is:
   - Don't move anything
   - Don't remove anything
   - Don't change URLs or links
   - Just add helpful context where needed

4. Format consistently:
   - Use the same style as the original
   - Add "Note:" before clarifications
   - Keep additions brief and relevant
   - Use --- between major sections

The goal is to make the content easier for LLMs to understand and work with, while keeping everything else the same.`;

export default function TestPage() {
  const [url, setUrl] = useState("");
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState<string | undefined>(undefined);
  useEffect(() => {
    const getUserId = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUserId(data.user.id);
      }
    };
    getUserId();
  }, [supabase]);

  const { data: apiKeys, isLoading: isLoadingApiKeys } = useUserApiKeys(
    userId ?? undefined
  );

  const handleGenerate = async () => {
    if (!url) return;

    if (!apiKeys || !apiKeys[ApiKeyType.OpenAI]?.value) {
      toast.error("OpenAI API key not found. Please add it in the settings.");
      return;
    }
    const openaiApiKey = apiKeys[ApiKeyType.OpenAI].value;

    setIsLoading(true);
    try {
      // First, scrape the website content
      const scrapeResponse = await fetch("/api/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url,
        }),
      });

      if (!scrapeResponse.ok) {
        throw new Error("Failed to scrape URL");
      }

      const scrapeData = await scrapeResponse.json();
      const websiteContent = scrapeData.data;

      // Now process with OpenAI using the same prompt as LLMs.txt
      const openaiResponse = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiApiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4.1-nano",
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: websiteContent },
            ],
            temperature: 0.7,
          }),
        }
      );

      if (!openaiResponse.ok) {
        const errorData = await openaiResponse.json();
        throw new Error(
          errorData.error?.message || "Failed to process with OpenAI"
        );
      }

      const openaiData = await openaiResponse.json();
      const generatedContent = openaiData.choices[0].message.content;
      setGeneratedText(generatedContent);
    } catch (error: any) {
      console.error("Generation error:", error);
      toast.error(
        error.message || "Failed to generate analysis. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (generatedText) {
      await navigator.clipboard.writeText(generatedText);
      toast.success("Copied to clipboard");
    }
  };

  const handleRetry = () => {
    setGeneratedText(null);
    setUrl("");
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">LLMs.txt Test</h1>
          <p className="mt-2 text-muted-foreground">
            Test the LLMs.txt enhancement on any webpage
          </p>
        </div>

        <div className="space-y-8 rounded-lg border bg-card p-6">
          {/* OpenAI Logo Section */}
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <div className="relative h-10 w-10">
              <Image
                src="/openai.svg"
                alt="OpenAI"
                fill
                className="object-contain"
              />
            </div>
            <span className="text-sm font-medium">
              All requests are made with OpenAI using your secured API key
            </span>
          </div>

          <div className="flex gap-3">
            <Input
              placeholder="Enter website URL..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1"
              disabled={isLoading || isLoadingApiKeys}
            />
            <Button
              onClick={handleGenerate}
              disabled={!url || isLoading || isLoadingApiKeys}
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enhancing...
                </>
              ) : (
                "Enhance"
              )}
            </Button>
          </div>

          {generatedText && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Enhanced LLMs.txt</h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleRetry}>
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Reset
                  </Button>
                </div>
              </div>

              <Textarea
                value={generatedText}
                readOnly
                className="h-[500px] font-mono"
              />
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
