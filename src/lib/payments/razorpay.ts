import "server-only";
import Razorpay from "razorpay";
import type { PaymentProvider } from "./types";

const client = () => new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });

type LinkPaid = {
  event: string;
  payload: {
    payment_link: { entity: { reference_id: string } };
    payment: { entity: { id: string; amount: number; currency: string } };
  };
};

export const razorpay: PaymentProvider = {
  id: "razorpay",
  async createCheckout(i) {
    const link = await client().paymentLink.create({
      amount: i.amountMinor, currency: i.currency, accept_partial: false,
      reference_id: i.bookingId, description: "45-minute online session",
      customer: { name: i.customer.name, email: i.customer.email },
      notify: { email: false, sms: false }, reminder_enable: false,
      expire_by: Math.floor(i.expiresAt.getTime() / 1000),
      callback_url: i.returnUrl, callback_method: "get",
    });
    return { checkoutId: link.id, url: link.short_url };
  },
  async readWebhook(raw, headers) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw new Error("RAZORPAY_WEBHOOK_SECRET is not set");
    if (!Razorpay.validateWebhookSignature(raw, headers.get("x-razorpay-signature") ?? "", secret)) throw new Error("Bad signature");
    const e = JSON.parse(raw) as LinkPaid;
    if (e.event !== "payment_link.paid") return null;
    const p = e.payload.payment.entity;
    return {
      eventId: headers.get("x-razorpay-event-id") ?? p.id, bookingId: e.payload.payment_link.entity.reference_id,
      providerPaymentId: p.id, amountMinor: p.amount, currency: p.currency,
    };
  },
  async refund(id, key) {
    await client().payments.refund(id, { receipt: key });
  },
};
