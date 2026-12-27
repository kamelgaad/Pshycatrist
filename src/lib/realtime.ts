import "server-only";
import Redis from "ioredis";
import { log } from "./log";

let redis: Redis | undefined;
/** Set by scripts/start.mjs when this same process also runs the session rooms. */
const inside = globalThis as { realtimeBroadcast?: (e: { room: string; data: unknown }) => void };

/** Hands a stored message to the realtime service. The database is the record; this is the nudge. */
export async function publish(room: string, data: unknown) {
  if (inside.realtimeBroadcast) return inside.realtimeBroadcast({ room, data });
  const payload = JSON.stringify({ room, data });
  try {
    if (process.env.REDIS_URL) {
      redis ??= new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 2 });
      await redis.publish("rooms", payload);
      return;
    }
    await fetch(`http://${process.env.REALTIME_INTERNAL_HOST ?? "localhost:4001"}/publish`, {
      method: "POST", body: payload, signal: AbortSignal.timeout(2000),
      headers: { authorization: `Bearer ${process.env.REALTIME_SECRET}` },
    });
  } catch (err) { log.warn({ err }, "realtime publish failed"); }
}
