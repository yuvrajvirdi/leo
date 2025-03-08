import { pgTable, text, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Define enums
export const jobTypeEnum = pgEnum('job_type', ['crawl', 'llm_optimize']);

// Jobs table - Stores async job records that can be used to track job status and fetch results
// from persistent R2 storage. This table maintains a history of all jobs and their metadata,
// enabling job status tracking and result retrieval. For now we don't keep status, but we could
// add it in the future.
export const jobs = pgTable('leo_jobs', {
  // Unique identifier for the job (UUID v4)
  id: uuid('id').primaryKey().defaultRandom(),
  
  // External job identifier, must be unique across all jobs, honestly a duplicate of id
  jobId: text('job_id').notNull().unique(),
  
  // Reference to the user who created/owns this job
  userId: uuid('user_id').notNull(), 
  
  // Type of job: 'crawl' or 'llm_optimize'
  jobType: jobTypeEnum('job_type').notNull(),
  
  // Timestamp when the job was created, automatically set
  createdAt: timestamp('created_at').defaultNow().notNull(),
  
  // Timestamp when the job was last updated, automatically set
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Note: User relations can be added in the future when the users table is implemented
