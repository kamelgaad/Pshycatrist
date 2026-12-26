-- Two live bookings for one psychiatrist can never overlap. The database enforces
-- this, so it holds no matter how many app servers take bookings at once.
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_no_overlap"
  EXCLUDE USING gist ("psychiatrist_id" WITH =, tstzrange("starts_at", "ends_at") WITH &&)
  WHERE ("status" IN ('held', 'confirmed'));
--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_amount_positive" CHECK ("amount_minor" > 0);
--> statement-breakpoint
ALTER TABLE "availability" ADD CONSTRAINT "availability_window_valid"
  CHECK ("weekday" BETWEEN 0 AND 6 AND "start_minute" >= 0 AND "end_minute" <= 1440 AND "start_minute" < "end_minute");
