# Using Drizzle ORM with React Query

This directory contains React Query hooks that work with Drizzle ORM for database operations.

## Setup

1. Install required dependencies:

```bash
npm install @tanstack/react-query
# Optional: Install devtools for development
npm install -D @tanstack/react-query-devtools
```

2. Set up the React Query provider in your app:

```tsx
// src/providers/QueryProvider.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

export default function QueryProvider({ children }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

3. Wrap your app with the provider:

```tsx
// src/app/layout.tsx
import QueryProvider from '@/providers/QueryProvider';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
```

## Available Hooks

### Job Hooks

- `useUserJobs(userId)`: Fetch all jobs for a user
- `useJob(jobId)`: Fetch a specific job by ID
- `useUserCrawlJobs(userId)`: Fetch crawl jobs for a user
- `useJobCountsByType(userId)`: Get job counts by type
- `useLatestJobsByType(userId)`: Get the latest job of each type
- `useCreateJob()`: Create a new job
- `useUpdateJobType()`: Update a job's type
- `useDeleteJob()`: Delete a job
- `useCreateJobWithApiKey()`: Create a job with an API key in a transaction

### API Key Hooks

- `useStoreApiKey()`: Store a new API key
- `useUpdateApiKey()`: Update an existing API key
- `useDeleteApiKey()`: Delete an API key
- `useApiKeysByType(userId, keyType)`: Fetch API keys for a specific provider

## S3 Hooks
- `useGetObjectAsString`: get object from r2 

### Environment Configuration

Before using the S3 hooks, make sure to set the following environment variables in your `.env` file:

```bash
# Required S3 configuration
S3_ENDPOINT_URL=https://your-s3-endpoint.com  # Always use the actual endpoint URL
S3_ACCESS_KEY=your_access_key
S3_SECRET_KEY=your_secret_key
```

> **Important**: The S3 client will always use the S3_ENDPOINT_URL from environment variables. This value is required and the application will not start without it.

### useGetObjectAsString

A React Query hook for fetching contents of an S3 object as a string.

```tsx
import { useGetObjectAsString } from '@/src/hooks/useS3';

function MyComponent() {
  const { 
    data, 
    isLoading, 
    isError, 
    error 
  } = useGetObjectAsString('my-bucket', 'path/to/file.txt');

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error: {error.message}</div>;
  
  return <div>Content: {data}</div>;
}
```

### Query Hooks

```tsx
import { useUserJobs } from '@/hooks/useJobs';

function JobsList({ userId }) {
  const { 
    data: jobs, 
    isLoading, 
    error 
  } = useUserJobs(userId);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <ul>
      {jobs.map(job => (
        <li key={job.id}>{job.jobId} - {job.jobType}</li>
      ))}
    </ul>
  );
}
```

### Mutation Hooks

```tsx
import { useCreateJob } from '@/hooks/useJobs';

function CreateJobForm({ userId }) {
  const [jobId, setJobId] = useState('');
  const [jobType, setJobType] = useState('crawl');
  
  const createJob = useCreateJob();
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    createJob.mutate({
      userId,
      jobId,
      jobType
    }, {
      onSuccess: () => {
        setJobId('');
        alert('Job created successfully!');
      }
    });
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        value={jobId}
        onChange={(e) => setJobId(e.target.value)}
        placeholder="Job ID"
      />
      <select 
        value={jobType}
        onChange={(e) => setJobType(e.target.value)}
      >
        <option value="crawl">Crawl</option>
        <option value="llm_optimize">LLM Optimize</option>
      </select>
      <button 
        type="submit"
        disabled={createJob.isPending}
      >
        {createJob.isPending ? 'Creating...' : 'Create Job'}
      </button>
    </form>
  );
}
```

## Best Practices

1. **Query Keys**: Use consistent query keys for proper cache management
   - Format: `[entity, subEntity?, id?]`
   - Example: `['jobs', 'user', userId]`

2. **Cache Invalidation**: Invalidate related queries after mutations
   - Example: After creating a job, invalidate the user's jobs list

3. **Error Handling**: Always handle loading and error states

4. **Optimistic Updates**: Use optimistic updates for better UX
   ```tsx
   createJob.mutate(
     { userId, jobId, jobType },
     {
       // Optimistically update the cache
       onMutate: async (newJob) => {
         // Cancel outgoing refetches
         await queryClient.cancelQueries({ queryKey: ['jobs', 'user', userId] });
         
         // Snapshot the previous value
         const previousJobs = queryClient.getQueryData(['jobs', 'user', userId]);
         
         // Optimistically update to the new value
         queryClient.setQueryData(['jobs', 'user', userId], old => [
           ...old,
           { id: 'temp-id', ...newJob, createdAt: new Date().toISOString() }
         ]);
         
         // Return a context with the previous value
         return { previousJobs };
       },
       // If the mutation fails, use the context returned from onMutate to roll back
       onError: (err, newJob, context) => {
         queryClient.setQueryData(
           ['jobs', 'user', userId],
           context.previousJobs
         );
       },
       // Always refetch after error or success
       onSettled: () => {
         queryClient.invalidateQueries({ queryKey: ['jobs', 'user', userId] });
       },
     }
   );
   ```

5. **Dependent Queries**: Use the `enabled` option for dependent queries
   ```tsx
   const { data: user } = useUser(userId);
   const { data: jobs } = useUserJobs(userId, {
     enabled: !!user, // Only run if user data exists
   });
   ```

6. **Server Components**: For Next.js App Router, use Drizzle directly in Server Components and pass data to Client Components
   ```tsx
   // Server Component
   export default async function Page({ params }) {
     const initialJobs = await db.select()
       .from(jobs)
       .where(eq(jobs.userId, params.userId));
     
     return <JobsList initialJobs={initialJobs} userId={params.userId} />;
   }
   
   // Client Component
   'use client';
   
   function JobsList({ initialJobs, userId }) {
     const { data: jobs } = useUserJobs(userId, {
       initialData: initialJobs,
     });
     
     // Render jobs...
   }
   ``` 