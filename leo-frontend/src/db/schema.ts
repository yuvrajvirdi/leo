import { pgTable, text, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Define enums
export const jobTypeEnum = pgEnum('job_type', ['crawl', 'llm_optimize']);

/**
 * Supabase Auth Users Table
 * 
 * This table is managed by Supabase Auth and contains user authentication data.
 * We're defining it here to establish relations with our application tables.
 * DO NOT modify this table structure directly - Supabase manages it.
 */
export const users = pgTable('auth_users', {
  // Primary key - UUID from Supabase Auth
  id: uuid('id').primaryKey(),
  
  // User's email address
  email: text('email').notNull().unique(),
  
  // Timestamps managed by Supabase
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
}).enableRLS();

// Define relations for the users table
export const usersRelations = relations(users, ({ many }) => ({
  // One user can have many jobs
  jobs: many(jobs),
}));

/**
 * Jobs table - Stores async job records that can be used to track job status and fetch results
 * from persistent R2 storage. This table maintains a history of all jobs and their metadata,
 * enabling job status tracking and result retrieval. For now we don't keep status, but we could
 * add it in the future.
 */
export const jobs = pgTable('leo_jobs', {
  // Unique identifier for the job (UUID v4)
  id: uuid('id').primaryKey().defaultRandom(),
  
  // External job identifier, must be unique across all jobs, honestly a duplicate of id
  jobId: text('job_id').notNull().unique(),
  
  // Foreign key reference to the Supabase auth user who created/owns this job
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }), 
  
  // Type of job: 'crawl' or 'llm_optimize'
  jobType: jobTypeEnum('job_type').notNull(),
  
  // Timestamp when the job was created, automatically set
  createdAt: timestamp('created_at').defaultNow().notNull(),
  
  // Timestamp when the job was last updated, automatically set
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}).enableRLS();

// Define relations for the jobs table
export const jobsRelations = relations(jobs, ({ one }) => ({
  // Each job belongs to one user
  user: one(users, {
    fields: [jobs.userId],
    references: [users.id],
  }),
}));
