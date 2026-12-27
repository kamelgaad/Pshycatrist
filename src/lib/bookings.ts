import "server-only";
import { and, arrayContains, asc, desc, eq, gt, inArray, isNotNull, isNull, lt, lte, ne, sql, type SQL } from "drizzle-orm";
import { ASSIGN_BY_MINUTES, BOOKING_LEAD_MINUTES, FREE_CANCEL_HOURS, HOLD_MINUTES, JOIN_EARLY_MINUTES, JOIN_LATE_MINUTES, SESSION_MINUTES } from "./brand";
import { admins } from "./admins";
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

const everyHour = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, startMinute: 0, endMinute: 1440 }));
/** Any hour in the next two weeks. Nobody has to be free: the team finds a psychiatrist after the booking. */
export const openTimes = (country: string | null, now = new Date()) =>
  generateSlots({ windows: everyHour, busy: [], timeZone: country === "IN" ? "Asia/Kolkata" : "UTC", now, days: 14 });

/** Languages our psychiatrists in this country speak. */
export async function languagesIn(country: string | null) {
  const rows = await db.select({ l: psychiatrist.languages }).from(psychiatrist).where(and(eq(psychiatrist.status, "approved"), arrayContains(psychiatrist.countries, [country ?? ""])));
  return [...new Set(rows.flatMap((r) => r.l))].sort();
}

export async function lastPsychiatrist(clientId: string) {
  return (await db.query.booking.findFirst({
    where: and(eq(booking.clientId, clientId), eq(booking.status, "confirmed")), orderBy: desc(booking.startsAt),
  }))?.psychiatristId;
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
  if (!openTimes(country, now).some((t) => t.getTime() === startsAt.getTime())) throw new BookingError("That time isn't free any more. You haven't been charged. Please pick another.");

  const provider = activeProvider();
  const id = crypto.randomUUID();
  const holdExpiresAt = new Date(now.getTime() + HOLD_MINUTES * MIN);
  await db.transaction(async (tx) => {
    // One booking attempt per client at a time, so these limits can't be raced.
    await tx.execute(sql`select 1 from ${user} where ${user.id} = ${client.id} for update`);
    await tx.update(booking).set({ status: "expired" }).where(and(
      eq(booking.clientId, client.id), eq(booking.status, "held"), lt(booking.holdExpiresAt, now)));
    const mine = await tx.select().from(booking).where(and(eq(booking.clientId, client.id), inArray(booking.status, [...live]), gt(booking.endsAt, now)));
    if (mine.some((b) => b.startsAt < endsAt && b.endsAt > startsAt)) throw new BookingError("You already have a session at that time.");
    if (mine.filter((b) => b.status === "held").length >= 2) throw new BookingError(`You have two bookings waiting for payment. Pay for one, or give them ${HOLD_MINUTES} minutes to clear.`);
    await tx.insert(booking).values({
      id, clientId: client.id, startsAt, endsAt, mode, holdExpiresAt,
      country, currency: market.currency, amountMinor, language: input.language, someoneNew: !!input.someoneNew, consentAt: now, note: input.note ? seal(input.note, id) : null,
    });
    await tx.insert(payment).values({ bookingId: id, provider: provider.id, currency: market.currency, amountMinor });
  });

  try {
    const checkout = await provider.createCheckout({
      bookingId: id, mode, amountMinor, currency: market.currency, country,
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
    // Paid after the hold lapsed: fine, unless they have booked that time again since.
    if (b.status !== "held" && await tx.$count(booking, and(ne(booking.id, b.id), eq(booking.clientId, b.clientId), inArray(booking.status, [...live]),
      lt(booking.startsAt, b.endsAt), gt(booking.endsAt, b.startsAt)))) return refundDue("booked again");
    await tx.update(booking).set({ status: "confirmed" }).where(eq(booking.id, b.id));
    await tx.update(payment).set({ ...paid, status: "paid" }).where(eq(payment.id, p.id));
    return "confirmed" as const;
  });
  log.info({ outcome, bookingId: e.bookingId, provider: providerId }, "payment settled");
  if (outcome === "refund") await runRefund(e.bookingId);
  if (outcome === "confirmed") await notifyConfirmed(e.bookingId);
}

const lastCheck = new Map<string, number>();
/** Asks the payment company whether a waiting booking was paid, in case its message got lost. At most once every 10 seconds per booking. */
export async function checkPayment(bookingId: string): Promise<void> {
  const now = Date.now();
  for (const [id, at] of lastCheck) if (now - at >= 10_000) lastCheck.delete(id);
  if (lastCheck.has(bookingId)) return;
  lastCheck.set(bookingId, now);
  try {
    const p = await db.query.payment.findFirst({ where: and(eq(payment.bookingId, bookingId), eq(payment.status, "pending")) });
    if (!p?.checkoutId) return;
    const found = await providerById(p.provider).findPayment?.(p.checkoutId);
    if (found?.bookingId === bookingId) await settlePayment(p.provider, found);
  } catch (err) { log.error({ err, bookingId }, "payment check failed, will retry"); }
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
    if (!b || (!isClient && (!viewer.practiceId || b.psychiatristId !== viewer.practiceId))) throw new BookingError("We can't find that session.");
    if (b.status !== "confirmed" || b.startsAt <= new Date()) throw new BookingError("This session has already started or was cancelled before.");
    const due = !isClient || refundable(b);
    await tx.update(booking).set({ status: "cancelled", cancelledBy: viewer.id }).where(eq(booking.id, b.id));
    await tx.insert(schema.auditLog).values({ actorId: viewer.id, action: "booking.cancel", target: b.id });
    if (due) await tx.update(payment).set({ status: "refund_due", refundReason: "cancelled", updatedAt: new Date() }).where(eq(payment.bookingId, b.id));
    return due;
  });
  if (refund) await runRefund(bookingId);
  const people = await participants(bookingId);
  if (people) for (const to of people.emails) {
    const next = to === people.clientEmail ? "You can book another time whenever you're ready" : "See your sessions";
    await trySendEmail(to, "Your session was cancelled", `This session won't go ahead: ${when(people.b.startsAt, to === people.clientEmail ? "UTC" : people.doctorZone!)}.${refund ? ` The full payment is being refunded.${to === people.clientEmail ? " Banks can take several days to show it." : ""}` : ""}\n\n${next}:\n${process.env.APP_URL}/${to === people.clientEmail ? "book" : "sessions"}`);
  }
}

