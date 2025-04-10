import { useMutation, UseMutationResult } from '@tanstack/react-query';
import { invokeLambdaAsync } from '@/app/actions/lambda';

/**
 * Custom hook for invoking Lambda functions asynchronously (fire and forget)
 * 
 * This hook is specifically designed for long-running Lambda operations where:
 * 1. The Lambda function is invoked asynchronously
 * 2. The status is tracked separately in a Supabase table
 * 3. We don't wait for or expect an immediate response
 * 
 * @example
 * ```typescript
 * // In your component:
 * const { mutate, isLoading, error } = useLambdaInvocation<MyPayloadType>();
 * 
 * // Invoke the Lambda:
 * mutate({
 *   functionName: 'my-processing-function',
 *   payload: { data: 'to-process' }
 * });
 * ```
 * 
 * Note: Use useJobs hook to track the status of the Lambda execution
 * in the Supabase jobs table after invocation.
 */
export function useLambdaInvocation<TPayload>(): UseMutationResult<
  void,
  Error,
  {
    functionName: string;
    payload: TPayload;
  }
> {
  return useMutation({
    mutationFn: async ({ functionName, payload }) => {
      // Fire and forget - we don't wait for or expect a response
      await invokeLambdaAsync(functionName, payload);
    },
    
    // Optional: Add any side effects after successful invocation
    // onSuccess: () => {
    //   // You might want to:
    //   // 1. Show a toast notification
    //   // 2. Trigger a job status query
    //   // 3. Update UI state
    //   // 4. etc.
    // },

    // Optional: Handle any invocation errors
    onError: (error) => {
      // Note: This only catches invocation errors, not Lambda execution errors
      console.error('Failed to invoke Lambda:', error);
    },

    // Retry configuration - adjust as needed
    retry: 2, // Retry failed invocations twice
    retryDelay: 1000, // Wait 1 second between retries
  });
}

/**
 * Example usage with TypeScript types:
 * 
 * interface MyLambdaPayload {
 *   userId: string;
 *   data: Record<string, any>;
 *   timestamp: number;
 * }
 * 
 * function MyComponent() {
 *   const lambdaInvocation = useLambdaInvocation<MyLambdaPayload>();
 * 
 *   const handleProcess = () => {
 *     lambdaInvocation.mutate({
 *       functionName: 'data-processing-lambda',
 *       payload: {
 *         userId: 'user-123',
 *         data: { ... },
 *         timestamp: Date.now()
 *       }
 *     });
 *   };
 * 
 *   return (
 *     <button 
 *       onClick={handleProcess}
 *       disabled={lambdaInvocation.isLoading}
 *     >
 *       {lambdaInvocation.isLoading ? 'Processing...' : 'Process Data'}
 *     </button>
 *   );
 * }
 */

/**
 * Common patterns for Lambda status tracking:
 * 
 * 1. Invoke Lambda using this hook
 * 2. Lambda function updates status in Supabase jobs table
 * 3. Use useJobs hook to poll/subscribe to job status
 * 4. Update UI based on job status changes
 * 
 * Example workflow:
 * ```typescript
 * function ProcessingComponent() {
 *   const lambdaInvocation = useLambdaInvocation();
 *   const jobStatus = useJobs(jobId); // Your existing jobs hook
 * 
 *   const startProcessing = async () => {
 *     // 1. Create job record
 *     const jobId = await createJob();
 * 
 *     // 2. Invoke Lambda
 *     lambdaInvocation.mutate({
 *       functionName: 'processor',
 *       payload: { jobId, ...otherData }
 *     });
 * 
 *     // 3. Job status updates will be handled by useJobs hook
 *   };
 * }
 * ```
 */
