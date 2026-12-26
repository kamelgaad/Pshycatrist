import "server-only";
import { BRAND } from "./brand";
import { log } from "./log";

/**
 * Emails say that a session exists and when. They never say anything about why,
 * because inboxes and lock screens are shared.
 */
export async function sendEmail(to: string, subject: string, text: string) {
  const from = process.env.EMAIL_FROM;
  if (!from) {
    if (process.env.NODE_ENV === "production") throw new Error("EMAIL_FROM is not set");
    console.log(`\n[dev email] to ${to}\n  ${subject}\n  ${text.replaceAll("\n", "\n  ")}\n`);
    return;
  }
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/email/sending/send`, {
    method: "POST", signal: AbortSignal.timeout(10_000),
    headers: { authorization: `Bearer ${process.env.CLOUDFLARE_EMAIL_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ from: { address: from, name: BRAND.name }, to, subject, text }),
  });
  // The reply can repeat the address, so only the status goes in the error.
  if (!res.ok) throw new Error(`Cloudflare Email answered ${res.status}`);
}

/** For notices that must not undo the work that triggered them. */
export async function trySendEmail(...args: Parameters<typeof sendEmail>) {
  try { await sendEmail(...args); } catch (err) { log.error({ err }, "email failed"); }
}
