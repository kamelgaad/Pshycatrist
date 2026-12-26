import "server-only";
import { and, arrayContains, count, desc, eq, gt, inArray, isNull, lt, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { FREE_CANCEL_HOURS, HOLD_MINUTES, JOIN_EARLY_MINUTES, JOIN_LATE_MINUTES, SESSION_MINUTES } from "./brand";
import { seal } from "./crypto";
import { db, schema } from "./db";
import { sendEmail, trySendEmail } from "./email";
import { log } from "./log";
import { activeProvider, providerById } from "./payments";
import type { PaidEvent } from "./payments/types";
import { marketFor, type Mode } from "./pricing";
import { generateSlots } from "./slots";

const { booking, payment, psychiatrist, availability, user } = schema;
const MIN = 60_000;
const live = ["held", "confirmed"] as const;

export class BookingError extends Error {}

/** Postgres error code, whichever driver raised it. */
function pgCode(err: unknown): string | undefined {
  for (let e = err as { code?: string; cause?: unknown } | undefined; e; e = e.cause as typeof e) {
    if (typeof e.code === "string") return e.code;
  }
}
const OVERLAP = "23P01";

export async function openSlots(psychiatristIds: string[], days = 14, now = new Date()): Promise<Map<string, Date[]>> {
  if (!psychiatristIds.length) return new Map();
  const [people, windows, busy] = await Promise.all([
    db.select({ id: psychiatrist.id, timeZone: psychiatrist.timeZone }).from(psychiatrist).where(inArray(psychiatrist.id, psychiatristIds)),
    db.select().from(availability).where(inArray(availability.psychiatristId, psychiatristIds)),
    db.select().from(booking).where(and(
      inArray(booking.psychiatristId, psychiatristIds), inArray(booking.status, [...live]), gt(booking.endsAt, now),
    )),
  ]);
  return new Map(people.map((p) => [p.id, generateSlots({
    windows: windows.filter((w) => w.psychiatristId === p.id),
    busy: busy.filter((b) => b.psychiatristId === p.id && (b.status === "confirmed" || b.holdExpiresAt > now)),
    timeZone: p.timeZone, now, days,
  })]));
}

type Need = { country: string | null; mode: Mode; language?: string; clientId?: string };

/** Everyone who may take this session. Clients never pick from this list. */
const eligible = ({ country, mode, language, clientId }: Need) => db.select().from(psychiatrist).where(and(
  eq(psychiatrist.status, "approved"), arrayContains(psychiatrist.countries, [country ?? ""]), arrayContains(psychiatrist.modes, [mode]),
  language ? arrayContains(psychiatrist.languages, [language]) : undefined,
  clientId ? ne(psychiatrist.userId, clientId) : undefined,
));

/** Times when at least one suitable psychiatrist is free, and the languages on offer. */
export async function openTimes(need: Need) {
  const people = await eligible({ ...need, language: undefined });
  const fits = people.filter((p) => !need.language || p.languages.includes(need.language));
  const times = new Set([...(await openSlots(fits.map((p) => p.id))).values()].flat().map((d) => d.getTime()));
  return { times: [...times].sort((a, b) => a - b).map((t) => new Date(t)), languages: [...new Set(people.flatMap((p) => p.languages))].sort() };
}

export async function lastPsychiatrist(clientId: string) {
  return (await db.query.booking.findFirst({
    where: and(eq(booking.clientId, clientId), eq(booking.status, "confirmed")), orderBy: desc(booking.startsAt),
  }))?.psychiatristId;
}

/**
 * Who should take this session, best first: the psychiatrist this client already
 * sees, unless they asked for someone new, then whoever has the fewest bookings.
 */
async function rank(need: Need & { clientId: string }, startsAt: Date, someoneNew: boolean) {
  const people = await eligible(need);
  const ids = people.map((p) => p.id);
  const [slots, last, load] = await Promise.all([
    openSlots(ids), lastPsychiatrist(need.clientId),
    ids.length ? db.select({ id: booking.psychiatristId, n: count() }).from(booking)
      .where(and(inArray(booking.psychiatristId, ids), inArray(booking.status, [...live]), gt(booking.startsAt, new Date()))).groupBy(booking.psychiatristId) : [],
  ]);
  const score = (id: string) => (id === last ? (someoneNew ? Infinity : -1) : load.find((l) => l.id === id)?.n ?? 0);
  return people.filter((p) => slots.get(p.id)?.some((t) => t.getTime() === startsAt.getTime()))
    .filter((p) => !(someoneNew && p.id === last)).sort((a, b) => score(a.id) - score(b.id));
}

export async function createBooking(input: {
  client: { id: string; name: string; email: string };
  startsAt: Date; mode: Mode; language?: string; someoneNew?: boolean; note?: string; country: string | null;
}): Promise<{ bookingId: string; url: string }> {
  const { client, startsAt, mode, country } = input;
  const market = marketFor(country);
  if (!market || !country) throw new BookingError("We're not in your country yet.");
  const amountMinor = market.minor[mode];
  const endsAt = new Date(startsAt.getTime() + SESSION_MINUTES * MIN);
  const now = new Date();
  const matches = await rank({ country, mode, language: input.language, clientId: client.id }, startsAt, !!input.someoneNew);

  const provider = activeProvider();
  const id = crypto.randomUUID();
  const holdExpiresAt = new Date(now.getTime() + HOLD_MINUTES * MIN);
  const hold = (psychiatristId: string) => db.transaction(async (tx) => {
    // One booking attempt per client at a time, so these limits can't be raced.
    await tx.execute(sql`select 1 from ${user} where ${user.id} = ${client.id} for update`);
    await tx.update(booking).set({ status: "expired" }).where(and(
      or(eq(booking.psychiatristId, psychiatristId), eq(booking.clientId, client.id)), eq(booking.status, "held"), lt(booking.holdExpiresAt, now)));
    const mine = await tx.select().from(booking).where(and(eq(booking.clientId, client.id), inArray(booking.status, [...live]), gt(booking.endsAt, now)));
    if (mine.some((b) => b.startsAt < endsAt && b.endsAt > startsAt)) throw new BookingError("You already have a session at that time.");
    if (mine.filter((b) => b.status === "held").length >= 2) throw new BookingError(`You have two bookings waiting for payment. Pay for one, or give them ${HOLD_MINUTES} minutes to clear.`);
    await tx.insert(booking).values({
      id, clientId: client.id, psychiatristId, startsAt, endsAt, mode, holdExpiresAt,
      country, currency: market.currency, amountMinor, consentAt: now, note: input.note ? seal(input.note, id) : null,
    });
    await tx.insert(payment).values({ bookingId: id, provider: provider.id, currency: market.currency, amountMinor });
  });
  let held = false;
  for (const match of matches) {
    try { await hold(match.id); held = true; break; }
    catch (err) { if (pgCode(err) !== OVERLAP) throw err; } // Just taken: try the next person.
  }
  if (!held) throw new BookingError("That time isn't free any more. You haven't been charged. Please pick another.");

  try {
    const checkout = await provider.createCheckout({
      bookingId: id, amountMinor, currency: market.currency, country,
      customer: { name: client.name, email: client.email },
      returnUrl: `${process.env.APP_URL}/sessions/${id}`, expiresAt: holdExpiresAt,
    });
    await db.update(payment).set({ checkoutId: checkout.checkoutId, checkoutUrl: checkout.url }).where(eq(payment.bookingId, id));
    return { bookingId: id, url: provider.inline ? `/pay/${id}` : checkout.url };
  } catch (err) {
    log.error({ err, bookingId: id }, "checkout creation failed");
    await db.update(booking).set({ status: "expired" }).where(eq(booking.id, id));
    throw new BookingError("We couldn't open the payment page. You haven't been charged. Please try again.");
  }
}

/** Applies a verified payment. Safe to run twice for the same event. */
export async function settlePayment(providerId: string, e: PaidEvent): Promise<void> {
  const outcome = await db.transaction(async (tx) => {
    const fresh = await tx.insert(schema.webhookEvent).values({ provider: providerId, eventId: e.eventId }).onConflictDoNothing().returning();
    if (!fresh.length) return "duplicate" as const;
    const [b] = await tx.select().from(booking).where(eq(booking.id, e.bookingId)).for("update");
    const [p] = await tx.select().from(payment).where(eq(payment.bookingId, e.bookingId)).for("update");
    if (!b || !p || p.provider !== providerId) return "unknown" as const;
    if (p.status !== "pending") return "duplicate" as const;

    const paid = { providerPaymentId: e.providerPaymentId, updatedAt: new Date() };
    const refundDue = async (refundReason: string) => {
      await tx.update(payment).set({ ...paid, status: "refund_due", refundReason }).where(eq(payment.id, p.id));
      return "refund" as const;
    };
    if (e.currency !== p.currency || e.amountMinor < p.amountMinor) return refundDue("amount mismatch");
    if (b.status === "cancelled" || b.startsAt <= new Date()) return refundDue("paid too late");
    try {
      // Paid after the hold lapsed: take the slot back if it is still free.
      await tx.transaction((sp) => sp.update(booking).set({ status: "confirmed" }).where(eq(booking.id, b.id)));
    } catch (err) {
      if (pgCode(err) === OVERLAP) return refundDue("slot taken after hold expired");
      throw err;
    }
    await tx.update(payment).set({ ...paid, status: "paid" }).where(eq(payment.id, p.id));
    return "confirmed" as const;
  });
  log.info({ outcome, bookingId: e.bookingId, provider: providerId }, "payment settled");
  if (outcome === "refund") await runRefund(e.bookingId);
  if (outcome === "confirmed") await notifyConfirmed(e.bookingId);
}

/** Sends a refund that is due. If the provider is down it stays due and the cron job retries. */
export async function runRefund(bookingId: string) {
  const p = await db.query.payment.findFirst({ where: and(eq(payment.bookingId, bookingId), eq(payment.status, "refund_due")) });
  if (!p?.providerPaymentId) return;
  try {
    await providerById(p.provider).refund(p.providerPaymentId, `refund-${bookingId}`);
    await db.update(payment).set({ status: "refunded", updatedAt: new Date() }).where(eq(payment.id, p.id));
  } catch (err) { log.error({ err, bookingId }, "refund failed, will retry"); }
}

export async function cancelBooking(bookingId: string, viewer: { id: string; practiceId: string | null }) {
  const refund = await db.transaction(async (tx) => {
    const [b] = await tx.select().from(booking).where(eq(booking.id, bookingId)).for("update");
    const isClient = b?.clientId === viewer.id;
    if (!b || (!isClient && b.psychiatristId !== viewer.practiceId)) throw new BookingError("We can't find that session.");
    if (b.status !== "confirmed" || b.startsAt <= new Date()) throw new BookingError("This session has already started or was cancelled before.");
    const due = !isClient || canCancelFree(b);
    await tx.update(booking).set({ status: "cancelled", cancelledBy: viewer.id }).where(eq(booking.id, b.id));
    await tx.insert(schema.auditLog).values({ actorId: viewer.id, action: "booking.cancel", target: b.id });
    if (due) await tx.update(payment).set({ status: "refund_due", refundReason: "cancelled", updatedAt: new Date() }).where(eq(payment.bookingId, b.id));
    return due;
  });
  if (refund) await runRefund(bookingId);
  const people = await participants(bookingId);
  if (people) for (const to of [people.clientEmail, people.doctorEmail]) {
    const next = to === people.clientEmail ? "You can book another time whenever you're ready" : "See your sessions";
    await trySendEmail(to, "Your session was cancelled", `This session won't go ahead: ${when(people.b.startsAt, to === people.clientEmail ? "UTC" : people.doctorZone)}.${refund ? ` The full payment is being refunded.${to === people.clientEmail ? " Banks can take several days to show it." : ""}` : ""}\n\n${next}:\n${process.env.APP_URL}/${to === people.clientEmail ? "book" : "sessions"}`);
  }
}

async function participants(bookingId: string) {
  const [row] = await db.select({ b: booking, clientEmail: user.email, doctorUserId: psychiatrist.userId, doctorZone: psychiatrist.timeZone })
    .from(booking).innerJoin(user, eq(user.id, booking.clientId)).innerJoin(psychiatrist, eq(psychiatrist.id, booking.psychiatristId))
    .where(eq(booking.id, bookingId));
  if (!row) return null;
  const doctor = await db.query.user.findFirst({ where: eq(user.id, row.doctorUserId) });
  return { ...row, doctorEmail: doctor!.email };
}

const when = (d: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone }).format(d) + ` (${timeZone})`;

