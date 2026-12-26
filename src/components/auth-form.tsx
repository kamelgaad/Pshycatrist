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
const tooMany = "That's a lot of tries in a row. Please wait a minute, then try again.";
const problems: Record<string, string> = {
  EMAIL_NOT_VERIFIED: "Please confirm your email first. We've just sent you a new link.",
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Try again, or choose a new password below.",
  PASSWORD_TOO_SHORT: "Please use at least 10 characters.",
  account_not_linked: "That email already has an account here. Sign in with your password, or choose a new one below.",
  INVALID_TOKEN: "This link has expired or was already used. Ask for a new one from the sign-in page.",
};

const G = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
);

type Props = { kind: Kind; next: string; token?: string; google?: boolean; email?: boolean; problem?: string };
export function AuthForm({ kind, next, token, google, email: byEmail = true, problem }: Props) {
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [error, setError] = useState(problem ? problems[problem] ?? "Google sign-in didn't finish. Please try again." : ""), [done, setDone] = useState(""), [busy, setBusy] = useState(false);
  const q = `?next=${encodeURIComponent(next)}`;

  async function withGoogle() {
    setBusy(true); setError("");
    const res = await authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: `/sign-in${q}` });
    if (res.error) { setBusy(false); setError(res.error.status === 429 ? tooMany : "We couldn't reach Google. Please try again."); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    const res = kind === "in" ? await authClient.signIn.email({ email, password, callbackURL: next })
      : kind === "up" ? await authClient.signUp.email({ name, email, password, callbackURL: next })
      : kind === "forgot" ? await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" })
      : await authClient.resetPassword({ newPassword: password, token: token! });
    setBusy(false);
    if (res.error) {
      setError(problems[res.error.code ?? ""] ?? (res.error.status === 503 ? "We're not open yet. Please come back soon." : res.error.status === 429 ? tooMany : "Something went wrong on our side. Please try again."));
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
      {google && <><button type="button" className="google" onClick={withGoogle} disabled={busy}><G />Continue with Google</button>
        <p className="muted small">Google will know you signed in here. We never tell it anything about your sessions.</p></>}
      {google && byEmail && <p className="or">or</p>}
      {byEmail && <>
      {kind === "up" && <TextInput label="Name" htmlName="name" autoComplete="name" isRequired value={name} onChange={setName} />}
      {kind !== "reset" && <TextInput label="Email" type="email" htmlName="email" autoComplete="email" isRequired value={email} onChange={setEmail} />}
      {kind !== "forgot" && <TextInput label="Password" type="password" htmlName="password" isRequired description={kind === "in" ? undefined : "At least 10 characters"}
        autoComplete={kind === "in" ? "current-password" : "new-password"} value={password} onChange={setPassword} />}
      </>}
      <div role="alert">{error && <p className="error">{error}</p>}</div>
      {byEmail && <><Button type="submit" variant="primary" size="lg" label={copy[kind].button} isLoading={busy} />
      {kind === "in" && <p className="row between"><Link href={`/sign-up${q}`}>New here? Create an account</Link><Link href="/reset-password">Forgot password?</Link></p>}
      {kind === "up" && <p>Already have an account? <Link href={`/sign-in${q}`}>Sign in</Link></p>}</>}
    </form>
  );
}
