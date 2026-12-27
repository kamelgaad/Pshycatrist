import "server-only";
import Redis from "ioredis";
import { log } from "./log";

let redis: Redis | undefined;

/** Hands a stored message to the realtime service. The database is the record; this is the nudge. */
export async function publish(room: string, data: unknown) {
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
