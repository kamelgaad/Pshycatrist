"use client";
import { useEffect, useRef } from "react";

type Turnstile = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void };
const get = () => (window as unknown as { turnstile?: Turnstile }).turnstile;
let loading: Promise<void> | undefined;
const load = () => loading ??= new Promise<void>((done, fail) => {
  const s = document.createElement("script");
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  s.onload = () => done(); s.onerror = () => { loading = undefined; s.remove(); fail(); };
  document.head.append(s);
});

/** Cloudflare's check that a person is filling in the form. Each answer works once, so change `key` to ask again. */
export function HumanCheck({ siteKey, onToken, onProblem }: { siteKey: string; onToken: (token: string) => void; onProblem: () => void }) {
  const box = useRef<HTMLDivElement>(null), on = useRef({ onToken, onProblem });
  useEffect(() => { on.current = { onToken, onProblem }; });
  useEffect(() => {
    let id: string | undefined, gone = false;
    load().then(() => {
      if (gone || !box.current) return;
      id = get()!.render(box.current, {
        sitekey: siteKey, action: "account", theme: "light", size: box.current.clientWidth < 300 ? "compact" : "flexible",
        callback: (t: string) => on.current.onToken(t), "expired-callback": () => on.current.onToken(""),
        "error-callback": () => { on.current.onToken(""); on.current.onProblem(); return true; },
      });
    }).catch(() => { if (!gone) on.current.onProblem(); });
    return () => { gone = true; if (id) get()?.remove(id); };
  }, [siteKey]);
  return <div ref={box} className="human" />;
}
