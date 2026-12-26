CREATE TABLE "beta_signup" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"platform" text NOT NULL,
	"country" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "beta_signup_idx" ON "beta_signup" USING btree ("email","platform");