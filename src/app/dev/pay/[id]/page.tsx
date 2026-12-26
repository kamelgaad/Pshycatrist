import { Button } from "@astryxdesign/core/Button";
import { and, arrayContains, eq, gt, lt, ne } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { requireViewer } from "@/lib/auth";
import { bookingFor, settlePayment } from "@/lib/bookings";
import { SESSION_MINUTES } from "@/lib/brand";
import { db, schema } from "@/lib/db";
import { formatPrice } from "@/lib/pricing";

/** Pretend checkout. 404 in production. */
export default async function DevPay({ params }: PageProps<"/dev/pay/[id]">) {
  if (process.env.NODE_ENV === "production") notFound();
  const { id } = await params;
  const viewer = await requireViewer(`/dev/pay/${id}`);
  const row = await bookingFor(id, viewer.id);
  if (!row) notFound();
  async function pay(form: FormData) {
    "use server";
    if (process.env.NODE_ENV === "production") notFound();
    const v = await requireViewer("/"), r = await bookingFor(id, v.id);
    if (!r) notFound();
    await settlePayment("dev", { eventId: `dev_${id}`, bookingId: id, providerPaymentId: `dev_${id}`, amountMinor: r.payment.amountMinor, currency: r.payment.currency });
    if (form.get("now")) {
      const startsAt = new Date(), endsAt = new Date(startsAt.getTime() + SESSION_MINUTES * 60_000);
      const [free] = await db.select({ id: schema.psychiatrist.id }).from(schema.psychiatrist).where(and(eq(schema.psychiatrist.status, "approved"), arrayContains(schema.psychiatrist.countries, [r.booking.country]), arrayContains(schema.psychiatrist.modes, [r.booking.mode]))).limit(1);
      // Clear earlier test sessions out of the way: the database refuses overlaps.
      await db.update(schema.booking).set({ status: "cancelled" }).where(and(
        eq(schema.booking.psychiatristId, free.id), ne(schema.booking.id, id), lt(schema.booking.startsAt, endsAt), gt(schema.booking.endsAt, startsAt)));
      await db.update(schema.booking).set({ startsAt, endsAt, psychiatristId: free.id }).where(eq(schema.booking.id, id));
    }
    redirect(`/sessions/${id}`);
  }
  return <div className="narrow page"><form action={pay} className="panel stack"><h1>Test checkout</h1><p>No money moves. This stands in for the payment page.</p>
    <Button type="submit" variant="primary" size="lg" label={`Pretend to pay ${formatPrice(row.payment.amountMinor, row.payment.currency)}`} />
    <Button type="submit" name="now" value="1" label="Pay and start the session now" /></form></div>;
}
