import "server-only";
import { and, eq, gt, inArray, like, lt, ne } from "drizzle-orm";
import { auth } from "../auth";
import { sessionAccess } from "../bookings";
import { seal } from "../crypto";
import { db, schema } from "./index";

const { booking, payment, message, report, user, psychiatrist } = schema;
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
/** Fixed ids, so the "See every screen" page can link to them. */
export const DEMO = { chat: uuid(1), video: uuid(2), soon: uuid(3), paying: uuid(4), report: uuid(5), toWrite: uuid(6), older: uuid(7), cancelled: uuid(8), finding: uuid(9) };
export const DEMO_EMAIL = { client: "maya-demo@demo.test", asha: "dr-asha-demo@demo.test", nikhil: "dr-nikhil-demo@demo.test", admin: "admin@demo.test", fresh: "new-demo@demo.test" };

async function person(name: string, email: string) {
  const find = () => db.query.user.findFirst({ where: eq(user.email, email) });
  const old = await find();
  if (old) return old.id;
  await auth.api.signUpEmail({ body: { name, email, password: process.env.DEMO_PASSWORD! } });
  await db.update(user).set({ emailVerified: true }).where(eq(user.email, email));
  return (await find())!.id;
}
/** No countries, so real test bookings are never matched to them. */
async function doctor(name: string, email: string, n: number, bio: string) {
  const userId = await person(name, email), old = await db.query.psychiatrist.findFirst({ where: eq(psychiatrist.userId, userId) });
  if (old) return { id: old.id, userId };
  const [row] = await db.insert(psychiatrist).values({ userId, slug: email.split("@")[0], name, qualifications: "MD Psychiatry (demo)", council: "Demo Medical Council", registrationNumber: `DEMO-S${n}`,
    practisingSince: 2012, bio, languages: ["English", "Hindi"], focus: ["Anxiety", "Sleep"], modes: ["video", "chat"], countries: [], timeZone: "Asia/Kolkata", status: "approved" }).returning();
  await db.insert(schema.availability).values([1, 2, 3, 4, 5].map((weekday) => ({ psychiatristId: row.id, weekday, startMinute: 600, endMinute: 1080 })));
  return { id: row.id, userId };
}

