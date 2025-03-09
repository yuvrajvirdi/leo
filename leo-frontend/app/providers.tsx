'use client';

import { QueryClient, QueryClientProvider, isServer } from "@tanstack/react-query";
import { Toaster } from "sonner";

// Following this guide:
// https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr#initial-setup

// Create a client factory function
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // With SSR, we usually want to set some default staleTime
        // above 0 to avoid refetching immediately on the client
        staleTime: 60 * 1000,
        // Don't retry on the server
        retry: isServer ? false : 3,
      },
    },
  });
}

// Store the client for the browser
let browserQueryClient: QueryClient | undefined = undefined;

// Get the appropriate client based on environment
function getQueryClient() {
  if (isServer) {
    // Server: always make a new query client
    return makeQueryClient();
  } else {
    // Browser: make a new query client if we don't already have one
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  // Use the function to get the query client instead of useState
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster />
    </QueryClientProvider>
  );
} 