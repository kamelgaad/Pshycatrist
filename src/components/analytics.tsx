"use client";
import { Button } from "@astryxdesign/core/Button";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { counted } from "@/lib/counted";

type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void } & Record<string, unknown>;
const KEY = "analytics-consent";
const subscribe = (f: () => void) => { window.addEventListener("consent", f); return () => window.removeEventListener("consent", f); };
const choose = (v: "yes" | "no") => { localStorage.setItem(KEY, v); window.dispatchEvent(new Event("consent")); };

/**
 * Google Analytics, on public pages only and only after a yes. Google's script asks
 * the switch below before it sends anything, so it is off as soon as the address changes.
 */
export function Analytics({ id }: { id: string }) {
  const path = usePathname();
  const consent = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY), () => "pending");

  useEffect(() => {
    if (consent !== "yes") return;
    const w = window as unknown as W;
    if (!w.gtag) {
      Object.defineProperty(w, `ga-disable-${id}`, { get: () => !counted(location.pathname) });
      w.dataLayer = [];
      w.gtag = function () { w.dataLayer!.push(arguments); }; // eslint-disable-line prefer-rest-params
      w.gtag("js", new Date());
      w.gtag("config", id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      const s = document.createElement("script");
      s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
      document.head.append(s);
    }
    w.gtag("event", "page_view", { page_location: location.origin + path, page_title: path, page_referrer: "" });
  }, [consent, id, path]);

  if (consent !== null) return null;
  return (
    <div className="consent panel stack" role="region" aria-label="Analytics choice">
      <p>Can we count visits to our public pages with Google Analytics? It never runs in your sessions, or on the pages and blogs about how you feel.</p>
      <div className="row"><Button label="Allow" onClick={() => choose("yes")} /><Button label="No thanks" onClick={() => choose("no")} /></div>
    </div>
  );
}
