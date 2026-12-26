"use client";
import { useState, useTransition } from "react";
import { writeReport, type Result } from "@/app/actions";
import type { Report } from "@/lib/report";

const fields = [
  ["summary", "What you talked about", "Your client reads this. Plain words help.", 5],
  ["plan", "Plan until next time", "Optional. Things to try, notice or bring.", 4],
  ["next", "When to meet again", "Optional. For example: in two weeks.", 1],
] as const;

export function ReportForm({ id, initial }: { id: string; initial: Report | null }) {
  const [text, setText] = useState<Report>(initial ?? { summary: "", plan: "", next: "" });
  const [result, setResult] = useState<Result | null>(null);
  const [busy, start] = useTransition();
  return (
    <form className="write" onSubmit={(e) => { e.preventDefault(); start(async () => setResult(await writeReport(id, text).catch(() => ({ ok: false, message: "That didn't save. Check your connection and try again. Your text is still here." })))); }}>
      {fields.map(([name, label, hint, rows]) => (
        <label key={name} className="field"><span>{label}</span><small>{hint}</small>
          <textarea name={name} rows={rows} required={name === "summary"} maxLength={name === "next" ? 200 : 4000} value={text[name]} onChange={(e) => { setText({ ...text, [name]: e.target.value }); setResult(null); }} /></label>
      ))}
      <div className="row"><button type="submit" className="cta" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Share with client"}</button>
        <p role="status" className={result && !result.ok ? "error" : undefined}>{result?.message}</p></div>
    </form>
  );
}
