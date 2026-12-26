"use client";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Choice } from "./choice";
import { FREE_CANCEL_HOURS, MODES } from "@/lib/brand";
import { MAX_WORDS, setWords, useWords } from "@/lib/words";
import { LocalTime, useTimeZone } from "./local-time";
import { ChatArt, VideoArt } from "./mode-art";

type Mode = "chat" | "video";
export function BookingForm(p: {
  times: Record<Mode, number[]>; prices: Record<Mode, string>; languages: string[]; language?: string;
  first: { mode?: Mode; at?: number; day?: string }; signedIn: boolean; returning: boolean; refundableFrom: number;
}) {
  const router = useRouter(), zone = useTimeZone("Asia/Kolkata");
  const [mode, setMode] = useState(p.first.mode);
  const [picked, setPicked] = useState(p.first.at);
  const [day, setDay] = useState(p.first.day);
  const note = useWords();
  const [someoneNew, setSomeoneNew] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const key = new Intl.DateTimeFormat("en-CA", { timeZone: zone });
  const days = Map.groupBy(mode ? p.times[mode] : [], (t) => key.format(t));
  const at = mode && picked && p.times[mode].includes(picked) ? picked : undefined;
  const today = day && days.has(day) ? day : at ? key.format(at) : [...days.keys()][0];
  const here = (change: { language?: string | null } = {}) => {
    const all = { mode, at, language: p.language, ...change };
    return `/book?${new URLSearchParams(Object.entries(all).flatMap(([k, v]) => (v ? [[k, String(v)]] : [])))}`;
  };

  async function pay() {
    if (!consent) return setError("Please tick the box above first.");
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ startsAt: new Date(at!).toISOString(), mode, language: p.language, someoneNew, note: note || undefined, consent }),
      });
      const out = await res.json() as { url?: string; error?: string };
      if (out.url) { setWords(""); location.assign(out.url); return; }
      setError(out.error ?? "Something went wrong on our side. You haven't been charged. Please try again.");
    } catch { setError("We couldn't reach our server. You haven't been charged. Please try again."); }
    setBusy(false);
  }

  return (
    <div className="flow">
      <fieldset className="modes pick"><legend className="sr">Chat or video</legend>{(["chat", "video"] as const).map((m) => (
        <label key={m} className={`mode mode-${m}`}>
          <input type="radio" name="mode" className="sr" checked={mode === m} onChange={() => { setMode(m); setError(""); }} />
          {m === "chat" ? <ChatArt /> : <VideoArt />}
          <span className="mode-foot"><strong>{MODES[m].label}</strong><span className="price">{p.prices[m]}</span><small>{MODES[m].line}</small></span>
        </label>
      ))}</fieldset>

      {mode && <section className="panel reveal stack" aria-labelledby="when">
        <div className="row between"><h2 id="when">When suits you?</h2>
          {p.languages.length > 1 && <Choice className="small end" label="Language" value={p.language ?? ""} onChange={(language) => router.replace(here({ language }), { scroll: false })}
            options={[{ value: "", label: "Any language" }, ...p.languages.map((l) => ({ value: l, label: l }))]} />}</div>
        {days.size ? <>
          <div className="days" role="group" aria-label="Day">{[...days].map(([k, s]) => (
            <button key={k} type="button" aria-pressed={k === today} onClick={() => { setDay(k); setPicked(undefined); }}><LocalTime iso={new Date(s[0]).toISOString()} as="day" /></button>
          ))}</div>
          <div className="times" role="group" aria-label="Time">{(days.get(today) ?? []).map((t) => (
            <button key={t} type="button" aria-pressed={t === at} onClick={() => { setDay(today); setPicked(t); setError(""); }}><LocalTime iso={new Date(t).toISOString()} as="time" /></button>
          ))}</div>
        </> : <p>Every time in the next two weeks is taken. Please look again tomorrow.</p>}
      </section>}

      {mode && at && <section className="panel reveal stack" aria-label="Your session">
        <p className="total"><LocalTime iso={new Date(at).toISOString()} /><b>{p.prices[mode]}</b></p>
        {p.signedIn ? <>
          <TextArea label="Anything to share first?" isOptional description="A few words is plenty. Only your psychiatrist can read them." rows={note ? 4 : 2} maxLength={MAX_WORDS} value={note} onChange={setWords} />
          {p.returning && <CheckboxInput label="Match me with someone new" description="You don't have to say why." value={someoneNew} onChange={setSomeoneNew} />}
          <CheckboxInput label="I agree to online care, and I know this isn't for emergencies." value={consent} onChange={(v) => { setConsent(v); setError(""); }} />
          <div role="alert">{error && <p className="error">{error}</p>}</div>
          <Button variant="primary" size="lg" label={`Pay ${p.prices[mode]}`} isLoading={busy} onClick={pay} />
        </> : <Button variant="primary" size="lg" label="Sign in to book" href={`/sign-in?next=${encodeURIComponent(here())}`} />}
        {!p.signedIn && note && <p className="muted small">What you wrote is still here. You can read it over after you sign in.</p>}
        <p className="muted small">We&apos;ll match you with a registered psychiatrist who&apos;s free then. {at >= p.refundableFrom
          ? `Cancel ${FREE_CANCEL_HOURS} hours or more before and you get all your money back.`
          : `This session starts in less than ${FREE_CANCEL_HOURS} hours, so it can't be refunded if you cancel.`}</p>
      </section>}
    </div>
  );
}
