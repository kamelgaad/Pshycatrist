import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Checkout } from "@/components/checkout";
import { requireViewer } from "@/lib/auth";
import { latestTrial, TRIAL_MINOR } from "@/lib/payments/trial";

export const metadata: Metadata = { title: "Test payment" };

/** The team's test payment, on the same page and form that clients use. */
export default async function PayTest() {
  if (!(await requireViewer("/pay/test")).isAdmin) notFound();
  const t = await latestTrial(true);
  if (!t || t.status === "succeeded" || t.status === "processing") redirect("/admin");
  return <div className="wrap page"><h1>Payment</h1>
    <Checkout trial done="/admin" url={t.url} what="Payment test" until={new Date(t.at.getTime() + 24 * 3_600_000).toISOString()} amountMinor={TRIAL_MINOR} currency="INR" /></div>;
}
