'use server';

import { db } from '@/src/db';
import { apiKeys } from '@/src/db/schema';
import { ApiKeyType } from '@/src/db/types';
import { eq, and } from 'drizzle-orm';

/**
 * Server actions for managing API keys in the database.
 * 
 * Note: This file must be on the server-side since it uses Drizzle ORM operations.
 * The 'use server' directive at the top ensures these functions can only be called
 * from server components or other server actions.
 * 
 * The database operations use Drizzle ORM which requires server-side execution
 * and cannot be used directly in client components.
 */

/**
 * Server action to store an API key, can be used to create or update an API key
 * 
 * @param userId - The ID of the user to store the API key for
 * @param keyType - The type of API key to store
 * @param encryptedKey - The encrypted API key
 * @param name - The optional name of the API key
 * @returns A boolean indicating if the API key was stored successfully
 */
export async function storeApiKeyAction(
  userId: string, 
  keyType: ApiKeyType, 
  nonEncryptedKey: string, 
  name?: string
): Promise<{
  success: boolean;
  data?: {
    id: string;
    userId: string;
    keyType: ApiKeyType;
    encryptedKey: string;
    name: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
  error?: string;
}> {
  try {
    // TODO: Encrypt the key, use some env variable for the encryption key
    const result = await db.insert(apiKeys)
      .values({
        userId: userId,
        keyType: keyType,
        encryptedKey: nonEncryptedKey,
        name: name,
        createdAt: new Date(Date.now()),
        updatedAt: new Date(Date.now())
      }).onConflictDoUpdate({
        target: [apiKeys.userId, apiKeys.keyType],
        set: {
          encryptedKey: nonEncryptedKey,
          name: name,
          updatedAt: new Date(Date.now())
        }
      })
      .returning();
    
    return { 
      success: true, 
      data: {
        ...result[0],
        keyType: result[0].keyType as ApiKeyType
      } 
    };
  } catch (error) {
    console.error('Error storing API key:', error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Server action to check if a user has saved API keys
 * 
 * @param userId - The ID of the user to check
 * @returns A record of API key types to their id value
 */
export async function getUserApiKeysAction(userId: string): Promise<
  | { success: true; data: Record<ApiKeyType, { id: string, value: string }> }
  | { success: false; error: string }
> {
  console.log("starting getUserApiKeysAction");
  try {
    const keys: Array<{
      id: string;
      keyType: string;
      encryptedKey: string;
    }> = await db.select({
      id: apiKeys.id,
      keyType: apiKeys.keyType,
      encryptedKey: apiKeys.encryptedKey
    })
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId));
   console.log("keys", keys);
    const keyValues = Object.fromEntries(
      keys.map(key => [key.keyType, { id: key.id, value: key.encryptedKey }])
    ) as Record<ApiKeyType, { id: string, value: string }>;
    
    return { success: true, data: keyValues };
  } catch (error) {
    console.error('Error getting API keys:', error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Server action to delete an API key
 * 
 * @param keyId - The ID of the API key to delete
 * @returns A boolean indicating if the API key was deleted successfully
 */
export async function deleteApiKeyAction(keyId: string): Promise<{ success: true } | { success: false, error: string }> {
  try {
    await db.delete(apiKeys)
      .where(eq(apiKeys.id, keyId));
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting API key:', error);
    return { success: false, error: (error as Error).message };
  }
}

// /**
//  * Server action to check if a user has a specific type of API key
//  * 
//  * @param userId - The ID of the user to check
//  * @param keyType - The type of API key to check for
//  * @returns A boolean indicating if the user has the API key type
//  */
// export async function hasApiKeyOfTypeAction(userId: string, keyType: ApiKeyType): Promise<{ success: true, data: boolean } | { success: false, error: string }> {
//   // TODO: Make return type generic wrapper for boolean and error
//   try {
//     const keys = await db.select({ id: apiKeys.id })
//       .from(apiKeys)
//       .where(
//         and(
//           eq(apiKeys.userId, userId),
//           eq(apiKeys.keyType, keyType)
//         )
//       )
//       .limit(1);
    
//     return { success: true, data: keys.length > 0 };
//   } catch (error) {
//     console.error('Error checking API key:', error);
//     return { success: false, error: (error as Error).message };
//   }
// } 