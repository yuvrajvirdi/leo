ALTER TYPE "public"."job_type" ADD VALUE 'scrape' BEFORE 'llm_optimize';--> statement-breakpoint
ALTER TABLE "leo_job_status" ALTER COLUMN "user_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "leo_job_status" ADD COLUMN "error_message" text;--> statement-breakpoint
ALTER TABLE "leo_job_status" DROP COLUMN "id";