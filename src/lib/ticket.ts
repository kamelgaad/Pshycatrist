import { createHmac, timingSafeEqual } from "node:crypto";

/** Short-lived pass from the web app to the realtime service for one session room. */
export type Ticket = { room: string; user: string; role: "client" | "psychiatrist"; exp: number; until: number };

const mac = (body: string, secret: string) => createHmac("sha256", secret).update(body).digest("base64url");

export function signTicket(t: Ticket, secret: string): string {
  const body = Buffer.from(JSON.stringify(t)).toString("base64url");
  return `${body}.${mac(body, secret)}`;
}

export function readTicket(token: string, secret: string, now = Date.now()): Ticket | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(mac(body, secret));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const t = JSON.parse(Buffer.from(body, "base64url").toString()) as Ticket;
  return t.exp > now ? t : null;
}