async function participants(bookingId: string) {
  const [row] = await db.select({ b: booking, clientEmail: user.email, doctorUserId: psychiatrist.userId, doctorZone: psychiatrist.timeZone })
    .from(booking).innerJoin(user, eq(user.id, booking.clientId)).leftJoin(psychiatrist, eq(psychiatrist.id, booking.psychiatristId))
    .where(eq(booking.id, bookingId));
  if (!row) return null;
  const doctor = row.doctorUserId ? await db.query.user.findFirst({ where: eq(user.id, row.doctorUserId) }) : undefined;
  return { ...row, emails: doctor ? [row.clientEmail, doctor.email] : [row.clientEmail] };
}

const when = (d: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone }).format(d) + ` (${timeZone})`;

async function notifyConfirmed(bookingId: string) {
  const p = await participants(bookingId);
  if (!p) return;
  const link = `${process.env.APP_URL}/sessions/${bookingId}`;
  await trySendEmail(p.clientEmail, "Your session is booked", `Your session is booked for ${when(p.b.startsAt, "UTC")}.\n\nWe're choosing who you'll meet, and we'll email you as soon as that's set. See your session in your own time zone:\n${link}\n\nYou don't need to prepare anything.${canCancelFree(p.b) ? ` If your plans change, cancel ${FREE_CANCEL_HOURS} hours or more before and you get all your money back.` : ""}`);
  for (const to of admins()) await trySendEmail(to, "A new session needs a psychiatrist", `Someone booked ${when(p.b.startsAt, "Asia/Kolkata")}. Choose who takes it:\n${process.env.APP_URL}/admin\n\nIf nobody is chosen ${ASSIGN_BY_MINUTES} minutes before the start, it's cancelled and refunded.`);
}

