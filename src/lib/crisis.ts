/** Lines answered around the clock. Shown on every page, before any booking. */
const LINES: Record<string, { name: string; number: string; emergency: string }> = {
  IN: { name: "Tele-MANAS", number: "14416", emergency: "112" },
  US: { name: "988 Suicide & Crisis Lifeline", number: "988", emergency: "911" },
  CA: { name: "9-8-8 Suicide Crisis Helpline", number: "988", emergency: "911" },
  GB: { name: "Samaritans", number: "116 123", emergency: "999" },
  IE: { name: "Samaritans", number: "116 123", emergency: "112" },
  AU: { name: "Lifeline", number: "13 11 14", emergency: "000" },
  SG: { name: "Samaritans of Singapore", number: "1767", emergency: "995" },
  AE: { name: "National mental support line", number: "800 4673", emergency: "999" },
};
export const crisisLine = (country: string | null) => (country ? LINES[country] ?? null : null);
