import { getViewer } from "@/lib/auth";
import { bookingFor, sessionAccess } from "@/lib/bookings";
import { JOIN_LATE_MINUTES } from "@/lib/brand";
import { log } from "@/lib/log";
import { signTicket } from "@/lib/ticket";

type Ice = { urls: string | string[]; username?: string; credential?: string };

/** Relay for callers behind strict firewalls. Without it, roughly one call in ten can't connect. */
async function iceServers(): Promise<Ice[]> {
  const stun = [{ urls: "stun:stun.cloudflare.com:3478" }];
  const { TURN_KEY_ID, TURN_API_TOKEN } = process.env;
  if (!TURN_KEY_ID || !TURN_API_TOKEN) return stun;
  try {
    const res = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${TURN_KEY_ID}/credentials/generate-ice-servers`, {
      method: "POST", headers: { authorization: `Bearer ${TURN_API_TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ ttl: 7200 }), signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`TURN ${res.status}`);
    const { iceServers } = await res.json() as { iceServers: Ice | Ice[] };
    return [iceServers].flat();
  } catch (err) { log.error({ err }, "TURN credentials failed"); return stun; }
}

export async function GET(_: Request, ctx: RouteContext<"/api/sessions/[id]/connect">) {
  const { id } = await ctx.params;
  const viewer = await getViewer();
  const row = viewer && await bookingFor(id, viewer.id);
  if (!row) return Response.json({ error: "Session not found." }, { status: 404 });
  if (row.booking.status !== "confirmed" || sessionAccess(row.booking) !== "open") {
    return Response.json({ error: "This session isn't open." }, { status: 403 });
  }
  const token = signTicket({
    room: id, user: viewer.id, role: row.role, exp: Date.now() + 60_000,
    until: row.booking.endsAt.getTime() + JOIN_LATE_MINUTES * 60_000,
  }, process.env.REALTIME_SECRET!);
  return Response.json({ url: process.env.REALTIME_PUBLIC_URL, token, iceServers: row.booking.mode === "video" ? await iceServers() : [] },
    { headers: { "cache-control": "no-store" } });
}
