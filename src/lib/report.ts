import "server-only";
import { eq } from "drizzle-orm";
import { open, seal } from "./crypto";
import { db, schema } from "./db";
import { trySendEmail } from "./email";

/** What a psychiatrist writes after a session. Only the two people in it can read it. */
export type Report = { summary: string; plan: string; next: string };

export async function reportFor(bookingId: string): Promise<(Report & { at: Date }) | null> {
  const row = await db.query.report.findFirst({ where: eq(schema.report.bookingId, bookingId) });
  return row ? { ...(JSON.parse(open(row.body, bookingId)) as Report), at: row.updatedAt } : null;
}

/** Saves the report. The caller has checked that this is the session's psychiatrist. */
export async function saveReport(bookingId: string, authorId: string, clientEmail: string, body: Report) {
  const sealed = seal(JSON.stringify(body), bookingId), now = new Date();
  const first = await db.transaction(async (tx) => {
    const added = await tx.insert(schema.report).values({ bookingId, body: sealed, updatedAt: now }).onConflictDoNothing().returning();
    if (!added.length) await tx.update(schema.report).set({ body: sealed, updatedAt: now }).where(eq(schema.report.bookingId, bookingId));
    await tx.insert(schema.auditLog).values({ actorId: authorId, action: added.length ? "report.write" : "report.change", target: bookingId });
    return added.length > 0;
  });
  if (first) await trySendEmail(clientEmail, "There's something new in your account", `Something from your last session is ready to read. Sign in to see it:\n${process.env.APP_URL}/sessions/${bookingId}`);
}
