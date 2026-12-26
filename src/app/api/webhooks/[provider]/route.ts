import { settlePayment } from "@/lib/bookings";
import { log } from "@/lib/log";
import { providerById } from "@/lib/payments";

export async function POST(req: Request, ctx: RouteContext<"/api/webhooks/[provider]">) {
  const { provider: id } = await ctx.params;
  let event;
  try { event = await providerById(id).readWebhook(await req.text(), req.headers); }
  catch (err) { log.warn({ err, provider: id }, "webhook rejected"); return new Response("Rejected", { status: 400 }); }
  // A failure past this point returns 500, so the provider sends it again.
  if (event) await settlePayment(id, event);
  return new Response("ok");
}
