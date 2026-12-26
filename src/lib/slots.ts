import { BOOKING_LEAD_MINUTES, SESSION_MINUTES, SLOT_STEP_MINUTES } from "./brand.ts";

export type Window = { weekday: number; startMinute: number; endMinute: number };
export type Busy = { startsAt: Date; endsAt: Date };

const MIN = 60_000;

/** Minutes the zone is ahead of UTC at the given instant. */
function offsetMinutes(at: Date, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(at).map((p) => [p.type, Number(p.value)]),
  );
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / MIN);
}

/** Wall-clock time in a zone to an instant. Returns null for times a DST jump skips. */
export function zonedToUtc(y: number, m: number, d: number, minute: number, timeZone: string): Date | null {
  const wall = Date.UTC(y, m - 1, d, 0, minute);
  let t = wall - offsetMinutes(new Date(wall), timeZone) * MIN;
  t = wall - offsetMinutes(new Date(t), timeZone) * MIN;
  return t + offsetMinutes(new Date(t), timeZone) * MIN === wall ? new Date(t) : null;
}

export function generateSlots(input: {
  windows: Window[]; timeZone: string; busy: Busy[]; now: Date; days: number;
}): Date[] {
  const { windows, timeZone, busy, now, days } = input;
  const earliest = now.getTime() + BOOKING_LEAD_MINUTES * MIN;
  const today = new Date(now.getTime() + offsetMinutes(now, timeZone) * MIN);
  const out: Date[] = [];
  for (let i = 0; i <= days; i++) {
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i));
    for (const w of windows) {
      if (w.weekday !== day.getUTCDay()) continue;
      for (let min = w.startMinute; min + SESSION_MINUTES <= w.endMinute; min += SLOT_STEP_MINUTES) {
        const start = zonedToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), min, timeZone);
        if (!start || start.getTime() < earliest) continue;
        const end = start.getTime() + SESSION_MINUTES * MIN;
        if (busy.some((b) => b.startsAt.getTime() < end && b.endsAt.getTime() > start.getTime())) continue;
        out.push(start);
      }
    }
  }
  return [...new Map(out.map((d) => [d.getTime(), d])).values()].sort((a, b) => a.getTime() - b.getTime());
}
