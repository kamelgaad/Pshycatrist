import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, beforeEach, expect, it } from "vitest";
import { bookingFor, openTimes, cancelBooking, createBooking, openSlots, settlePayment, sweep } from "@/lib/bookings";
import { db, schema } from "@/lib/db";

// Runs against a real Postgres in memory, with the real migrations.
const client = (n: number) => ({ id: `c${n}`, name: `Client ${n}`, email: `c${n}@demo.test` });
beforeAll(async () => {
  await migrate(db as never, { migrationsFolder: "drizzle" });
  await db.insert(schema.user).values([client(1), client(2), { id: "d", name: "Doc", email: "d@demo.test" }]);
  await db.insert(schema.psychiatrist).values({
    id: "doc", userId: "d", slug: "doc", name: "Doc", qualifications: "x", council: "x", registrationNumber: "1", practisingSince: 2000,
    bio: "x", languages: ["English"], focus: ["Sleep"], modes: ["video", "chat"], countries: ["IN"], timeZone: "Asia/Kolkata", status: "approved",
  });
  await db.insert(schema.availability).values([0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ psychiatristId: "doc", weekday, startMinute: 0, endMinute: 1440 })));
});
beforeEach(async () => { for (const t of [schema.payment, schema.booking, schema.webhookEvent]) await db.delete(t); });

const slots = async () => (await openSlots(["doc"])).get("doc")!;
const book = (n: number, startsAt: Date, country = "IN", over: Partial<Parameters<typeof createBooking>[0]> = {}) => createBooking({ client: client(n), startsAt, mode: "chat", country, note: "secret", ...over });
const paid = (bookingId: string, over = {}) => settlePayment("dev", { eventId: `e-${bookingId}`, bookingId, providerPaymentId: `p-${bookingId}`, amountMinor: 39900, currency: "INR", ...over });
const state = async (id: string) => {
  const [b] = await db.select().from(schema.booking).where(eq(schema.booking.id, id));
  const [p] = await db.select().from(schema.payment).where(eq(schema.payment.bookingId, id));
  return [b.status, p.status];
};

it("lets only one of two people have the same time", async () => {
  const at = (await slots())[5];
  const r = await Promise.allSettled([book(1, at), book(2, at)]);
  expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  expect(await slots()).not.toContainEqual(at);
});
it("confirms once when the payment message arrives twice", async () => {
  const { bookingId } = await book(1, (await slots())[5]);
  await paid(bookingId); await paid(bookingId);
  expect(await state(bookingId)).toEqual(["confirmed", "paid"]);
});
it("refunds a short payment and doesn't confirm", async () => {
  const { bookingId } = await book(1, (await slots())[5]);
  await paid(bookingId, { amountMinor: 100 });
  expect(await state(bookingId)).toEqual(["held", "refunded"]);
});
it("refunds a late payment when someone else has the time", async () => {
  const at = (await slots())[5];
  const a = await book(1, at);
  await db.update(schema.booking).set({ holdExpiresAt: new Date(0) }).where(eq(schema.booking.id, a.bookingId));
  const b = await book(2, at);
  await paid(b.bookingId); await paid(a.bookingId);
  expect(await state(b.bookingId)).toEqual(["confirmed", "paid"]);
  expect(await state(a.bookingId)).toEqual(["expired", "refunded"]);
});
it("refunds early cancellations, not late ones, and always when the psychiatrist cancels", async () => {
  const all = await slots(), late = all[0], early = all.find((s) => s.getTime() > Date.now() + 26 * 3_600_000)!;
  const a = await book(1, early), b = await book(1, late);
  await paid(a.bookingId); await paid(b.bookingId);
  await cancelBooking(a.bookingId, { id: "c1", practiceId: null });
  await cancelBooking(b.bookingId, { id: "c1", practiceId: null });
  expect(await state(a.bookingId)).toEqual(["cancelled", "refunded"]);
  expect(await state(b.bookingId)).toEqual(["cancelled", "paid"]);
  const c = await book(2, late);
  await paid(c.bookingId);
  await cancelBooking(c.bookingId, { id: "d", practiceId: "doc" });
  expect(await state(c.bookingId)).toEqual(["cancelled", "refunded"]);
});
it("keeps strangers out and refuses unlicensed countries", async () => {
  const at = (await slots())[5];
  await expect(book(1, at, "US")).rejects.toThrow("free any more");
  await expect(book(1, at, "BR")).rejects.toThrow("country");
  const { bookingId } = await book(1, at);
  await paid(bookingId);
  expect((await bookingFor(bookingId, "c1"))?.role).toBe("client");
  expect((await bookingFor(bookingId, "d"))?.role).toBe("psychiatrist");
  expect(await bookingFor(bookingId, "c2")).toBeNull();
  await expect(cancelBooking(bookingId, { id: "c2", practiceId: null })).rejects.toThrow("find that session");
});
it("limits unpaid holds, frees lapsed ones, and stores notes encrypted", async () => {
  const all = await slots();
  const a = await book(1, all[3]); await book(1, all[4]);
  await expect(book(1, all[5])).rejects.toThrow("two bookings waiting");
  const [row] = await db.select().from(schema.booking).where(eq(schema.booking.id, a.bookingId));
  expect(row.note).not.toContain("secret");
  await db.update(schema.booking).set({ holdExpiresAt: new Date(0) });
  expect((await sweep()).expired).toBe(2);
});

it("shares work out, keeps people with the psychiatrist they know, and respects language and mode", async () => {
  await db.insert(schema.user).values({ id: "d2", name: "Doc 2", email: "d2@demo.test" });
  await db.insert(schema.psychiatrist).values({
    id: "doc2", userId: "d2", slug: "doc2", name: "Doc 2", qualifications: "x", council: "x", registrationNumber: "2", practisingSince: 2000,
    bio: "x", languages: ["English", "Tamil"], focus: ["Sleep"], modes: ["chat"], countries: ["IN"], timeZone: "Asia/Kolkata", status: "approved",
  });
  await db.insert(schema.availability).values([0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ psychiatristId: "doc2", weekday, startMinute: 0, endMinute: 1440 })));
  const who = async (r: { bookingId: string }) => (await db.query.booking.findFirst({ where: eq(schema.booking.id, r.bookingId) }))!;
  const all = await slots();
  // Two people, one time: both get someone.
  const [a, b] = await Promise.all([book(1, all[5]), book(2, all[5])]);
  const [ba, bb] = [await who(a), await who(b)];
  expect(new Set([ba.psychiatristId, bb.psychiatristId]).size).toBe(2);
  await paid(a.bookingId);
  expect((await who(await book(1, all[8]))).psychiatristId).toBe(ba.psychiatristId);
  await expect(book(1, all[8])).rejects.toThrow("already have a session");
  expect((await who(await book(1, all[9], "IN", { someoneNew: true }))).psychiatristId).not.toBe(ba.psychiatristId);
  const tamil = await who(await book(2, all[12], "IN", { language: "Tamil" }));
  expect([tamil.psychiatristId, tamil.amountMinor]).toEqual(["doc2", 39900]);
  await expect(book(2, all[13], "IN", { language: "Tamil", mode: "video" })).rejects.toThrow("free any more");
  expect((await openTimes({ country: "IN", mode: "video" })).languages).toEqual(["English"]);
  expect((await openTimes({ country: "US", mode: "video" })).times).toEqual([]);
});
