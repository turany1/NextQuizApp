-- Convert questions.category and quiz_sessions.category from the "category" enum to free-text.
-- This enables user-created categories instead of a fixed enum.

ALTER TABLE "questions" ALTER COLUMN "category" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "category" TYPE text USING "category"::text;
--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "category" SET DEFAULT 'general';
--> statement-breakpoint
ALTER TABLE "quiz_sessions" ALTER COLUMN "category" TYPE text USING "category"::text;
--> statement-breakpoint
DROP TYPE IF EXISTS "public"."category";
