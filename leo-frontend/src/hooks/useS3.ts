import { useQuery, UseQueryResult, UseQueryOptions } from '@tanstack/react-query';
import { getObjectAsString } from '@/app/actions/s3';

/**
 * Custom React Query hook for fetching S3 objects as strings
 * 
 * @param bucket - The S3 bucket name
 * @param key - The object key/path in the bucket
 * @param options - Additional React Query options
 * @returns UseQueryResult with the object contents as a string
 */
export function useGetObjectAsString(
  bucket: string,
  key: string,
  options?: Omit<UseQueryOptions<string, Error, string, string[]>, 'queryKey' | 'queryFn'>
): UseQueryResult<string, Error> {
  return useQuery({
    queryKey: ['s3', 'object', bucket, key],
    queryFn: async () => {
      try {
        return await getObjectAsString(bucket, key);
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error(`Failed to get S3 object: ${error}`);
      }
    },
    ...options
  });
}
