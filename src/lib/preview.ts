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

const paths = [
  ...(GOOGLE ? ["sign-in/social"] : []),
  ...(EMAIL ? ["sign-in/email", "sign-up/email", "email-otp/verify-email", "email-otp/send-verification-otp", "request-password-reset", "reset-password"] : []),
  ...(GOOGLE || EMAIL ? ["sign-out"] : []),
].map((p) => `/api/auth/${p}`);
/** The only requests a preview accepts that change something. */
export const openInPreview = (path: string) => paths.includes(path);
