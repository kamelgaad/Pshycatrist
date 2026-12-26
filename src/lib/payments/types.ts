export type CheckoutInput = {
  bookingId: string; amountMinor: number; currency: string; country: string;
  customer: { name: string; email: string }; returnUrl: string; expiresAt: Date;
};
export type PaidEvent = {
  eventId: string; bookingId: string; providerPaymentId: string; amountMinor: number; currency: string;
};
export interface PaymentProvider {
  id: string;
  createCheckout(input: CheckoutInput): Promise<{ checkoutId: string; url: string }>;
  /** Checks the signature. Throws if it is wrong; returns null for events we don't act on. */
  readWebhook(rawBody: string, headers: Headers): Promise<PaidEvent | null>;
  /** Always refunds the full amount paid. */
  refund(providerPaymentId: string, idempotencyKey: string): Promise<void>;
}
