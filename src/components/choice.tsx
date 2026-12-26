"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./icons";

export type Option = { value: string; label: string; note?: string };
/** The site's one dropdown: a button that opens a list. Arrows, Home, End, typing, Enter and Escape all work. */
export function Choice({ label, placeholder, options, value, onChange, icon, empty, className = "" }: {
  label: string; placeholder?: string; options: Option[]; value: string; onChange: (value: string) => void;
  icon?: React.ComponentProps<typeof Icon>["name"]; empty?: string; className?: string;
}) {
  const id = useId(), box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false), [active, setActive] = useState(0), [place, setPlace] = useState({ up: false, room: 320 });
  const chosen = options.findIndex((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!(e.target instanceof Node && box.current?.contains(e.target))) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const list = box.current?.querySelector<HTMLElement>("[role=listbox]"), row = list?.children[active] as HTMLElement | undefined;
    if (!list || !row) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop - 8;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight + 8;
  }, [open, active]);

  const show = () => {
    const r = button.current!.getBoundingClientRect(), below = innerHeight - r.bottom - 52, up = below < 200 && r.top > below;
    setPlace({ up, room: Math.max(160, Math.min(320, up ? r.top - 52 : below)) });
    setActive(Math.max(0, chosen)); setOpen(true);
  };
  const pick = (i: number) => { if (options[i]) onChange(options[i].value); setOpen(false); button.current?.focus(); };
  const keys = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (e.key === "Tab") return setOpen(false);
    if (e.key === "Escape") { if (open) { e.preventDefault(); setOpen(false); } return; }
    if (e.key === "Enter" || (e.key === " " && Date.now() - typed.current.at > 600)) { e.preventDefault(); return open ? pick(active) : show(); }
    const to = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: last }[e.key];
    if (to !== undefined) { e.preventDefault(); return open ? setActive(Math.max(0, Math.min(last, to))) : show(); }
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    const now = Date.now(), text = (now - typed.current.at > 600 ? "" : typed.current.text) + e.key.toLowerCase();
    typed.current = { text, at: now };
    if (!open) show();
    const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(text));
    if (hit >= 0) setActive(hit);
  };

  return (
    <div className={`choice ${className}`} ref={box} data-open={open || undefined}>
      <button ref={button} type="button" role="combobox" aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`}
        aria-activedescendant={open && options.length ? `${id}-${active}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={keys}>
        {icon && <Icon name={icon} />}<span className={chosen < 0 ? "unset" : undefined}>{options[chosen]?.label ?? placeholder}</span><Icon name="down" />
      </button>
      {open && <div className={`choices${place.up ? " up" : ""}`}>
        <ul role="listbox" id={`${id}-list`} aria-label={label} style={{ maxHeight: place.room }}>
          {options.map((o, i) => (
            <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === chosen} data-active={i === active || undefined}
              onPointerMove={() => setActive(i)} onClick={() => pick(i)}><span>{o.label}</span>{o.note && <span className="note">{o.note}</span>}<Icon name="check" /></li>
          ))}
        </ul>
        {!options.length && <p role="status">{empty}</p>}
      </div>}
    </div>
  );
}
