"use client";
import { useEffect, useRef } from "react";
import { Icon } from "./icons";
/** A disclosure that closes on a choice, on Escape and on a click elsewhere. */
export function Menu({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const away = (e: Event) => { const d = ref.current; if (d?.open && !(e.target instanceof Node && d.contains(e.target))) d.open = false; };
    const key = (e: KeyboardEvent) => { const d = ref.current; if (e.key === "Escape" && d?.open) { d.open = false; d.querySelector("summary")?.focus(); } };
    document.addEventListener("click", away); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("click", away); document.removeEventListener("keydown", key); };
  }, []);
  return <details className="menu" ref={ref}><summary>{label} <Icon name="down" /></summary>
    <div onClick={(e) => { if ((e.target as Element).closest("a")) ref.current!.open = false; }}>{children}</div></details>;
}
