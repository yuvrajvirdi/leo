import { useQuery, useMutation, useQueryClient, UseQueryResult, UseMutationResult } from '@tanstack/react-query';
import { ApiKeyType } from '../db/types';
import { storeApiKeyAction, getUserApiKeysAction, deleteApiKeyAction } from '@/app/actions/apiKeys';

/**
 * Custom hook to store a new API key
 */
export function useStoreApiKey() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      userId, 
      keyType, 
      encryptedKey, 
      name 
    }: {
      userId: string;
      keyType: ApiKeyType;
      encryptedKey: string;
      name?: string;
    }) => {
      const result = await storeApiKeyAction(userId, keyType, encryptedKey, name);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    
    onSuccess: (_, variables) => {
      // Invalidate API keys queries
      queryClient.invalidateQueries({ queryKey: ['apiKeys', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['apiKeys', variables.keyType, variables.userId] });
    },
  });
}

/**
 * Custom hook to delete an API key
 */
export function useDeleteApiKey() : UseMutationResult<boolean, Error, { keyId: string, userId: string, keyType: ApiKeyType }> {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      keyId, 
      userId, 
      keyType 
    }: {
      keyId: string;
      userId: string; // For cache invalidation
      keyType: ApiKeyType; // For cache invalidation
    }) => {
      const result = await deleteApiKeyAction(keyId);
      if (!result.success) {
        throw new Error(result.error);
      }
      return true;
    },
    
    onSuccess: (_, variables) => {
      // Invalidate API keys queries
      queryClient.invalidateQueries({ queryKey: ['apiKeys', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['apiKeys', variables.keyType, variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['apiKeys', 'detail', variables.keyId] });
    },
  });
}

// /**
//  * Custom hook to fetch API keys for a specific provider
//  */
// export function useApiKeysByType(userId: string | undefined, keyType: ApiKeyType) {
//   return useQuery({
//     queryKey: ['apiKeys', keyType, userId],
//     queryFn: async () => {
//       if (!userId) return null;
//       const result = await hasApiKeyOfTypeAction(userId, keyType);
//       if (!result.success) {
//         throw new Error(result.error);
//       }
//       return result.data;
//     },
//     enabled: !!userId,
//   });
// }

/**
 * Custom hook to get all API keys for a user
 */
export function useUserApiKeys(userId?: string): UseQueryResult<Record<ApiKeyType, { id: string, value: string }> | undefined, Error> {
  return useQuery({
    queryKey: ['apiKeys', userId],
    queryFn: async () => {
      if (!userId) return undefined;
      
      const result = await getUserApiKeysAction(userId);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    enabled: !!userId,
  });
}

// /**
//  * Custom hook to fetch a specific API key by ID
//  */
// export function useApiKeyById(keyId: string | undefined) {
//   return useQuery({
//     queryKey: ['apiKeys', 'detail', keyId],
//     queryFn: async () => {
//       if (!keyId) return null;
//       // This would need a new server action for getting a key by ID
//       throw new Error("Get API key by ID action not implemented yet");
//     },
//     enabled: !!keyId,
//   });
// }

// /**
//  * Custom hook to check if a user has API keys of a specific type
//  */
// export function useUserApiKeysByType(userId: string | undefined, keyType: ApiKeyType) {
//   return useQuery({
//     queryKey: ['apiKeys', keyType, userId],
//     queryFn: async () => {
//       if (!userId) return false;
//       const result = await hasApiKeyOfTypeAction(userId, keyType);
//       if (!result.success) {
//         throw new Error(result.error);
//       }
//       return result.data;
//     },
//     enabled: !!userId,
//   });
// }


