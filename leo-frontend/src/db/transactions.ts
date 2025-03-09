import { db } from './index';
import { jobs, apiKeys } from './schema';

/**
 * Transaction functions that involve multiple tables
 */

/**
 * Create a job with an API key in a transaction
 * 
 * Supabase doesn't have a direct transaction API in the client
 */
export async function createJobWithApiKey(
  userId: string, 
  jobId: string, 
  keyType: 'deepseek' | 'openai' | 'anthropic', 
  encryptedKey: string
) {
  return await db.transaction(async (tx) => {
    // Create the API key
    const [apiKey] = await tx.insert(apiKeys)
      .values({
        userId,
        keyType,
        encryptedKey
      })
      .returning();
    
    // Create the job
    const [job] = await tx.insert(jobs)
      .values({
        jobId,
        userId,
        jobType: 'llm_optimize'
      })
      .returning();
    
    return { apiKey, job };
  });
} 