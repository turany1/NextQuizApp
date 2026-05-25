DO $$ BEGIN
 CREATE TYPE "public"."session_mode" AS ENUM('classic', 'wager');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "quiz_sessions" ADD COLUMN "mode" "session_mode" DEFAULT 'classic' NOT NULL;--> statement-breakpoint
ALTER TABLE "quiz_sessions" ADD COLUMN "bank_points" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "session_answers" ADD COLUMN "wager" smallint;--> statement-breakpoint
ALTER TABLE "session_answers" ADD COLUMN "points_delta" smallint;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "session_mode_bank_idx" ON "quiz_sessions" USING btree ("mode","bank_points","completed_at");
