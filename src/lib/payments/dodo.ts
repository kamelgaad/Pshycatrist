import "server-only";
import DodoPayments from "dodopayments";
import type { PaymentProvider } from "./types";

type Currency = NonNullable<DodoPayments.CheckoutSessionCreateParams["billing_currency"]>;
type Country = NonNullable<DodoPayments.CheckoutSessionCreateParams["billing_address"]>["country"];

const client = () => new DodoPayments({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY,
  webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
  environment: process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode",
});

/**
 * Needs one "pay what you want" product in the Dodo dashboard. We send the exact
 * amount and currency, and lock both so the buyer can't change them.
 */
export const dodo: PaymentProvider = {
  id: "dodo", inline: true,
  async createCheckout(i) {
    const s = await client().checkoutSessions.create({
      product_cart: [{ product_id: process.env.DODO_PRODUCT_ID!, quantity: 1, amount: i.amountMinor }],
      billing_currency: i.currency as Currency,
      billing_address: { country: i.country as Country },
      customer: { email: i.customer.email, name: i.customer.name },
      metadata: { booking_id: i.bookingId },
      return_url: i.returnUrl,
      feature_flags: { allow_currency_selection: false, allow_customer_editing_country: false, allow_customer_editing_email: false, allow_discount_code: false,
        allow_phone_number_collection: false, allow_tax_id: false },
      // Our page shows the summary, so the form leaves its own out and takes our colours.
      customization: { show_order_details: false, theme: "light", theme_config: { radius: "16px", light: {
        bg_primary: "#fffefc", bg_secondary: "#fcf9f6", border_primary: "#85898a", border_secondary: "#e2dfd9", input_focus_border: "#455d47",
        button_primary: "#455d47", button_primary_hover: "#384c3a", button_text_primary: "#ffffff", text_primary: "#1f2423", text_secondary: "#62676a", text_error: "#96443a",
      } } },
    });
    if (!s.checkout_url) throw new Error("Dodo returned no checkout URL");
    return { checkoutId: s.session_id, url: s.checkout_url };
  },
  async readWebhook(raw, headers) {
    if (!process.env.DODO_PAYMENTS_WEBHOOK_KEY) throw new Error("DODO_PAYMENTS_WEBHOOK_KEY is not set");
    const event = client().webhooks.unwrap(raw, { headers: Object.fromEntries(headers) });
    if (event.type !== "payment.succeeded") return null;
    const bookingId = event.data.metadata.booking_id;
    if (typeof bookingId !== "string") return null;
    return {
      eventId: headers.get("webhook-id") ?? event.data.payment_id,
      bookingId, providerPaymentId: event.data.payment_id,
      amountMinor: event.data.total_amount, currency: event.data.currency,
    };
  },
  async refund(id, key) {
    await client().refunds.create({ payment_id: id }, { headers: { "Idempotency-Key": key } });
  },
};
