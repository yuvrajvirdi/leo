import { pgTable, text, timestamp, uuid, pgEnum, pgSchema, unique } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Define enums
export const jobTypeEnum = pgEnum('job_type', ['crawl', 'scrape','llm_optimize']);
export const apiKeyTypeEnum = pgEnum('api_key_type', ['deepseek', 'openai', 'anthropic', 'gemini', 'llama', 'groq', 'grok']);
export const jobStatusEnum = pgEnum('job_status', ['pending', 'processing', 'completed', 'failed']);

/**
 * Reference the existing Supabase Auth Schema
 * 
 * This references the 'auth' schema in Supabase where user authentication
 * data is stored and managed by Supabase Auth.
 */
export const authSchema = pgSchema('auth');

/**
 * Supabase Auth Users Table Reference
 * 
 * This represents the Supabase auth.users table which is managed by Supabase Auth.
 * We're defining it here to establish relations with our application tables.
 * DO NOT modify this table structure directly - Supabase manages it.
 */
export const users = authSchema.table('users', {
  // Primary key - UUID from Supabase Auth
  id: uuid('id').primaryKey(),
  
  // User's email address (optional fields for our schema reference)
  email: text('email'),
  
});

/**
 * Jobs table - Stores async job records that can be used to track job status and fetch results
 * from persistent R2 storage. This table maintains a history of all jobs and their metadata,
 * enabling job status tracking and result retrieval. For now we don't keep status, but we could
 * add it in the future.
 */
export const jobs = pgTable('leo_jobs', {
  // Unique identifier for the job (UUID v4)
  id: uuid('id').primaryKey().defaultRandom(),
  
  // TODO: remove this column since duplicate of id
  // External job identifier, must be unique across all jobs, honestly a duplicate of id
  jobId: text('job_id').notNull().unique(),
  
  // Foreign key reference to the Supabase auth.users table
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  
  // Type of job: 'crawl' or 'llm_optimize'
  jobType: jobTypeEnum('job_type').notNull(),
  
  // Timestamp when the job was created, automatically set
  createdAt: timestamp('created_at').defaultNow().notNull(),
  
  // Timestamp when the job was last updated, automatically set
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}).enableRLS();

// Define relations for the users table
export const usersRelations = relations(users, ({ many }) => ({
  // One user can have many jobs
  jobs: many(jobs),
  // One user can have many API keys
  apiKeys: many(apiKeys),
}));

// Define relations for the jobs table
export const jobsRelations = relations(jobs, ({ one, many }) => ({
  // Each job belongs to one user
  user: one(users, {
    fields: [jobs.userId],
    references: [users.id],
  }),
  // One job can have one job status
  status: many(jobStatus),
}));

/**
 * User API Keys table - Stores encrypted API keys for different LLM providers
 * 
 * This table maintains user API keys for various LLM services like OpenAI, Anthropic, etc.
 * The actual API keys are stored in encrypted format for security.
 */
export const apiKeys = pgTable('leo_api_keys', {
  // Unique identifier for the API key record
  id: uuid('id').primaryKey().defaultRandom(),
  
  // Foreign key reference to the Supabase auth.users table
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  
  // Type of API key (deepseek, openai, anthropic)
  keyType: apiKeyTypeEnum('key_type').notNull(),
  
  // Encrypted API key value
  encryptedKey: text('encrypted_key').notNull(),
  
  // Optional name/label for the key
  name: text('name'),
  
  // Timestamp when the key was created
  createdAt: timestamp('created_at').defaultNow().notNull(),
  
  // Timestamp when the key was last updated
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    // Add a unique constraint on userId and keyType
    userKeyTypeIdx: unique().on(table.userId, table.keyType)
  };
}).enableRLS();

// Define relations for the API keys table
export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  // Each API key belongs to one user
  user: one(users, {
    fields: [apiKeys.userId],
    references: [users.id],
  }),
}));


/**
 * Job Status table - Tracks the status of background jobs in the system
 * 
 * This table maintains the current state of various background jobs,
 * allowing us to monitor their progress and handle failures appropriately.
 */
export const jobStatus = pgTable('leo_job_status', {
  // Job ID without foreign key constraint
  jobId: text('job_id').notNull(),
  
  // Foreign key reference to the users table
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' }),
  
  // Current status of the job (pending, processing, completed, failed)
  status: jobStatusEnum('status').notNull(),

  // Error message if the job failed
  errorMessage: text('error_message'),
  
  // Timestamp when the job status was created
  createdAt: timestamp('created_at').defaultNow().notNull(),
  
  // Timestamp when the job status was last updated
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  // Add a unique constraint on jobId
  jobIdIdx: unique().on(table.jobId)
})).enableRLS();

/**
 * Relations for the Job Status table
 */
export const jobStatusRelations = relations(jobStatus, ({ one }) => ({
  // Each job status belongs to one user
  user: one(users, {
    fields: [jobStatus.userId],
    references: [users.id],
  }),
  // Define a relation without a foreign key constraint
  job: one(jobs, {
    fields: [jobStatus.jobId],
    references: [jobs.jobId],
  }),
}));

