/**
 * Online before bookings open: people can look round and make an account, but bookings and
 * payments are closed. Set PREVIEW=1 to turn it on.
 */
export const PREVIEW = process.env.PREVIEW === "1";
/** Each way to sign in opens once its keys are set, in the preview too. */
export const GOOGLE = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
/** Cloudflare Turnstile, on every form that makes or opens an email account. */
export const HUMAN_CHECK = process.env.TURNSTILE_SECRET_KEY ? process.env.TURNSTILE_SITE_KEY : undefined;
export const EMAIL = Boolean(HUMAN_CHECK && process.env.EMAIL_FROM && process.env.RESEND_API_KEY);
/** Email accounts need a confirmation email and the human check, so a preview without them only offers Google. */
export const EMAIL_ACCOUNTS = !PREVIEW || EMAIL;

/** With Dodo in test mode, the team can try booking and paying before we open. The booking route turns everyone else away. */
export const TEAM_TEST = PREVIEW && Boolean(process.env.DODO_PAYMENTS_API_KEY) && process.env.DODO_PAYMENTS_ENVIRONMENT !== "live_mode"
  && (process.env.PAYMENT_PROVIDER ?? "dodo") === "dodo";

/** What still stops real bookings while in preview. They need payments that work and emails that arrive. */
export const MISSING = [
  ...(process.env.BOOKINGS_OPEN === "1" ? [] : ["BOOKINGS_OPEN"]),
  ...(process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? ["DODO_PAYMENTS_API_KEY", "DODO_PAYMENTS_WEBHOOK_KEY", "DODO_TAX_CATEGORY"].filter((k) => !process.env[k]) : ["DODO_PAYMENTS_ENVIRONMENT"]),
  ...(EMAIL ? [] : ["RESEND_API_KEY"]),
];
/** Anyone can book. BOOKINGS_OPEN=1 allows it on the one small service, which runs live chat and video too (scripts/start.mjs). */
export const OPEN = !PREVIEW || !MISSING.length;

const paths = [
  ...(GOOGLE ? ["sign-in/social"] : []),
  ...(EMAIL ? ["sign-in/email", "sign-up/email", "email-otp/verify-email", "email-otp/send-verification-otp", "request-password-reset", "reset-password"] : []),
  ...(GOOGLE || EMAIL ? ["sign-out"] : []),
].map((p) => `/api/auth/${p}`);
/** The only requests a preview accepts that change something. */
export const openInPreview = (path: string) => paths.includes(path)
  || ((OPEN || TEAM_TEST) && path === "/api/bookings")
  || (OPEN && path.startsWith("/api/sessions/"))
  // These two check a signature or a secret themselves. The team's test payment needs the first, also with live keys.
  || (Boolean(process.env.DODO_PAYMENTS_API_KEY) && ["/api/webhooks/dodo", "/api/cron/sweep"].includes(path));
