import { db } from '../index';
import { apiKeys } from '../schema';
import { eq, and } from 'drizzle-orm';
import { ApiKeyType } from '../types';

/**
 * API Key-related database methods using Drizzle ORM
 */

/**
 * Stores an encrypted API key for a user
 * 
 * @param userId - The ID of the user who owns this key
 * @param keyType - The provider type from ApiKeyType enum
 * @param encryptedKey - The encrypted API key (never store raw keys)
 * @param name - Optional friendly name for the key
 * @returns The newly created API key record
 */
export async function storeApiKey(
    userId: string, 
    keyType: ApiKeyType, 
    encryptedKey: string,
     name?: string
) {
  return await db.insert(apiKeys)
    .values({
      userId,
      keyType: keyType,
      encryptedKey,
      name
    })
    .returning();
}

/**
 * Updates an existing API key with a new encrypted value
 * 
 * @param keyId - The ID of the API key to update
 * @param newEncryptedKey - The new encrypted API key value
 * @returns The updated API key record
 */
export async function updateApiKey(keyId: string, newEncryptedKey: string) {
  return await db.update(apiKeys)
    .set({ 
      encryptedKey: newEncryptedKey,
      updatedAt: new Date() // Manually update the timestamp
    })
    .where(eq(apiKeys.id, keyId))
    .returning();
}

/**
 * Delete an API key
 * 
 * @param keyId - The ID of the API key to delete
 * @returns The result of the delete operation
 */
export async function deleteApiKey(keyId: string) {
  return await db.delete(apiKeys)
    .where(eq(apiKeys.id, keyId));
}

/**
 * Retrieves all API keys belonging to a specific user
 * 
 * @param userId - The ID of the user whose keys to retrieve
 * @returns Array of API key records
 */
export async function getUserApiKeys(userId: string) {
  return await db.select()
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId));
}

/**
 * Retrieves a single API key by its unique identifier
 * 
 * @param keyId - The ID of the API key to retrieve
 * @returns The API key record or undefined if not found
 */
export async function getApiKeyById(keyId: string) {
  return await db.select()
    .from(apiKeys)
    .where(eq(apiKeys.id, keyId))
    .limit(1);
}

/**
 * Retrieves all API keys of a specific type belonging to a user
 * 
 * @param userId - The ID of the user whose keys to retrieve
 * @param keyType - The type of API key to filter by from ApiKeyType enum
 * @returns Array of matching API key records
 */
export async function getApiKeysByType(userId: string, keyType: ApiKeyType) {
  return await db.select()
    .from(apiKeys)
    .where(
      and(
        eq(apiKeys.userId, userId),
        eq(apiKeys.keyType, keyType)
      )
    );
}

/**
 * Checks if a user has any API key of a specific type
 * 
 * @param userId - The ID of the user to check
 * @param keyType - The type of API key to check for from ApiKeyType enum
 * @returns Boolean indicating if the user has this type of key
 */
export async function hasApiKeyOfType(userId: string, keyType: ApiKeyType) {
  const keys = await db.select({ id: apiKeys.id })
    .from(apiKeys)
    .where(
      and(
        eq(apiKeys.userId, userId),
        eq(apiKeys.keyType, keyType)
      )
    )
    .limit(1);
  
  return keys.length > 0;
}
