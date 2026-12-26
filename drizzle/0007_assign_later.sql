ALTER TABLE "booking" ALTER COLUMN "psychiatrist_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "language" text;--> statement-breakpoint
ALTER TABLE "booking" ADD COLUMN "someone_new" boolean DEFAULT false NOT NULL;