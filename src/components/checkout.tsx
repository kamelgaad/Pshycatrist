"use client";
import { Button } from "@astryxdesign/core/Button";
import { DodoPayments } from "dodopayments-checkout";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { preconnect } from "react-dom";
import { FREE_CANCEL_HOURS } from "@/lib/brand";
import { formatPrice } from "@/lib/pricing";
import { LocalTime } from "./local-time";

type Bill = { tax?: number | null; total?: number | null; currency?: string | null; finalTotal?: number | null; finalTotalCurrency?: string | null };
/** `done` is where they go after paying. `trial` is the team's own test payment, which books nothing. */
type Props = { done: string; url: string; what: string; startsAt?: string; trial?: true; until: string; amountMinor: number; currency: string };

/**
 * Our payment page. The card fields are the payment company's own frame, so card numbers never
 * reach us. What the frame says only moves the page along: a booking is confirmed by the webhook.
 */
export function Checkout({ done, url, what, startsAt, trial, until, amountMinor, currency }: Props) {
  const router = useRouter();
  // The form's own servers, reached while the page is still loading, so the form opens sooner.
  for (const host of [new URL(url).origin, "https://js.stripe.com", "https://sdk-v2.hs.dodopayments.com", "https://api.hs.dodopayments.com"]) preconnect(host);
  const [state, setState] = useState<"loading" | "ready" | "slow" | "leaving" | "over">("loading");
  const [error, setError] = useState(""), [bill, setBill] = useState<Bill>({});

  useEffect(() => {
    let gone = false, paying = false, close = () => {};
    const slow = setTimeout(() => setState((s) => (s === "loading" ? "slow" : s)), 8_000);
    // Someone in the middle of paying is never cut off: a late payment is confirmed or refunded.
    const end = setTimeout(() => { if (!paying) { close(); setState("over"); } }, Math.max(0, new Date(until).getTime() - Date.now()));
    try {
      close = () => DodoPayments.Checkout.close();
      DodoPayments.Initialize({
        mode: new URL(url).hostname.startsWith("test.") ? "test" : "live", displayType: "inline",
        onEvent: ({ event_type, data }) => {
          if (gone) return;
          const m = (data?.message ?? {}) as Bill & { status?: string };
          if (event_type === "checkout.form_ready") { clearTimeout(slow); setState("ready"); }
          else if (event_type === "checkout.breakdown") setBill(m);
          else if (event_type === "checkout.pay_button_clicked") { paying = true; setError(""); }
          // The bank wants to confirm it's them. Dodo's code opens that page, and it brings them back to the session page.
          else if (event_type === "checkout.redirect") setState("leaving");
          else if (event_type === "checkout.link_expired") { close(); setState("over"); }
          else if (event_type === "checkout.error") { paying = false; setError("Something went wrong with the payment form. Check your details and try again."); }
          else if (event_type === "checkout.status") {
            if (m.status === "succeeded" || m.status === "processing") router.push(`${done}?status=${m.status}`);
            else if (m.status === "failed") { paying = false; setError("That payment didn't go through, and you haven't been charged. Try again, or use another way to pay."); }
          }
        },
      });
      DodoPayments.Checkout.open({ checkoutUrl: url, elementId: "pay-form", options: { showTimer: false, payButtonText: "Pay now" } });
    } catch (e) { console.error("Payment form:", e); clearTimeout(slow); setTimeout(() => { if (!gone) setState("slow"); }); }
    return () => { gone = true; clearTimeout(slow); clearTimeout(end); close(); };
  }, [done, url, until, router]);

  if (state === "over" && trial) return <div className="panel stack"><h2>This test payment has run out</h2><p>You haven&apos;t been charged.</p>
    <div><Button variant="primary" label="Back to Team" href="/admin" /></div></div>;
  if (state === "over") return <div className="panel stack"><h2>We couldn&apos;t keep this time any longer</h2>
    <p>You haven&apos;t been charged. You can pick another time, or the same one if it&apos;s still free.</p>
    <div><Button variant="primary" label="Find another time" href="/book" /></div></div>;

  const total = bill.finalTotal ?? bill.total ?? amountMinor, totalIn = bill.finalTotalCurrency ?? bill.currency ?? currency;
  return (
    <div className="pay">
      <section className="panel stack" aria-labelledby="yours">
        <h2 id="yours">{trial ? "Your test" : "Your session"}</h2>
        <p><strong>{what}</strong>{startsAt && <><br /><LocalTime iso={startsAt} /></>}</p>
        <dl>
          <div><dt>{trial ? "Test" : "Session"}</dt><dd>{formatPrice(amountMinor, currency)}</dd></div>
          {!!bill.tax && <div><dt>Tax</dt><dd>{formatPrice(bill.tax, bill.currency ?? currency)}</dd></div>}
          <div className="sum"><dt>Total</dt><dd><strong>{formatPrice(total, totalIn)}</strong></dd></div>
        </dl>
        {trial ? <p className="muted small">This books nothing. <Link href="/admin">Back to Team</Link></p> : <>
          <p className="muted small">We&apos;re keeping this time for you until <LocalTime iso={until} as="time" />.</p>
          <p className="muted small">Cancel {FREE_CANCEL_HOURS} hours or more before and you get all your money back. <Link href="/terms">Terms and refunds</Link></p></>}
      </section>
      <section className="panel stack pay-form" aria-labelledby="how">
        <h2 id="how">How would you like to pay?</h2>
        <p className="muted small">Dodo Payments takes the payment. Your card details go straight to them, and we never see them.</p>
        <div role="alert">{error && <p className="error">{error}</p>}</div>
        {state === "loading" && <div className="pay-wait"><p role="status" className="muted">Opening the payment form…</p><i /><i /><i /></div>}
        {state === "leaving" && <p role="status">One moment, taking you to the next step…</p>}
        {state === "slow" && <p role="status">The payment form is taking a while. <a href={url}>Open it on its own page</a> instead.</p>}
        <div id="pay-form" />
      </section>
    </div>
  );
}
