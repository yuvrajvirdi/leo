CREATE TABLE "auth.users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "auth.users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
DROP TABLE "auth_users" CASCADE;--> statement-breakpoint
ALTER TABLE "leo_jobs" DROP CONSTRAINT "leo_jobs_user_id_auth_users_id_fk";
--> statement-breakpoint
ALTER TABLE "leo_jobs" ADD CONSTRAINT "leo_jobs_user_id_auth.users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth.users"("id") ON DELETE cascade ON UPDATE no action;