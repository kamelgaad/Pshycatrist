"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Choice } from "./choice";
import { Icon } from "./icons";
import { useTimeZone } from "./local-time";

type Mode = "chat" | "video";
/** The bar on the home page. Whatever is filled in carries over to the booking page. */
export function QuickBook({ times, prices }: { times: Record<Mode, number[]>; prices: Record<Mode, string> }) {
  const router = useRouter(), timeZone = useTimeZone("Asia/Kolkata");
  const [mode, setMode] = useState<Mode | "">(""), [day, setDay] = useState(""), [at, setAt] = useState("");
  const key = new Intl.DateTimeFormat("en-CA", { timeZone });
  const say = (t: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone }).format(t);
  const open = mode ? times[mode] : [...new Set([...times.chat, ...times.video])].sort((a, b) => a - b);
  const days = Map.groupBy(open, (t) => key.format(t)), hours = days.get(day) ?? [];
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams(Object.entries({ mode, day: days.has(day) ? day : "", at: hours.includes(Number(at)) ? at : "" }).filter(([, v]) => v));
    router.push(`/book${q.size ? `?${q}` : ""}`);
  };
  return (
    <form className="quick" onSubmit={go} aria-label="Book a session">
      <Choice label="Chat or video" placeholder="Chat or video" icon="talk" value={mode} onChange={(v) => setMode(v as Mode)}
        options={[{ value: "chat", label: "Chat", note: prices.chat }, { value: "video", label: "Video", note: prices.video }]} />
      <Choice label="Date" placeholder="Pick a date" icon="date" value={days.has(day) ? day : ""} onChange={(v) => { setDay(v); setAt(""); }} empty="Every time is taken. Please look again tomorrow."
        options={[...days].map(([k, s]) => ({ value: k, label: say(s[0], { weekday: "short", day: "numeric", month: "short" }) }))} />
      <Choice label="Time" placeholder="Pick a time" icon="time" value={hours.includes(Number(at)) ? at : ""} onChange={setAt} empty="Pick a date first."
        options={hours.map((t) => ({ value: String(t), label: say(t, { hour: "numeric", minute: "2-digit", hour12: true }) }))} />
      <button className="cta">Find a time <Icon name="arrow" /></button>
    </form>
  );
}
