import "server-only";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { BRAND } from "./brand";
import { log } from "./log";

let ses: SESv2Client | undefined;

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
  ses ??= new SESv2Client({ region: process.env.AWS_REGION });
  await ses.send(new SendEmailCommand({
    FromEmailAddress: `${BRAND.name} <${from}>`,
    Destination: { ToAddresses: [to] },
    Content: { Simple: { Subject: { Data: subject }, Body: { Text: { Data: text } } } },
  }));
}

/** For notices that must not undo the work that triggered them. */
export async function trySendEmail(...args: Parameters<typeof sendEmail>) {
  try { await sendEmail(...args); } catch (err) { log.error({ err }, "email failed"); }
}
