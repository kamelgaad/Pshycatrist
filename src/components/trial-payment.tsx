import { refundTestPayment, startTestPayment } from "@/app/actions";
import { LIVE } from "@/lib/payments/dodo";
import { latestTrial, TRIAL_MINOR } from "@/lib/payments/trial";
import { ActionForm } from "./action-form";
import { LocalTime } from "./local-time";

/** On the Team page only: pay a little, see Dodo's message arrive, refund it. */
export async function TrialPayment() {
  const t = await latestTrial(), price = `₹${TRIAL_MINOR / 100}`;
  return <section className="panel"><h2>Test payment</h2>
    <p className="muted small">{LIVE ? `This charges ${price} of real money to your card or UPI. Treat it as spent: Dodo takes refunds from your Dodo balance, so it turns down a refund the balance can't cover, and a first payment never covers its own. ` : `Dodo is in test mode, so use a test card. No real money moves. `}Dodo doesn&apos;t allow ₹1.</p>
    {t && <ul className="list">
      <li><span>Payment, <LocalTime iso={t.at.toISOString()} /></span><strong>{t.status === "succeeded" ? `${price} paid` : t.status === "unknown" ? `Dodo didn't answer (${t.problem})` : t.status.replaceAll("_", " ")}</strong></li>
      {t.paymentId && <li><span>Dodo&apos;s message to our site</span><strong>{t.heard ? "Arrived" : "Not yet. Reload in a minute."}</strong></li>}
      {t.paymentId && <li><span>Refund</span><strong>{t.refunded ? "Sent" : "Not asked for"}</strong></li>}
    </ul>}
    {t?.paymentId && !t.refunded && <ActionForm action={refundTestPayment} label={`Refund ${price}`} />}
    <ActionForm action={startTestPayment} label={t ? `Pay ${price} again` : `Pay ${price}`} variant={t ? "secondary" : "primary"} />
  </section>;
}
