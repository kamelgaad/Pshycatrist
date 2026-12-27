/** Change it here and it changes everywhere, emails included. */
export const BRAND = {
  name: "UnsaidMind",
  tagline: "Talk to a psychiatrist online",
  supportEmail: process.env.SUPPORT_EMAIL ?? "support@unsaidmind.com",
} as const;

/** What each kind of session is like, in a line. */
export const MODES = {
  chat: { label: "Chat", line: "Type at your own pace. No camera, no voice." },
  video: { label: "Video", line: "Face to face, from wherever you feel at ease." },
} as const;

export const SESSION_MINUTES = 45;
/** Slots start every hour, which leaves the psychiatrist 15 minutes for notes. */
export const SLOT_STEP_MINUTES = 60;
/** Enough time for the team to give the session to someone. */
export const BOOKING_LEAD_MINUTES = 240;
/** A paid session that still has no psychiatrist this long before the start is cancelled and refunded. */
export const ASSIGN_BY_MINUTES = 60;
/** Start times on offer, on the visitor's own clock. */
export const DAY_HOURS = [7, 22] as const;
export const HOLD_MINUTES = 20;
export const JOIN_EARLY_MINUTES = 10;
export const JOIN_LATE_MINUTES = 15;
export const FREE_CANCEL_HOURS = 24;
