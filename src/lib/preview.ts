/**
 * Online before bookings open: people can look round, but email accounts, bookings and
 * payments are closed. Set PREVIEW=1 to turn it on.
 */
export const PREVIEW = process.env.PREVIEW === "1";
/** Google sign-in appears once both keys are set, in the preview too, since it needs no email from us. */
export const GOOGLE = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
