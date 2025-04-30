"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/ui/dashboard/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Copy, RotateCcw, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { llmProviders } from "@/lib/consts";
// import { useLambdaInvocation } from "@/src/hooks/useLambda";
import { useUserApiKeys } from "@/src/hooks/useApiKeys";
import { ApiKeyType, JobType, ScrapeJobRequest } from "@/src/db/types";
import { useLambdaInvocation } from "@/src/hooks/useLambda";
import { useJobStatus } from "@/src/hooks/useJobs";

export default function URLPage() {
  const [selectedLLM, setSelectedLLM] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);

  const router = useRouter();

  // Get the user ID for the hook
  const [userId, setUserId] = useState<string | undefined>(undefined);

  // Fetch user ID on component mount
  useEffect(() => {
    const getUserId = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUserId(data.user.id);
      }
    };
    getUserId();
  }, []);

  // TODO if no user id, show login modal

  const { data: savedApiKeys, isLoading: isLoadingApiKeys } =
    useUserApiKeys(userId);

  // Only query job status if we have a jobId
  const { data: jobStatus, isLoading: isLoadingJobStatus } = useJobStatus(
    jobId,
    {
      enabled: !!jobId, // Only run query when jobId exists
      refetchInterval: jobId ? 5000 : false, // Poll every 5 seconds when active
    }
  );

  const { mutate: generateLLMText, isPending: isGenerating } =
    useLambdaInvocation<ScrapeJobRequest>();

  // TODO: Handle generate
  // 1. Scrape the URL. Generate llm txt lambda function
  // 2. Generate the text
  // 3. Save the text
  // 4. Return the text
  const handleGenerate = async () => {
    if (!url || !userId) return;

    // Create a job ID upfront so we can track it
    const newJobId = crypto.randomUUID();

    generateLLMText(
      {
        functionName: "generate-llm-txt",
        payload: {
          job_id: newJobId,
          user_id: userId,
          job_type: JobType.Scrape,
          url,
        },
      },
      {
        onSuccess: () => {
          toast.loading("Job started successfully", {
            description: "We'll process your URL in the background",
          });
        },
        onError: (error) => {
          console.error("Lambda invocation failed:", error);
          toast.error("Failed scraping", {
            description: error.message || "Please try again later",
          });
        },
      }
    );

    // Set the job ID after successful invocation
    // This will enable the query and start polling
    setJobId(newJobId);
    // Check if the job is complete and update UI accordingly
    if (jobStatus?.[0]?.status === "completed") {
      // Reset job ID to stop polling
      setJobId(null);
    } else if (jobStatus?.[0]?.status === "failed") {
      toast.error("Processing failed", {
        description: jobStatus[0].error || "Please try again",
      });
      // Reset job ID to stop polling
      setJobId(null);
    }

    // TODO: now start the optimize job
  };

  const selectedLLMData = llmProviders.find(
    (llm) => llm.llmProviderType.toString() === selectedLLM
  );

  const handleCopy = async () => {
    if (generatedText) {
      await navigator.clipboard.writeText(generatedText);
      toast.success("Copied to clipboard");
    }
  };

  const handleRetry = () => {
    setGeneratedText(null);
    setUrl("");
    setSelectedLLM(null);
    setSelectedModel(null);
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold">URL to LLM.txt</h1>
          <p className="mt-2 text-muted-foreground">
            Transform web content into LLM-ready inferencing and training data
          </p>
        </div>

        <div className="space-y-8 rounded-lg border bg-card p-6">
          {isLoadingApiKeys ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                {llmProviders.map((llm) => {
                  const isLocked =
                    !savedApiKeys?.[
                      llm.llmProviderType.toString() as ApiKeyType
                    ];

                  const button = (
                    <button
                      key={llm.llmProviderType.toString()}
                      onClick={() => {
                        if (!isLocked) {
                          setSelectedLLM(llm.llmProviderType.toString());
                          setSelectedModel(null);
                        } else {
                          toast.error(
                            <div>
                              Please set up your {llm.name} API key in the{" "}
                              <a
                                href="/dashboard/providers"
                                className="font-medium underline hover:text-primary"
                              >
                                providers page
                              </a>
                            </div>
                          );
                        }
                      }}
                      className={cn(
                        "group relative flex flex-col items-center gap-3 rounded-lg border p-4 transition-all hover:border-primary/50",
                        selectedLLM === llm.llmProviderType.toString() &&
                          "border-primary bg-accent",
                        isLocked && "cursor-not-allowed"
                      )}
                    >
                      <div className="relative h-10 w-10">
                        <Image
                          src={llm.icon}
                          alt={llm.name}
                          fill
                          className={cn(
                            "object-contain",
                            isLocked && "grayscale opacity-50"
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-sm font-medium",
                          isLocked && "text-muted-foreground"
                        )}
                      >
                        {llm.name}
                      </span>

                      {isLocked && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-background/40">
                          <Lock className="h-4 w-4 text-muted-foreground" />
                          <span className="mt-1 text-xs font-medium text-muted-foreground">
                            Set up API key
                          </span>
                        </div>
                      )}
                    </button>
                  );

                  return isLocked ? (
                    <TooltipProvider key={llm.llmProviderType.toString()}>
                      <Tooltip>
                        <TooltipTrigger asChild>{button}</TooltipTrigger>
                        <TooltipContent>
                          <p>
                            Set up your {llm.name} API key in Providers to use
                            this model
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ) : (
                    button
                  );
                })}
              </div>

              {selectedLLM && (
                <Select
                  value={selectedModel || ""}
                  onValueChange={setSelectedModel}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select model version" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedLLMData?.models?.map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <div className="flex gap-3">
                <Input
                  placeholder="Enter website URL..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="flex-1"
                  disabled={isLoading}
                />
                <Button
                  onClick={handleGenerate}
                  disabled={!selectedLLM || !selectedModel || !url || isLoading}
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate"
                  )}
                </Button>
              </div>

              {generatedText && (
                <>
                  <div className="rounded-lg border bg-muted p-4">
                    <pre className="whitespace-pre-wrap break-words text-sm">
                      {generatedText}
                    </pre>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={handleCopy}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={handleRetry}
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Try Again
                    </Button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
