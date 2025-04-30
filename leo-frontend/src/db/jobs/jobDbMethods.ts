"use server";
import { db } from '../index';
import { jobs } from '../schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { JobType } from '../types';
import { jobStatus } from '../schema';

/**
 * Job-related database methods using Drizzle ORM
 */

/**
 * Get all jobs for a user
 * 
 * Supabase:
 * const { data, error } = await supabase
 *   .from('leo_jobs')
 *   .select('*')
 *   .eq('user_id', userId);
 */
export async function getUserJobs(userId: string) {
  return await db.select()
    .from(jobs)
    .where(eq(jobs.userId, userId))
    .orderBy(desc(jobs.createdAt));
}

/**
 * Get a specific job by ID
 * 
 * Supabase:
 * const { data, error } = await supabase
 *   .from('leo_jobs')
 *   .select('*')
 *   .eq('id', jobId)
 *   .single();
 */
export async function getJobById(jobId: string) {
  return await db.select()
    .from(jobs)
    .where(eq(jobs.id, jobId))
    .limit(1);
}

/**
 * Get jobs with multiple conditions
 * 
 * Supabase:
 * const { data, error } = await supabase
 *   .from('leo_jobs')
 *   .select('*')
 *   .eq('user_id', userId)
 *   .eq('job_type', 'crawl');
 */
export async function getUserCrawlJobs(userId: string) {
  return await db.select()
    .from(jobs)
    .where(
      and(
        eq(jobs.userId, userId),
        eq(jobs.jobType, 'crawl')
      )
    );
}

/**
 * Create a new job
 * 
 * Supabase:
 * const { data, error } = await supabase
 *   .from('leo_jobs')
 *   .insert([{ 
 *     job_id: 'job123', 
 *     user_id: userId,
 *     job_type: 'crawl'
 *   }])
 *   .select();
 */
export async function createJob(userId: string, jobId: string, jobType: JobType) {
  return await db.insert(jobs)
    .values({
      jobId,
      userId,
      jobType
    })
    .returning();
}

/**
 * Update a job
 * 
 * Supabase:
 * const { data, error } = await supabase
 *   .from('leo_jobs')
 *   .update({ job_type: 'llm_optimize' })
 *   .eq('id', jobId);
 */
export async function updateJobType(jobId: string, newJobType: JobType) {
  return await db.update(jobs)
    .set({ 
      jobType: newJobType,
      updatedAt: new Date() // Manually update the timestamp
    })
    .where(eq(jobs.id, jobId))
    .returning();
}

/**
 * Delete a job
 * 
 * Supabase:
 * const { error } = await supabase
 *   .from('leo_jobs')
 *   .delete()
 *   .eq('id', jobId);
 */
export async function deleteJob(jobId: string) {
  return await db.delete(jobs)
    .where(eq(jobs.id, jobId));
}

/**
 * Get counts by job type
 * 
 * Supabase:
 * const { data, error } = await supabase
 *   .from('leo_jobs')
 *   .select('job_type, count(*)')
 *   .eq('user_id', userId)
 *   .group('job_type');
 */
export async function getJobCountsByType(userId: string) {
  return await db.select({
    jobType: jobs.jobType,
    count: sql<number>`count(*)`,
  })
  .from(jobs)
  .where(eq(jobs.userId, userId))
  .groupBy(jobs.jobType);
}

/**
 * Get the latest job for each type
 * 
 * This is more complex in Supabase and would require a custom SQL query
 */
export async function getLatestJobsByType(userId: string) {
  // This uses a subquery to get the latest job of each type
  const subquery = db
    .select({
      jobType: jobs.jobType,
      maxCreatedAt: sql<string>`max(${jobs.createdAt})`,
    })
    .from(jobs)
    .where(eq(jobs.userId, userId))
    .groupBy(jobs.jobType)
    .as('latest_jobs');

  return await db
    .select()
    .from(jobs)
    .innerJoin(
      subquery,
      and(
        eq(jobs.jobType, subquery.jobType),
        eq(jobs.createdAt, subquery.maxCreatedAt)
      )
    )
    .where(eq(jobs.userId, userId));
}

/**
 * Get status for a specific job
 * 
 * Supabase:
 * const { data, error } = await supabase
 *   .from('leo_job_status')
 *   .select('*')
 *   .eq('job_id', jobId)
 *   .single();
 */
export async function getJobStatus(jobId: string) {
  return await db.select()
    .from(jobStatus)
    .where(eq(jobStatus.jobId, jobId))
    .limit(1);
}
