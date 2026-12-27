import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { assign, bookingFor, cancelBooking, checkPayment, createBooking, languagesIn, openTimes, settlePayment, sweep, toAssign } from "@/lib/bookings";
import { db, schema } from "@/lib/db";
import { providerById } from "@/lib/payments";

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

const slots = async () => openTimes("IN");
const give = (id: string, to = "doc") => assign(id, to, "d");
const book = (n: number, startsAt: Date, country = "IN", over: Partial<Parameters<typeof createBooking>[0]> = {}) => createBooking({ client: client(n), startsAt, mode: "chat", country, note: "secret", ...over });
const paid = (bookingId: string, over = {}) => settlePayment("dev", { eventId: `e-${bookingId}`, bookingId, providerPaymentId: `p-${bookingId}`, amountMinor: 39900, currency: "INR", ...over });
const state = async (id: string) => {
  const [b] = await db.select().from(schema.booking).where(eq(schema.booking.id, id));
  const [p] = await db.select().from(schema.payment).where(eq(schema.payment.bookingId, id));
  return [b.status, p.status];
};

it("takes any hour from anyone, with nobody free or even licensed yet", async () => {
  const all = await slots(), at = all[5];
  expect(all[0].getTime()).toBeGreaterThanOrEqual(Date.now() + 4 * 3_600_000 - 5000);
  const [a, b] = await Promise.all([book(1, at), book(2, at)]);
  expect(a.bookingId).not.toBe(b.bookingId);
  await expect(book(1, at)).rejects.toThrow("already have a session");
  await expect(book(1, new Date(at.getTime() + 60_000))).rejects.toThrow("free any more");
  await expect(book(1, new Date(Date.now() + 3_600_000))).rejects.toThrow("free any more");
});
it("confirms once when the payment message arrives twice", async () => {
  const { bookingId } = await book(1, (await slots())[5]);
  await paid(bookingId); await paid(bookingId);
  expect(await state(bookingId)).toEqual(["confirmed", "paid"]);
});
it("finds a payment whose message never came, and takes nobody else's", async () => {
  const dev = providerById("dev"), all = await slots();
  const a = (await book(1, all[5])).bookingId, b = (await book(2, all[5])).bookingId, c = (await book(2, all[7])).bookingId;
  const answer = (bookingId: string, amountMinor = 39900) => ({ eventId: `check-${bookingId}`, bookingId, providerPaymentId: `p-${bookingId}`, amountMinor, currency: "INR" });
  let asked = 0;
  try {
    dev.findPayment = async () => { asked++; return null; };
    await checkPayment(a); await checkPayment(a);
    expect(asked).toBe(1); // no more than once every few seconds
    expect(await state(a)).toEqual(["held", "pending"]);
    dev.findPayment = async () => answer(a);
    await checkPayment(b); // someone else's payment
    expect(await state(b)).toEqual(["held", "pending"]);
    dev.findPayment = async () => answer(c, 100);
    await checkPayment(c); // too little
    expect(await state(c)).toEqual(["held", "refunded"]);
    // The hold lapsed and the page was closed: the timed job still finds it, and one failure doesn't stop the rest.
    await db.update(schema.booking).set({ holdExpiresAt: new Date(0) });
    await db.update(schema.payment).set({ createdAt: new Date(Date.now() - 30 * 60_000) });
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 11_000 });
    dev.findPayment = async (id) => { if (id === `dev_${b}`) throw new Error("down"); return answer(a); };
    await sweep();
    expect(await state(a)).toEqual(["confirmed", "paid"]);
    expect(await state(b)).toEqual(["expired", "pending"]);
    await paid(a); // the message turns up after all
    expect(await state(a)).toEqual(["confirmed", "paid"]);
  } finally { vi.useRealTimers(); delete dev.findPayment; }
});
it("refunds a short payment and doesn't confirm", async () => {
  const { bookingId } = await book(1, (await slots())[5]);
  await paid(bookingId, { amountMinor: 100 });
  expect(await state(bookingId)).toEqual(["held", "refunded"]);
});
it("takes a late payment, but refunds it if they booked that time again", async () => {
  const at = (await slots())[5];
  const a = await book(1, at);
  await db.update(schema.booking).set({ holdExpiresAt: new Date(0) }).where(eq(schema.booking.id, a.bookingId));
  const b = await book(1, at);
  await paid(b.bookingId); await paid(a.bookingId);
  expect(await state(b.bookingId)).toEqual(["confirmed", "paid"]);
  expect(await state(a.bookingId)).toEqual(["expired", "refunded"]);
  const c = await book(2, at);
  await db.update(schema.booking).set({ status: "expired" }).where(eq(schema.booking.id, c.bookingId));
  await paid(c.bookingId);
  expect(await state(c.bookingId)).toEqual(["confirmed", "paid"]);
});
it("refunds early cancellations, not late ones, and always when the psychiatrist cancels", async () => {
  const all = await slots(), late = all[0], early = all.find((s) => s.getTime() > Date.now() + 26 * 3_600_000)!;
  const a = await book(1, early), b = await book(1, late);
  await paid(a.bookingId); await paid(b.bookingId); await give(a.bookingId); await give(b.bookingId);
  await cancelBooking(a.bookingId, { id: "c1", practiceId: null });
  await cancelBooking(b.bookingId, { id: "c1", practiceId: null });
  expect(await state(a.bookingId)).toEqual(["cancelled", "refunded"]);
  expect(await state(b.bookingId)).toEqual(["cancelled", "paid"]);
  const u = await book(2, all[1]);
  await paid(u.bookingId);
  await cancelBooking(u.bookingId, { id: "c2", practiceId: null });
  expect(await state(u.bookingId)).toEqual(["cancelled", "refunded"]);
  const c = await book(2, late);
  await paid(c.bookingId); await give(c.bookingId);
  await cancelBooking(c.bookingId, { id: "d", practiceId: "doc" });
  expect(await state(c.bookingId)).toEqual(["cancelled", "refunded"]);
});
it("keeps strangers out and refuses unlicensed countries", async () => {
  const at = (await slots())[5];
  await expect(book(1, at, "BR")).rejects.toThrow("country");
  const { bookingId } = await book(1, at);
  await paid(bookingId);
  expect((await bookingFor(bookingId, "c1"))).toMatchObject({ role: "client", doctor: null });
  expect(await bookingFor(bookingId, "d")).toBeNull();
  for (const id of ["c2", "d"]) await expect(cancelBooking(bookingId, { id, practiceId: id === "d" ? "doc" : null })).rejects.toThrow("find that session");
  await give(bookingId);
  expect((await bookingFor(bookingId, "c1"))?.doctor?.name).toBe("Doc");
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

it("gives a session only to someone who can take it, and can move it", async () => {
  await db.insert(schema.user).values({ id: "d2", name: "Doc 2", email: "d2@demo.test" });
  await db.insert(schema.psychiatrist).values({
    id: "doc2", userId: "d2", slug: "doc2", name: "Doc 2", qualifications: "x", council: "x", registrationNumber: "2", practisingSince: 2000,
    bio: "x", languages: ["English", "Tamil"], focus: ["Sleep"], modes: ["chat"], countries: ["IN"], timeZone: "Asia/Kolkata", status: "approved",
  });
  expect(await languagesIn("IN")).toEqual(["English", "Tamil"]);
  expect(await languagesIn("US")).toEqual([]);
  const at = (await slots())[5];
  const a = (await book(1, at, "IN", { language: "Tamil" })).bookingId, b = (await book(2, at)).bookingId;
  await expect(give(a)).rejects.toThrow("cancelled or has already started"); // not paid yet
  await paid(a); await paid(b);
  let list = await toAssign();
  expect(list.find((s) => s.id === a)!.choices.map((c) => c.label)).toEqual(["Doc 2 (outside their hours)", "Doc (doesn't speak Tamil)"]);
  // Two people at once can't both get the same psychiatrist.
  const r = await Promise.allSettled([give(a), give(b)]);
  expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  const [has, not] = r[0].status === "fulfilled" ? [a, b] : [b, a];
  await expect(give(has)).rejects.toThrow("already have this session");
  await expect(give(not)).rejects.toThrow("another session then");
  expect((await toAssign()).find((s) => s.id === not)!.choices.map((c) => c.id)).toEqual(["doc2"]);
  await give(not, "doc2");
  const c = (await book(1, (await slots())[9], "IN", { mode: "video" })).bookingId, us = (await book(2, openTimes("US")[9], "US")).bookingId;
  await paid(c, { amountMinor: 69900 }); await paid(us, { amountMinor: 7000, currency: "USD" });
  await expect(give(c, "doc2")).rejects.toThrow("can't take this session"); // chat only
  await expect(give(us)).rejects.toThrow("can't take this session"); // not licensed there
  list = await toAssign();
  expect(list.find((s) => s.id === us)!.choices).toEqual([]);
  await db.update(schema.psychiatrist).set({ modes: ["chat", "video"] }).where(eq(schema.psychiatrist.id, "doc2"));
  await give(c); await give(c, "doc2");
  expect(await bookingFor(c, "d")).toBeNull();
  expect((await bookingFor(c, "d2"))?.role).toBe("psychiatrist");
});
it("refunds a session nobody took an hour before, and leaves the others alone", async () => {
  const all = await slots(), a = (await book(1, all[2])).bookingId, b = (await book(2, all[2])).bookingId;
  await paid(a); await paid(b); await give(b);
  expect((await sweep(new Date(all[2].getTime() - 61 * 60_000))).unassigned).toBe(0);
  expect((await sweep(new Date(all[2].getTime() - 59 * 60_000)))).toMatchObject({ unassigned: 1, reminders: 1 });
  expect(await state(a)).toEqual(["cancelled", "refunded"]);
  expect(await state(b)).toEqual(["confirmed", "paid"]);
});
