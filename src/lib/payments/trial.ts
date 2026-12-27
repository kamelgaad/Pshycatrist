import "server-only";
import DodoPayments from "dodopayments";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "../db";
import { log } from "../log";
import { BRAND_ID, checkoutLook, dodoClient, LIVE } from "./dodo";

/**
 * A small payment the team makes from the Team page, to see that the keys, Dodo's message and
 * refunds all work. It has nothing to do with bookings. Dodo's smallest payment is worth 50 US
 * cents, so ₹1 isn't possible.
 */
export const TRIAL_MINOR = 5000;
const e = schema.webhookEvent;
const STARTED = `dodo-trial-${LIVE ? "live" : "test"}`, HEARD = `${STARTED}-heard`;

const KIND = [TRIAL_MINOR, ...(BRAND_ID ? [BRAND_ID] : [])].join(":");

/** Dodo's own code for what went wrong, such as IP_ADDRESS_NOT_ALLOWED. The team needs it to fix the setup. */
export function dodoProblem(err: unknown) {
  if (!(err instanceof DodoPayments.APIError)) return "no answer";
  const code = (err.error as { code?: unknown } | undefined)?.code;
  return [err.status, typeof code === "string" ? code : ""].filter(Boolean).join(" ") || "no answer";
}

let productId: string | undefined;
export async function startTrial(by: { email: string; name: string }) {
  const dodo = dodoClient();
  if (!productId) for await (const p of dodo.products.list({ recurring: false, page_size: 100 }))
    if (p.metadata?.team_trial === KIND && p.price === TRIAL_MINOR && p.currency === "INR") { productId = p.product_id; break; }
  productId ??= (await dodo.products.create({
    name: "Payment test", description: "Our own team checking that payments work.",
    tax_category: "digital_products", metadata: { team_trial: KIND }, brand_id: BRAND_ID,
    price: { type: "one_time_price", currency: "INR", price: TRIAL_MINOR, discount_bps: 0, purchasing_power_parity: false, tax_inclusive: true },
  })).product_id;
  const s = await dodo.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }], billing_currency: "INR", billing_address: { country: "IN" },
    customer: by, metadata: { team_trial: "1" }, return_url: `${process.env.APP_URL}/admin`,
    ...checkoutLook,
  });
  await db.insert(e).values({ provider: STARTED, eventId: s.session_id }).onConflictDoNothing();
}

/** Called for a message whose signature was right. */
export const heardTrial = (paymentId: string) => db.insert(e).values({ provider: HEARD, eventId: paymentId }).onConflictDoNothing();

type Trial = { at: Date; url: string; status: string; problem?: string; paymentId?: string; heard?: boolean; refunded?: boolean };
/** The newest test payment, asked from Dodo each time. `quick` takes one started a moment ago as unpaid without asking. */
export async function latestTrial(quick = false): Promise<Trial | null> {
  const [row] = await db.select().from(e).where(eq(e.provider, STARTED)).orderBy(desc(e.receivedAt)).limit(1);
  if (!row) return null;
  const base = { at: row.receivedAt, url: `https://${LIVE ? "" : "test."}checkout.dodopayments.com/session/${row.eventId}` };
  if (quick && Date.now() - row.receivedAt.getTime() < 20_000) return { ...base, status: "not paid" };
  try {
    const { payment_id, payment_status } = await dodoClient().checkoutSessions.retrieve(row.eventId);
    if (!payment_id) return { ...base, status: "not paid" };
    if (payment_status !== "succeeded") return { ...base, status: payment_status ?? "not paid" };
    const p = await dodoClient().payments.retrieve(payment_id);
    const heard = await db.$count(e, and(eq(e.provider, HEARD), eq(e.eventId, payment_id))) > 0;
    return { ...base, status: "succeeded", paymentId: payment_id, heard, refunded: p.refunds.some((r) => r.status !== "failed") };
  } catch (err) {
    log.warn({ err }, "test payment check failed");
    return { ...base, status: "unknown", problem: dodoProblem(err) };
  }
}

/** Only ever refunds our own newest test payment. */
export async function refundTrial() {
  const t = await latestTrial();
  if (!t?.paymentId || t.refunded) return false;
  await dodoClient().refunds.create({ payment_id: t.paymentId, reason: "Payment test" }, { headers: { "Idempotency-Key": `trial-${t.paymentId}` } });
  return true;
}