/** Local only. Fills in the invented sessions and keeps the "live" ones live. Anything you typed stays. */
export async function demoSessions(startOver = false) {
  if (process.env.NODE_ENV === "production") throw new Error("Not available");
  const ids = Object.values(DEMO), now = Date.now();
  if (startOver) {
    await db.delete(message).where(inArray(message.bookingId, ids)); await db.delete(report).where(inArray(report.bookingId, ids));
    await db.delete(payment).where(inArray(payment.bookingId, ids)); await db.delete(booking).where(inArray(booking.id, ids));
  }
  const maya = await person("Maya Demo", DEMO_EMAIL.client);
  await person("New Demo", DEMO_EMAIL.fresh);
  const asha = await doctor("Dr. Asha Demo", DEMO_EMAIL.asha, 1, "Works with adults whose worry or sleep has got out of hand. Starts by listening.");
  const nikhil = await doctor("Dr. Nikhil Demo", DEMO_EMAIL.nikhil, 2, "Helps people through low mood and big changes, one small step at a time.");

  type Status = "held" | "confirmed" | "cancelled";
  async function put(id: string, psychiatristId: string | null, at: number, mode: "chat" | "video", good: (b: typeof booking.$inferSelect) => boolean, status: Status = "confirmed", note?: string) {
    const old = await db.query.booking.findFirst({ where: eq(booking.id, id) });
    if (old && good(old)) return false;
    const startsAt = new Date(at), endsAt = new Date(at + 45 * MIN), holdExpiresAt = new Date(now + 10 * MIN);
    // The database refuses overlaps, so move other invented sessions out of the way.
    if (psychiatristId && status !== "cancelled") await db.update(booking).set({ status: "cancelled" }).where(and(eq(booking.psychiatristId, psychiatristId), ne(booking.id, id), inArray(booking.status, ["held", "confirmed"]), lt(booking.startsAt, endsAt), gt(booking.endsAt, startsAt)));
    const paid = status === "held" ? "pending" as const : status === "cancelled" ? "refunded" as const : "paid" as const;
    const amountMinor = mode === "chat" ? 39900 : 69900;
    if (old) await db.update(booking).set({ startsAt, endsAt, holdExpiresAt, status }).where(eq(booking.id, id));
    else await db.insert(booking).values({ id, clientId: maya, psychiatristId, startsAt, endsAt, mode, status, holdExpiresAt, country: "IN", currency: "INR", amountMinor, consentAt: new Date(now), note: note ? seal(note, id) : null });
    await db.delete(schema.webhookEvent).where(like(schema.webhookEvent.eventId, `dev_${id}`));
    await db.insert(payment).values({ bookingId: id, provider: "dev", providerPaymentId: status === "held" ? null : `demo_${id}`, status: paid, currency: "INR", amountMinor })
      .onConflictDoUpdate({ target: payment.bookingId, set: { status: paid, providerPaymentId: status === "held" ? null : `demo_${id}` } });
    return !old;
  }
  const say = (id: string, from: number, lines: [string, string][]) => db.insert(message).values(lines.map(([senderId, text], i) => ({ bookingId: id, senderId, body: seal(text, id), createdAt: new Date(from + (i + 1) * 40_000) })));
  /** 5 pm in India on that day. */
  const fivePm = (ms: number) => Math.floor(ms / DAY) * DAY + 11.5 * HOUR;
  const any = () => true, ahead = (s: Status) => (b: typeof booking.$inferSelect) => b.status === s && sessionAccess(b) === "early";
  const live = (b: typeof booking.$inferSelect) => b.status === "confirmed" && b.startsAt.getTime() <= now && b.endsAt.getTime() - now > 10 * MIN;

  await put(DEMO.soon, asha.id, fivePm(now + 3 * DAY), "video", ahead("confirmed"), "confirmed", "I'd like to talk about sleep. It's been bad since I changed jobs.");
  await put(DEMO.finding, null, fivePm(now + 4 * DAY), "chat", ahead("confirmed"));
  await put(DEMO.paying, nikhil.id, fivePm(now + 5 * DAY), "video", (b) => b.status === "held" && b.holdExpiresAt.getTime() - now > 3 * MIN, "held");
  await put(DEMO.cancelled, nikhil.id, fivePm(now - 12 * DAY), "chat", any, "cancelled");
  for (const [id, who, days, mode, summary, plan, next] of [
    [DEMO.report, asha, 7, "chat", "You told me about the nights when your mind won't slow down, and how it began after you changed jobs. We looked at what a usual evening is like for you.", "Write down tomorrow's tasks before dinner, and keep the phone outside the bedroom.\nNote your bedtime and wake time for one week, and bring it next time.", "In two weeks"],
    [DEMO.older, nikhil, 21, "video", "This was our first talk. You wanted to know if what you feel is normal, and we went through how the last few months have been.", "Take one short walk most days, with someone if you can.", "In two weeks, or sooner if things feel heavier"],
  ] as const) if (await put(id, who.id, fivePm(now - days * DAY), mode, any)) {
    await db.insert(report).values({ bookingId: id, body: seal(JSON.stringify({ summary, plan, next }), id), updatedAt: new Date(fivePm(now - days * DAY) + HOUR) });
    if (mode === "chat") await say(id, fivePm(now - days * DAY), [[who.userId, "Hello Maya. How have you been sleeping?"], [maya, "Badly. I lie there and go through everything I didn't finish."], [who.userId, "That sounds tiring. What does a usual evening look like for you?"]]);
  }
  await put(DEMO.toWrite, asha.id, fivePm(now - 2 * DAY), "video", any);
  if (await put(DEMO.chat, asha.id, now - 5 * MIN, "chat", live)) await say(DEMO.chat, now - 5 * MIN, [[asha.userId, "Hello Maya, good to see you again. Where would you like to start?"], [maya, "I tried writing my list before dinner."], [asha.userId, "I'm glad you tried it. What did you notice?"], [maya, "I still woke up at 3, but I went back to sleep faster."]]);
  await put(DEMO.video, nikhil.id, now - 5 * MIN, "video", live);
}
