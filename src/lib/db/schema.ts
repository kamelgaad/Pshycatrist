import { boolean, customType, index, integer, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, bigint } from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true });
const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());

const bytes = customType<{ data: Buffer; driverData: Uint8Array }>({ dataType: () => "bytea", fromDriver: (v) => Buffer.from(v) });

// ---- Accounts (Better Auth) ----
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  /** When they agreed to the terms and privacy policy. Empty on accounts made before we asked. */
  termsAcceptedAt: ts("terms_accepted_at"),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});
export const session = pgTable("session", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  expiresAt: ts("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
}, (t) => [index("session_user_idx").on(t.userId)]);
export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: ts("access_token_expires_at"),
  refreshTokenExpiresAt: ts("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
}, (t) => [index("account_user_idx").on(t.userId)]);
export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: ts("expires_at").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
}, (t) => [index("verification_identifier_idx").on(t.identifier)]);
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

// ---- Marketplace ----
export const psychiatristStatus = pgEnum("psychiatrist_status", ["pending", "approved", "rejected", "suspended"]);
export const sessionMode = pgEnum("session_mode", ["video", "chat"]);
export const bookingStatus = pgEnum("booking_status", ["held", "confirmed", "cancelled", "expired"]);
export const paymentStatus = pgEnum("payment_status", ["pending", "paid", "refund_due", "refunded"]);

export const psychiatrist = pgTable("psychiatrist", {
  id: id(),
  userId: text("user_id").notNull().unique().references(() => user.id),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  qualifications: text("qualifications").notNull(),
  council: text("council").notNull(),
  registrationNumber: text("registration_number").notNull(),
  practisingSince: integer("practising_since").notNull(),
  bio: text("bio").notNull(),
  languages: text("languages").array().notNull(),
  focus: text("focus").array().notNull(),
  modes: sessionMode("modes").array().notNull(),
  /** Countries this person is licensed to treat patients in. Bookings elsewhere are refused. */
  countries: text("countries").array().notNull(),
  timeZone: text("time_zone").notNull(),
  status: psychiatristStatus("status").notNull().default("pending"),
  reviewedBy: text("reviewed_by").references(() => user.id),
  reviewedAt: ts("reviewed_at"),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  index("psychiatrist_status_idx").on(t.status),
  uniqueIndex("psychiatrist_registration_idx").on(t.council, t.registrationNumber),
]);

export const availability = pgTable("availability", {
  id: id(),
  psychiatristId: text("psychiatrist_id").notNull().references(() => psychiatrist.id, { onDelete: "cascade" }),
  weekday: integer("weekday").notNull(),
  startMinute: integer("start_minute").notNull(),
  endMinute: integer("end_minute").notNull(),
}, (t) => [index("availability_psychiatrist_idx").on(t.psychiatristId)]);

export const booking = pgTable("booking", {
  id: id(),
  clientId: text("client_id").notNull().references(() => user.id),
  /** Empty until the team gives the session to someone. */
  psychiatristId: text("psychiatrist_id").references(() => psychiatrist.id),
  /** What the client asked for, to help the team choose. */
  language: text("language"),
  someoneNew: boolean("someone_new").notNull().default(false),
  startsAt: ts("starts_at").notNull(),
  endsAt: ts("ends_at").notNull(),
  mode: sessionMode("mode").notNull(),
  status: bookingStatus("status").notNull().default("held"),
  holdExpiresAt: ts("hold_expires_at").notNull(),
  country: text("country").notNull(),
  currency: text("currency").notNull(),
  amountMinor: integer("amount_minor").notNull(),
  /** Encrypted. Optional note from the client to the psychiatrist. */
  note: text("note"),
  consentAt: ts("consent_at").notNull(),
  cancelledBy: text("cancelled_by"),
  reminderSentAt: ts("reminder_sent_at"),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [
  index("booking_client_idx").on(t.clientId, t.startsAt),
  index("booking_psychiatrist_idx").on(t.psychiatristId, t.startsAt),
]);

export const payment = pgTable("payment", {
  id: id(),
  bookingId: text("booking_id").notNull().unique().references(() => booking.id),
  provider: text("provider").notNull(),
  checkoutId: text("checkout_id"),
  checkoutUrl: text("checkout_url"),
  providerPaymentId: text("provider_payment_id"),
  status: paymentStatus("status").notNull().default("pending"),
  currency: text("currency").notNull(),
  amountMinor: integer("amount_minor").notNull(),
  refundReason: text("refund_reason"),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("payment_provider_payment_idx").on(t.provider, t.providerPaymentId)]);

export const message = pgTable("message", {
  id: id(),
  bookingId: text("booking_id").notNull().references(() => booking.id),
  senderId: text("sender_id").notNull().references(() => user.id),
  /** Encrypted. */
  body: text("body").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [index("message_booking_idx").on(t.bookingId, t.createdAt)]);

/** A photo or PDF sent in chat. Kept apart from messages so reading a chat never loads the files. */
export const attachment = pgTable("attachment", {
  messageId: text("message_id").primaryKey().references(() => message.id, { onDelete: "cascade" }),
  /** Encrypted. */
  name: text("name").notNull(),
  type: text("type").notNull(),
  size: integer("size").notNull(),
  /** Encrypted. */
  data: bytes("data").notNull(),
});

/** One report per session, written by the psychiatrist for the client. */
export const report = pgTable("report", {
  bookingId: text("booking_id").primaryKey().references(() => booking.id),
  /** Encrypted. */
  body: text("body").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

export const webhookEvent = pgTable("webhook_event", {
  provider: text("provider").notNull(),
  eventId: text("event_id").notNull(),
  receivedAt: ts("received_at").notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.provider, t.eventId] })]);

/** People who asked to try the phone apps. One row per person and phone. */
export const betaSignup = pgTable("beta_signup", {
  id: id(),
  email: text("email").notNull(),
  platform: text("platform", { enum: ["ios", "android"] }).notNull(),
  country: text("country"),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("beta_signup_idx").on(t.email, t.platform)]);

export const auditLog = pgTable("audit_log", {
  id: id(),
  actorId: text("actor_id").notNull(),
  action: text("action").notNull(),
  target: text("target").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
}, (t) => [index("audit_target_idx").on(t.target)]);
