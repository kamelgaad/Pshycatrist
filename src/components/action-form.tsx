"use client";
import { Button } from "@astryxdesign/core/Button";
import { useActionState } from "react";
import type { Result } from "@/app/actions";
export function ActionForm({ action, label, variant = "secondary", className, children }: {
  action: (prev: Result | null, form: FormData) => Promise<Result>; label: string;
  variant?: "primary" | "secondary" | "destructive"; className?: string; children?: React.ReactNode;
}) {
  const [result, run, busy] = useActionState(action, null);
  return (
    <form action={run} className="stack">
      <div className={className}>{children}</div>
      <p role="status" className={result && !result.ok ? "error" : undefined}>{result?.message}</p>
      <div><Button type="submit" variant={variant} label={label} isLoading={busy} /></div>
    </form>
  );
}