/** Paid sessions still to come, soonest first, and who could take each one. For the team only. */
export async function toAssign(now = new Date()) {
  const [rows, people] = await Promise.all([
    db.select({ b: booking }).from(booking).innerJoin(payment, eq(payment.bookingId, booking.id))
      .where(and(eq(booking.status, "confirmed"), eq(payment.status, "paid"), gt(booking.startsAt, now))).orderBy(asc(booking.startsAt)).limit(200),
    db.select().from(psychiatrist).where(eq(psychiatrist.status, "approved")),
  ]);
  const ids = people.map((p) => p.id), clients = [...new Set(rows.map((r) => r.b.clientId))];
  const [hours, busy, before] = await Promise.all([
    openSlots(ids, 15, new Date(now.getTime() - BOOKING_LEAD_MINUTES * MIN)),
    ids.length ? db.select().from(booking).where(and(inArray(booking.psychiatristId, ids), inArray(booking.status, [...live]), gt(booking.endsAt, now))) : [],
    clients.length ? db.select({ clientId: booking.clientId, id: booking.psychiatristId }).from(booking)
      .where(and(inArray(booking.clientId, clients), eq(booking.status, "confirmed"), lt(booking.endsAt, now))) : [],
  ]);
  return rows.map(({ b }) => {
    const seen = new Set(before.filter((x) => x.clientId === b.clientId).map((x) => x.id));
    const choices = people.filter((p) => p.countries.includes(b.country) && p.modes.includes(b.mode) && p.userId !== b.clientId
      && !busy.some((x) => x.id !== b.id && x.psychiatristId === p.id && x.startsAt < b.endsAt && x.endsAt > b.startsAt)).map((p) => {
      const inHours = !!hours.get(p.id)?.some((t) => t.getTime() === b.startsAt.getTime()), speaks = !b.language || p.languages.includes(b.language), known = seen.has(p.id);
      const notes = [known && "they've met before", !speaks && `doesn't speak ${b.language}`, !inHours && p.id !== b.psychiatristId && "outside their hours"].filter(Boolean);
      return { id: p.id, label: `${p.name}${notes.length ? ` (${notes.join(", ")})` : ""}`, score: (speaks ? 4 : 0) + (inHours ? 2 : 0) + (known ? (b.someoneNew ? -3 : 1) : 0) };
    }).sort((x, y) => y.score - x.score);
    return { id: b.id, startsAt: b.startsAt, mode: b.mode, country: b.country, language: b.language, someoneNew: b.someoneNew,
      psychiatristId: b.psychiatristId, name: people.find((p) => p.id === b.psychiatristId)?.name, choices };
  });
}

/** Gives a paid session to a psychiatrist, or moves it to another one. The caller has checked that this is the team. */
export async function assign(bookingId: string, psychiatristId: string, actorId: string) {
  let before: string | null = null;
  try {
    await db.transaction(async (tx) => {
      const [b] = await tx.select().from(booking).where(eq(booking.id, bookingId)).for("update");
      const [p] = await tx.select().from(psychiatrist).where(eq(psychiatrist.id, psychiatristId));
      if (!b || b.status !== "confirmed" || b.startsAt <= new Date()) throw new BookingError("This session was cancelled or has already started.");
      if (!p || p.status !== "approved" || !p.countries.includes(b.country) || !p.modes.includes(b.mode) || p.userId === b.clientId) throw new BookingError("This psychiatrist can't take this session.");
      if (b.psychiatristId === p.id) throw new BookingError("They already have this session.");
      before = b.psychiatristId;
      await tx.update(booking).set({ psychiatristId: p.id }).where(eq(booking.id, b.id));
      await tx.insert(schema.auditLog).values({ actorId, action: "booking.assign", target: b.id });
    });
  } catch (err) {
    if (pgCode(err) === OVERLAP) throw new BookingError("They already have another session then.");
    throw err;
  }
  const p = await participants(bookingId);
  if (!p) return;
  const link = `${process.env.APP_URL}/sessions/${bookingId}`, [clientEmail, doctorEmail] = p.emails;
  await trySendEmail(clientEmail, before ? "A change to your session" : "Your session is all set", `${before ? "Someone else will be with you" : "We've found the right person for you"} on ${when(p.b.startsAt, "UTC")}. See who you'll meet, and join from here:\n${link}`);
  await trySendEmail(doctorEmail, "New session booked", `You have a new session on ${when(p.b.startsAt, p.doctorZone!)}.\n${link}`);
  if (before) {
    const [old] = await db.select({ email: user.email, zone: psychiatrist.timeZone }).from(psychiatrist).innerJoin(user, eq(user.id, psychiatrist.userId)).where(eq(psychiatrist.id, before));
    if (old) await trySendEmail(old.email, "A session was moved", `Someone else is taking your session on ${when(p.b.startsAt, old.zone)}. You don't need to do anything.`);
  }
}

