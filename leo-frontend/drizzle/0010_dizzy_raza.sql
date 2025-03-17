ALTER TABLE "leo_api_keys" ALTER COLUMN "key_type" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "leo_job_status" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "leo_jobs" ALTER COLUMN "job_type" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."api_key_type";--> statement-breakpoint
DROP TYPE "public"."job_status";--> statement-breakpoint
DROP TYPE "public"."job_type";