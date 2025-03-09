import { supabase } from '../supabase';
import { User } from '@supabase/supabase-js';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

/**
 * Fetches the current authenticated user
 * @returns The authenticated user or null if not authenticated
 */
export async function getUser(): Promise<User | null> {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
}

/**
 * Signs out the current user
 * @returns True if sign out was successful
 */
export async function signOut(): Promise<boolean> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  return true;
}

/**
 * Hook to get the current authenticated user
 */
export function useUser() {
  return useQuery({
    queryKey: ['user'],
    queryFn: getUser,
  });
}

/**
 * Hook to sign out the current user
 */
export function useSignOut() {
  const queryClient = useQueryClient();
  const router = useRouter();
  
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      // Clear all queries from the cache
      queryClient.clear();
      
      // Redirect to login page
      router.push('/login');
      router.refresh();
    },
  });
} 