/** Nobody could take these in time, so the client gets everything back. */
async function giveUp(now: Date) {
  const late = await db.transaction(async (tx) => {
    const rows = await tx.update(booking).set({ status: "cancelled" }).where(and(eq(booking.status, "confirmed"), isNull(booking.psychiatristId),
      lte(booking.startsAt, new Date(now.getTime() + ASSIGN_BY_MINUTES * MIN)))).returning({ id: booking.id, startsAt: booking.startsAt });
    if (rows.length) await tx.update(payment).set({ status: "refund_due", refundReason: "nobody free", updatedAt: now }).where(inArray(payment.bookingId, rows.map((r) => r.id)));
    return rows;
  });
  for (const { id, startsAt } of late) {
    const p = await participants(id);
    if (p) await trySendEmail(p.clientEmail, "We're sorry, your session can't go ahead", `We couldn't find someone for ${when(startsAt, "UTC")}. That's on us. The full payment is being refunded. Banks can take several days to show it.\n\nYou can book another time whenever you're ready:\n${process.env.APP_URL}/book`);
  }
  return late.length;
}

/** Sessions from this moment on can still be cancelled for a full refund. */
export const refundableFrom = () => Date.now() + FREE_CANCEL_HOURS * 60 * MIN;
export const canCancelFree = (b: { startsAt: Date }) => b.startsAt.getTime() - Date.now() >= FREE_CANCEL_HOURS * 60 * MIN;

/** Free until the usual limit, and at any time while nobody has been given the session. */
export const refundable = (b: { startsAt: Date; psychiatristId: string | null }) => !b.psychiatristId || canCancelFree(b);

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
    .leftJoin(psychiatrist, eq(psychiatrist.id, booking.psychiatristId))
    .innerJoin(user, eq(user.id, booking.clientId))
    .innerJoin(payment, eq(payment.bookingId, booking.id))
    .where(eq(booking.id, bookingId));
  if (!row) return null;
  const role = row.client.id === viewerId ? "client" as const : row.doctor?.userId === viewerId ? "psychiatrist" as const : null;
  if (!role || (role === "psychiatrist" && row.booking.status === "held")) return null;
  return { ...row, role };
}

/** Run every few minutes: lapse holds, let go of sessions nobody took, retry refunds, send reminders. */
export async function sweep(now = new Date()) {
  // Paid, but the message about it never came. Checkouts stay open for a day. Random, so a long list can't hide anyone.
  const waiting = await db.select({ id: payment.bookingId }).from(payment)
    .where(and(eq(payment.status, "pending"), isNotNull(payment.checkoutId), gt(payment.createdAt, new Date(now.getTime() - 25 * 60 * MIN)), lt(payment.createdAt, new Date(now.getTime() - 2 * MIN))))
    .orderBy(sql`random()`).limit(50);
  for (const w of waiting) await checkPayment(w.id);
  const expired = await db.update(booking).set({ status: "expired" })
    .where(and(eq(booking.status, "held"), lt(booking.holdExpiresAt, now))).returning({ id: booking.id });
  const unassigned = await giveUp(now);
  const due = await db.select({ id: payment.bookingId }).from(payment).where(eq(payment.status, "refund_due")).limit(50);
  for (const d of due) await runRefund(d.id);
  // Claim before sending, so overlapping runs never send two reminders.
  const claimed = await db.update(booking).set({ reminderSentAt: now }).where(and(
    eq(booking.status, "confirmed"), isNull(booking.reminderSentAt), gt(booking.startsAt, now),
    lte(booking.startsAt, new Date(now.getTime() + 60 * MIN)))).returning({ id: booking.id });
  for (const { id } of claimed) {
    const p = await participants(id);
    if (!p) continue;
    for (const to of p.emails) {
      await sendEmail(to, "Your session starts within the hour", `The room opens ${JOIN_EARLY_MINUTES} minutes before the start. Join here:\n${process.env.APP_URL}/sessions/${id}${to === p.clientEmail ? "\n\nIf you can, find a spot where nobody will overhear you." : ""}`)
        .catch((err) => log.error({ err, bookingId: id }, "reminder failed"));
    }
  }
  return { expired: expired.length, unassigned, refunds: due.length, reminders: claimed.length };
}

/** The latest 200 sessions, newest first. */
export const listFor = (where: SQL | undefined) =>
  db.select({ booking, doctorName: psychiatrist.name, clientName: user.name, payment: payment.status, reportAt: schema.report.updatedAt }).from(booking)
    .leftJoin(schema.report, eq(schema.report.bookingId, booking.id))
    .leftJoin(psychiatrist, eq(psychiatrist.id, booking.psychiatristId))
    .innerJoin(user, eq(user.id, booking.clientId))
    .innerJoin(payment, eq(payment.bookingId, booking.id))
    .where(where).orderBy(desc(booking.startsAt)).limit(200);
