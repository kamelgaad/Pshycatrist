"use client";
import { useState } from "react";
import type { Topic } from "@/lib/topics";

/** One small step and a moment to do it. A step with a moment is easier to keep than advice. Nothing is saved or sent. */
export function TryOne({ steps }: { steps: Topic["today"] }) {
  const [picked, setPicked] = useState<number>();
  const [when, setWhen] = useState<string>();
  const step = picked === undefined ? undefined : steps[picked];
  return (
    <section className="try" aria-labelledby="try">
      <h2 id="try">Pick one small thing</h2>
      <fieldset className="steps"><legend className="sr">Pick one small thing</legend>{steps.map((s, i) => (
        <label key={s.do} className="step"><input type="radio" name="step" className="sr" checked={picked === i} onChange={() => { setPicked(i); setWhen(undefined); }} /><span>{s.do}</span></label>
      ))}</fieldset>
      {step && <div className="when reveal" key={picked}><h3 id="when-title">When?</h3>
        <div className="row" role="group" aria-labelledby="when-title">{step.when.map((w) => <button key={w} type="button" aria-pressed={when === w} onClick={() => setWhen(w)}>{w}</button>)}</div></div>}
      <div role="status">{step && when && <p className="plan reveal" key={when}><strong>{when}:</strong> {step.do}<span>That&apos;s enough for now.</span></p>}</div>
    </section>
  );
}
