"use client";
import { useActionState } from "react";
import { joinBeta } from "@/app/actions";
import { EYE, HEAD, smooth } from "@/lib/head";

export function Beta() {
  const [result, run, busy] = useActionState(joinBeta, null);
  return (
    <section className="wrap beta" id="apps" aria-labelledby="apps-title">
      <div className="beta-card">
        <div className="beta-words">
          <p className="eyebrow">iOS and Android</p>
          <h2 id="apps-title">Our apps are coming soon</h2>
          {result?.ok ? <p className="beta-done" role="status">{result.message}</p> : <form action={run}>
            <fieldset><legend className="sr">Which phone do you use?</legend>
              {[["ios", "iOS"], ["android", "Android"]].map(([value, label]) => <label key={value}><input type="checkbox" className="sr" name="platform" value={value} defaultChecked={result?.kept?.platforms.includes(value)} />{label}</label>)}
            </fieldset>
            <div className="beta-line">
              <input type="email" name="email" required maxLength={200} autoComplete="email" placeholder="Your email" aria-label="Your email" defaultValue={result?.kept?.email} />
              <button className="cta" disabled={busy}>{busy ? "Sending…" : "Join the beta"}</button>
            </div>
            <input className="sr" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <p role="status" className={result ? "error" : "muted"}>{result?.message ?? "We'll only email you about the beta. Nothing else."}</p>
          </form>}
        </div>
        <svg className="phones" viewBox="0 0 300 250" aria-hidden="true">
          <g className="phone back"><rect x="150" y="22" width="112" height="224" rx="22" /><path d="M192 36h28" /><rect className="bubble" x="164" y="74" width="60" height="26" rx="13" /><rect className="bubble mine" x="190" y="110" width="58" height="26" rx="13" /><rect className="bubble" x="164" y="146" width="44" height="26" rx="13" /></g>
          <g className="phone"><rect x="44" y="8" width="122" height="238" rx="24" /><path d="M90 23h30" /><g className="face" transform="translate(105 128) scale(.3) translate(-1262 -372)"><path d={smooth(HEAD)} /><path d={smooth(EYE)} /></g><circle className="call" cx="105" cy="214" r="12" /></g>
        </svg>
      </div>
    </section>
  );
}
