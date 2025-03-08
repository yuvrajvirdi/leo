CREATE TYPE "public"."job_type" AS ENUM('crawl', 'llm_optimize');--> statement-breakpoint
CREATE TABLE "leo_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"job_type" "job_type" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "leo_jobs_job_id_unique" UNIQUE("job_id")
);
