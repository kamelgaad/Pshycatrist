import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Checkout } from "@/components/checkout";
import { requireViewer } from "@/lib/auth";
import { bookingFor } from "@/lib/bookings";
import { MODES, SESSION_MINUTES } from "@/lib/brand";
import { providerById } from "@/lib/payments";

export const metadata: Metadata = { title: "Payment" };

export default async function Pay({ params }: PageProps<"/pay/[id]">) {
  const { id } = await params;
  const viewer = await requireViewer(`/pay/${id}`);
  const row = await bookingFor(id, viewer.id);
  if (!row || row.role !== "client") notFound();
  const { booking: b, payment } = row;
  if (b.status !== "held" || payment.status !== "pending" || !payment.checkoutUrl) redirect(`/sessions/${id}`);
  if (!providerById(payment.provider).inline) redirect(payment.checkoutUrl);
  return <div className="wrap page"><h1>Payment</h1>
    <Checkout done={`/sessions/${id}`} url={payment.checkoutUrl} what={`${MODES[b.mode].label} session, ${SESSION_MINUTES} minutes`} startsAt={b.startsAt.toISOString()}
      until={b.holdExpiresAt.toISOString()} amountMinor={b.amountMinor} currency={b.currency} /></div>;
}
