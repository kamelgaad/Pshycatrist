"use client";
import { useSyncExternalStore } from "react";
import { DAY_HOURS } from "@/lib/brand";
const never = () => () => {};
/** The visitor's own time zone. The server uses `fallback` until the browser takes over. */
export const useTimeZone = (fallback = "UTC") =>
  useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => fallback);

/** Hours of the day people usually want, on their own clock. */
export const daytime = (times: number[], timeZone: string) => {
  const hour = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone });
  return times.filter((t) => { const h = Number(hour.format(t)); return h >= DAY_HOURS[0] && h <= DAY_HOURS[1]; });
};

const styles = {
  time: { hour: "numeric", minute: "2-digit" },
  day: { weekday: "short", day: "numeric", month: "short" },
  when: { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" },
  full: { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZoneName: "short" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export function LocalTime({ iso, as = "full", zone }: { iso: string; as?: keyof typeof styles; zone?: string }) {
  const timeZone = useTimeZone(zone);
  return <>{new Intl.DateTimeFormat("en-GB", { ...styles[as], hour12: as !== "day", timeZone }).format(new Date(iso))}</>;
}
