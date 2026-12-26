"use client";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { useState } from "react";
import { saveHours, type Result } from "@/app/actions";
import { Choice } from "./choice";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const text = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const mins = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

const clock = (t: string) => { const m = mins(t); return `${Math.floor(m / 60) % 12 || 12}:${t.slice(3)} ${m < 720 ? "am" : "pm"}`; };
const QUARTERS = Array.from({ length: 96 }, (_, i) => text(i * 15));
/** Quarter hours, plus whatever was saved before. */
const clocks = (now: string) => [...new Set([...QUARTERS, now])].sort().map((t) => ({ value: t, label: clock(t) }));

export function Hours({ initial, timeZone }: { initial: { weekday: number; startMinute: number; endMinute: number }[]; timeZone: string }) {
  const [week, setWeek] = useState(DAYS.map((_, d) => {
    const w = initial.find((x) => x.weekday === d);
    return { on: !!w, start: text(w?.startMinute ?? 600), end: text(w?.endMinute ?? 1020) };
  }));
  const [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState(false);
  const set = (d: number, change: Partial<typeof week[number]>) => setWeek(week.map((w, i) => (i === d ? { ...w, ...change } : w)));
  return (
    <div className="stack">
      <p className="muted">Times are in {timeZone.replaceAll("_", " ")}. Clients can book on the hour from your start time.</p>
      <ul className="hours">{[1, 2, 3, 4, 5, 6, 0].map((d) => <li key={d}>
        <CheckboxInput label={DAYS[d]} value={week[d].on} onChange={(on) => set(d, { on })} />
        {week[d].on ? <span className="row">
          <Choice className="small" label={`${DAYS[d]} start`} value={week[d].start} options={clocks(week[d].start)} onChange={(start) => set(d, { start })} />to
          <Choice className="small end" label={`${DAYS[d]} end`} value={week[d].end} options={clocks(week[d].end)} onChange={(end) => set(d, { end })} /></span> : <span className="muted">Not working</span>}
      </li>)}</ul>
      <p role="status" className={result && !result.ok ? "error" : undefined}>{result?.message}</p>
      <div><Button variant="primary" label="Save hours" isLoading={busy} onClick={async () => {
        setBusy(true);
        setResult(await saveHours(week.flatMap((w, weekday) => (w.on ? [{ weekday, startMinute: mins(w.start), endMinute: mins(w.end) }] : []))));
        setBusy(false);
      }} /></div>
    </div>
  );
}
