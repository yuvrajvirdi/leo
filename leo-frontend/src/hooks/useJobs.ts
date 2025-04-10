import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { 
  getUserJobs, 
  getJobById, 
  getUserCrawlJobs, 
  deleteJob,
  getJobCountsByType,
  getLatestJobsByType,
  getJobStatus
} from '../db/jobs';
// ======= QUERY HOOKS =======

/**
 * Hook to fetch all jobs for a user
 */
export function useUserJobs(userId: string | undefined) {
  if (!userId) return;
  return useQuery({
    queryKey: ['jobs', 'user', userId],
    queryFn: () => getUserJobs(userId),
    enabled: !!userId,
  });
}

/**
 * Hook to fetch a specific job by ID
 */
export function useJob(jobId: string | undefined) {
  if (!jobId) return;
  return useQuery({
    queryKey: ['jobs', 'detail', jobId],
    queryFn: () => getJobById(jobId),
    enabled: !!jobId,
  });
}

/**
 * Hook to fetch job status for a specific job
 */
export function useJobStatus(
  jobId: string | undefined,
  options?: Omit<UseQueryOptions<any, Error, any, string[]>, 'queryKey' | 'queryFn'>
) {
  if (!jobId) return;
  return useQuery({
    queryKey: ['jobs', 'status', jobId],
    queryFn: () => getJobStatus(jobId),
    enabled: !!jobId,
    ...options
  });
}

/**
 * Hook to fetch crawl jobs for a user
 */
export function useUserCrawlJobs(userId: string | undefined) {
  if (!userId) return;
  return useQuery({
    queryKey: ['jobs', 'user', userId, 'crawl'],
    queryFn: () => getUserCrawlJobs(userId),
    enabled: !!userId,
  });
}

/**
 * Hook to fetch job counts by type for a user
 */
export function useJobCountsByType(userId: string | undefined) {
  if (!userId) return;
  return useQuery({
    queryKey: ['jobs', 'counts', userId],
    queryFn: () => getJobCountsByType(userId),
    enabled: !!userId,
  });
}

/**
 * Hook to fetch latest job of each type for a user
 */
export function useLatestJobsByType(userId: string | undefined) {
  if (!userId) return;
  return useQuery({
    queryKey: ['jobs', 'latest', userId],
    queryFn: () => getLatestJobsByType(userId),
    enabled: !!userId,
  });
}

// ======= MUTATION HOOKS =======

/**
 * Hook to delete a job
 * 
 * Probably shouldn't but used right now. Let our API do this maybe...
 * 
 * @returns {MutationResult}
 */
export function useDeleteJob() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ jobId, userId }: {
      jobId: string;
      userId: string; // We need userId for cache invalidation
    }) => deleteJob(jobId),
    
    onSuccess: (_, variables) => {
      // Invalidate the specific job query
      queryClient.invalidateQueries({ queryKey: ['jobs', 'detail', variables.jobId] });
      
      // Invalidate user's jobs queries
      queryClient.invalidateQueries({ queryKey: ['jobs', 'user', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['jobs', 'counts', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['jobs', 'latest', variables.userId] });
      queryClient.invalidateQueries({ 
        queryKey: ['jobs', 'user', variables.userId, 'crawl'] 
      });
    },
  });
}