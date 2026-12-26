import "server-only";
import { dodo } from "./dodo";
import { razorpay } from "./razorpay";
import type { PaymentProvider } from "./types";

/** Pretend checkout for local work. Moves no money and can't be used in production. */
const dev: PaymentProvider = {
  id: "dev",
  createCheckout: async (i) => ({ checkoutId: `dev_${i.bookingId}`, url: `/dev/pay/${i.bookingId}` }),
  readWebhook: async () => null,
  refund: async () => {},
};

const providers: Record<string, PaymentProvider> = { dodo, razorpay };
if (process.env.NODE_ENV !== "production") providers.dev = dev;

export function providerById(id: string): PaymentProvider {
  const p = Object.hasOwn(providers, id) ? providers[id] : undefined;
  if (!p) throw new Error(`Payment provider "${id}" is not available`);
  return p;
}
export const activeProvider = () =>
  providerById(process.env.PAYMENT_PROVIDER ?? (process.env.NODE_ENV === "production" ? "dodo" : "dev"));
