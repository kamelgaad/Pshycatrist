import "server-only";
import DodoPayments from "dodopayments";
import { SESSION_MINUTES } from "../brand";
import type { CheckoutInput, PaymentProvider } from "./types";

type Currency = NonNullable<DodoPayments.CheckoutSessionCreateParams["billing_currency"]>;
type Country = NonNullable<DodoPayments.CheckoutSessionCreateParams["billing_address"]>["country"];

export const LIVE = process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode";
/** The name and logo Dodo puts on receipts and bank statements. Without it, Dodo uses the account's main brand. */
export const BRAND_ID = process.env.DODO_BRAND_ID || undefined;
export const dodoClient = () => new DodoPayments({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY,
  webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
  environment: LIVE ? "live_mode" : "test_mode",
});

/** None of Dodo's categories is healthcare, so for real money the owner sets the one Dodo tells them to use. */
function taxCategory() {
  const set = process.env.DODO_TAX_CATEGORY as DodoPayments.TaxCategory | undefined;
  if (!set && LIVE) throw new Error("DODO_TAX_CATEGORY is not set");
  return set ?? "digital_products";
}

/**
 * One fixed price per kind of session and currency, with tax included. We make it in Dodo the first
 * time it's needed, and a new one when our price changes, so Dodo always charges what our page shows.
 */
async function findOrMakeProduct({ mode, currency, amountMinor }: Pick<CheckoutInput, "mode" | "currency" | "amountMinor">) {
  const key = [mode, currency, amountMinor, ...(BRAND_ID ? [BRAND_ID] : [])].join(":"), dodo = dodoClient();
  for await (const p of dodo.products.list({ recurring: false, page_size: 100 }))
    if (p.metadata?.session_price === key && p.price === amountMinor && p.currency === currency && p.tax_inclusive) return p.product_id;
  const made = await dodo.products.create({
    name: `${mode === "chat" ? "Chat" : "Video"} session, ${SESSION_MINUTES} minutes`,
    description: "Online session with a registered psychiatrist.",
    brand_id: BRAND_ID, tax_category: taxCategory(), metadata: { session_price: key },
    price: { type: "one_time_price", currency: currency as Currency, price: amountMinor, discount_bps: 0, purchasing_power_parity: false, tax_inclusive: true },
  });
  return made.product_id;
}
const products = new Map<string, Promise<string>>();
function productFor(i: CheckoutInput) {
  const key = `${i.mode}:${i.currency}:${i.amountMinor}`;
  let id = products.get(key);
  if (!id) {
    id = findOrMakeProduct(i);
    products.set(key, id);
    id.catch(() => products.delete(key));
  }
  return id;
}

/** The same form for every payment, so the team's test shows what clients get. */
export const checkoutLook = {
  feature_flags: { allow_currency_selection: false, allow_customer_editing_country: false, allow_customer_editing_email: false, allow_discount_code: false,
    allow_phone_number_collection: false, allow_tax_id: false },
  // Our page shows the summary, so the form leaves its own out and takes our colours.
  customization: { show_order_details: false, theme: "light", theme_config: { radius: "16px", light: {
    bg_primary: "#fffefc", bg_secondary: "#fcf9f6", border_primary: "#85898a", border_secondary: "#e2dfd9", input_focus_border: "#455d47",
    button_primary: "#455d47", button_primary_hover: "#384c3a", button_text_primary: "#ffffff", text_primary: "#1f2423", text_secondary: "#62676a", text_error: "#96443a",
  } } },
} satisfies Partial<DodoPayments.CheckoutSessionCreateParams>;

export const dodo: PaymentProvider = {
  id: "dodo", inline: true,
  async createCheckout(i) {
    const s = await dodoClient().checkoutSessions.create({
      product_cart: [{ product_id: await productFor(i), quantity: 1 }],
      billing_currency: i.currency as Currency,
      billing_address: { country: i.country as Country },
      customer: { email: i.customer.email, name: i.customer.name },
      metadata: { booking_id: i.bookingId },
      return_url: i.returnUrl,
      ...checkoutLook,
    });
    if (!s.checkout_url) throw new Error("Dodo returned no checkout URL");
    return { checkoutId: s.session_id, url: s.checkout_url };
  },
  async readWebhook(raw, headers) {
    if (!process.env.DODO_PAYMENTS_WEBHOOK_KEY) throw new Error("DODO_PAYMENTS_WEBHOOK_KEY is not set");
    const event = dodoClient().webhooks.unwrap(raw, { headers: Object.fromEntries(headers) });
    if (event.type !== "payment.succeeded") return null;
    if (event.data.metadata.team_trial) { await (await import("./trial")).heardTrial(event.data.payment_id); return null; }
    const bookingId = event.data.metadata.booking_id;
    if (typeof bookingId !== "string") return null;
    return {
      eventId: headers.get("webhook-id") ?? event.data.payment_id,
      bookingId, providerPaymentId: event.data.payment_id,
      amountMinor: event.data.total_amount, currency: event.data.currency,
    };
  },
  async findPayment(checkoutId) {
    const { payment_id, payment_status } = await dodoClient().checkoutSessions.retrieve(checkoutId);
    if (!payment_id || payment_status !== "succeeded") return null;
    const p = await dodoClient().payments.retrieve(payment_id);
    const bookingId = p.metadata.booking_id;
    if (p.status !== "succeeded" || typeof bookingId !== "string") return null;
    return { eventId: `check-${p.payment_id}`, bookingId, providerPaymentId: p.payment_id, amountMinor: p.total_amount, currency: p.currency };
  },
  async refund(id, key) {
    await dodoClient().refunds.create({ payment_id: id }, { headers: { "Idempotency-Key": key } });
  },
};
