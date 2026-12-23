DROP INDEX "notes_user_id_title_idx";--> statement-breakpoint
ALTER TABLE "notes" ADD COLUMN "title_key" text GENERATED ALWAYS AS (lower(normalize(title, NFC))) STORED NOT NULL;--> statement-breakpoint
CREATE INDEX "notes_user_id_title_idx" ON "notes" USING btree ("user_id",lower("title"));--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_place_key" UNIQUE NULLS NOT DISTINCT("user_id","folder_id","title_key");