async function notifyConfirmed(bookingId: string) {
  const p = await participants(bookingId);
  if (!p) return;
  const link = `${process.env.APP_URL}/sessions/${bookingId}`;
  await trySendEmail(p.clientEmail, "Your session is booked", `Your session is booked for ${when(p.b.startsAt, "UTC")}.\n\nSee it in your own time zone, and join from here:\n${link}\n\nYou don't need to prepare anything.${canCancelFree(p.b) ? ` If your plans change, cancel ${FREE_CANCEL_HOURS} hours or more before and you get all your money back.` : ""}`);
  await trySendEmail(p.doctorEmail, "New session booked", `You have a new session on ${when(p.b.startsAt, p.doctorZone)}.\n${link}`);
}

/** Sessions from this moment on can still be cancelled for a full refund. */
export const refundableFrom = () => Date.now() + FREE_CANCEL_HOURS * 60 * MIN;
export const canCancelFree = (b: { startsAt: Date }) => b.startsAt.getTime() - Date.now() >= FREE_CANCEL_HOURS * 60 * MIN;

export type Access = "early" | "open" | "ended";
export function sessionAccess(b: { startsAt: Date; endsAt: Date }, now = Date.now()): Access {
  if (now < b.startsAt.getTime() - JOIN_EARLY_MINUTES * MIN) return "early";
  return now <= b.endsAt.getTime() + JOIN_LATE_MINUTES * MIN ? "open" : "ended";
}

