"use client";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type Kind = "in" | "up" | "forgot" | "reset";
const copy = {
  in: { title: "Welcome back", line: "", button: "Sign in" },
  up: { title: "Create your account", line: "It keeps your sessions private to you. We only email you about your account and your sessions.", button: "Create account" },
  forgot: { title: "Forgot your password?", line: "It happens. Tell us your email and we'll send you a link.", button: "Email me a link" },
  reset: { title: "Choose a new password", line: "", button: "Save password" },
} as const;
const problems: Record<string, string> = {
  EMAIL_NOT_VERIFIED: "Please confirm your email first. We've just sent you a new link.",
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Try again, or choose a new password below.",
  PASSWORD_TOO_SHORT: "Please use at least 10 characters.",
  INVALID_TOKEN: "This link has expired or was already used. Ask for a new one from the sign-in page.",
};

export function AuthForm({ kind, next, token }: { kind: Kind; next: string; token?: string }) {
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [error, setError] = useState(""), [done, setDone] = useState(""), [busy, setBusy] = useState(false);
  const q = `?next=${encodeURIComponent(next)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const res = kind === "in" ? await authClient.signIn.email({ email, password, callbackURL: next })
      : kind === "up" ? await authClient.signUp.email({ name, email, password, callbackURL: next })
      : kind === "forgot" ? await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" })
      : await authClient.resetPassword({ newPassword: password, token: token! });
    setBusy(false);
    if (res.error) {
      setError(problems[res.error.code ?? ""] ?? (res.error.status === 503 ? "We're not open yet. Please come back soon." : res.error.status === 429 ? "That's a lot of tries in a row. Please wait a minute, then try again." : "Something went wrong on our side. Please try again."));
    } else if (kind === "in") location.assign(next);
    else if (kind === "up") setDone(`We've sent a link to ${email}. Open it and you're in.`);
    else if (kind === "forgot") setDone("If that address has an account, a link is on its way.");
    else location.assign("/sign-in"); // eslint-disable-line
  }

  if (done) return <div className="panel stack"><h1>Check your email</h1><p>{done}</p></div>;
  return (
    <form className="panel stack" onSubmit={submit}>
      <h1>{copy[kind].title}</h1>
      {next.startsWith("/book") && (kind === "in" || kind === "up") ? <p className="muted">You&apos;ll come straight back to your booking.</p> : copy[kind].line && <p className="muted">{copy[kind].line}</p>}
      {kind === "up" && <TextInput label="Name" htmlName="name" autoComplete="name" isRequired value={name} onChange={setName} />}
      {kind !== "reset" && <TextInput label="Email" type="email" htmlName="email" autoComplete="email" isRequired value={email} onChange={setEmail} />}
      {kind !== "forgot" && <TextInput label="Password" type="password" htmlName="password" isRequired description={kind === "in" ? undefined : "At least 10 characters"}
        autoComplete={kind === "in" ? "current-password" : "new-password"} value={password} onChange={setPassword} />}
      <div role="alert">{error && <p className="error">{error}</p>}</div>
      <Button type="submit" variant="primary" size="lg" label={copy[kind].button} isLoading={busy} />
      {kind === "in" && <p className="row between"><Link href={`/sign-up${q}`}>New here? Create an account</Link><Link href="/reset-password">Forgot password?</Link></p>}
      {kind === "up" && <p>Already have an account? <Link href={`/sign-in${q}`}>Sign in</Link></p>}
    </form>
  );
}
