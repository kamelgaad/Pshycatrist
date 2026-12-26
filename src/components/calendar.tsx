"use client";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "./icons";
import { LocalTime, useTimeZone } from "./local-time";

export type Meeting = { id: string; iso: string; who: string; mode: "chat" | "video"; past: boolean };
const pad = (n: number) => String(n).padStart(2, "0");
const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** One month, in the reader's own time zone. Days with a session can be opened. */
export function Calendar({ meetings, now }: { meetings: Meeting[]; now: string }) {
  const timeZone = useTimeZone();
  const dayOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
  const today = dayOf(now), next = meetings.find((m) => !m.past);
  const [moved, setMoved] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [y, m] = (next ? dayOf(next.iso) : today).split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 + moved, 1)), days = new Date(Date.UTC(y, m + moved, 0)).getUTCDate();
  const key = (d: number) => `${first.getUTCFullYear()}-${pad(first.getUTCMonth() + 1)}-${pad(d)}`;
  const day = picked ?? (moved === 0 && next ? dayOf(next.iso) : null);
  const list = meetings.filter((x) => dayOf(x.iso) === day);
  const go = (by: number) => { setMoved(moved + by); setPicked(null); };
  const title = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  return (
    <section className="panel cal" aria-labelledby="cal">
      <div className="cal-top"><h2 id="cal" aria-live="polite">{title}</h2>
        <button className="back" aria-label="Previous month" onClick={() => go(-1)}><Icon name="down" /></button>
        <button className="on" aria-label="Next month" onClick={() => go(1)}><Icon name="down" /></button></div>
      <div className="cal-grid">
        {names.map((n) => <span key={n} className="cal-name" aria-hidden="true">{n[0]}</span>)}
        {Array.from({ length: days }, (_, i) => {
          const k = key(i + 1), has = meetings.filter((x) => dayOf(x.iso) === k), style = i ? undefined : { gridColumnStart: ((first.getUTCDay() + 6) % 7) + 1 };
          const cls = `cal-day ${k === today ? "today" : ""} ${has.length ? has.some((x) => !x.past) ? "has" : "was" : ""}`;
          return has.length
            ? <button key={k} style={style} className={cls} aria-pressed={k === day} aria-label={`${i + 1} ${title}, ${has.length} ${has.length === 1 ? "session" : "sessions"}`} onClick={() => setPicked(k)}>{i + 1}</button>
            : <span key={k} style={style} className={cls} aria-current={k === today ? "date" : undefined}>{i + 1}</span>;
        })}
      </div>
      {list.length > 0 ? <ul className="cal-list">{list.map((x) => <li key={x.id}><Link href={`/sessions/${x.id}`} prefetch={false}>
        <Icon name={x.mode === "chat" ? "talk" : "video"} /><span><strong><LocalTime iso={x.iso} as="time" /></strong> {x.who}</span></Link></li>)}</ul>
        : <p className="muted small">{meetings.length ? "Filled days have a session. Tap one to see it." : "Your sessions will show up here."}</p>}
      <p className="muted small">Times are in your time zone, {timeZone.replace("Calcutta", "Kolkata").replaceAll("_", " ")}.</p>
    </section>
  );
}