/** The booking, only if this viewer is one of its two participants. Admins get nothing. */
export async function bookingFor(bookingId: string, viewerId: string) {
  const [row] = await db.select({
    booking, payment,
    doctor: { id: psychiatrist.id, userId: psychiatrist.userId, name: psychiatrist.name, bio: psychiatrist.bio,
      qualifications: psychiatrist.qualifications, council: psychiatrist.council, registrationNumber: psychiatrist.registrationNumber },
    client: { id: user.id, name: user.name, email: user.email },
  }).from(booking)
    .innerJoin(psychiatrist, eq(psychiatrist.id, booking.psychiatristId))
    .innerJoin(user, eq(user.id, booking.clientId))
    .innerJoin(payment, eq(payment.bookingId, booking.id))
    .where(eq(booking.id, bookingId));
  if (!row) return null;
  const role = row.client.id === viewerId ? "client" as const : row.doctor.userId === viewerId ? "psychiatrist" as const : null;
  if (!role || (role === "psychiatrist" && row.booking.status === "held")) return null;
  return { ...row, role };
}

/** Run every few minutes: lapse holds, retry refunds, send reminders. */
export async function sweep(now = new Date()) {
  const expired = await db.update(booking).set({ status: "expired" })
    .where(and(eq(booking.status, "held"), lt(booking.holdExpiresAt, now))).returning({ id: booking.id });
  const due = await db.select({ id: payment.bookingId }).from(payment).where(eq(payment.status, "refund_due")).limit(50);
  for (const d of due) await runRefund(d.id);
  // Claim before sending, so overlapping runs never send two reminders.
  const claimed = await db.update(booking).set({ reminderSentAt: now }).where(and(
    eq(booking.status, "confirmed"), isNull(booking.reminderSentAt), gt(booking.startsAt, now),
    lte(booking.startsAt, new Date(now.getTime() + 60 * MIN)))).returning({ id: booking.id });
  for (const { id } of claimed) {
    const p = await participants(id);
    if (!p) continue;
    for (const to of [p.clientEmail, p.doctorEmail]) {
      await sendEmail(to, "Your session starts within the hour", `The room opens ${JOIN_EARLY_MINUTES} minutes before the start. Join here:\n${process.env.APP_URL}/sessions/${id}${to === p.clientEmail ? "\n\nIf you can, find a spot where nobody will overhear you." : ""}`)
        .catch((err) => log.error({ err, bookingId: id }, "reminder failed"));
    }
  }
  return { expired: expired.length, refunds: due.length, reminders: claimed.length };
}

/** The latest 200 sessions, newest first. */
export const listFor = (where: SQL | undefined) =>
  db.select({ booking, doctorName: psychiatrist.name, clientName: user.name, payment: payment.status, reportAt: schema.report.updatedAt }).from(booking)
    .leftJoin(schema.report, eq(schema.report.bookingId, booking.id))
    .innerJoin(psychiatrist, eq(psychiatrist.id, booking.psychiatristId))
    .innerJoin(user, eq(user.id, booking.clientId))
    .innerJoin(payment, eq(payment.bookingId, booking.id))
    .where(where).orderBy(desc(booking.startsAt)).limit(200);
