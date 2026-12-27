"use client";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import Link from "next/link";
import { useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { HumanCheck } from "./human-check";

type Kind = "in" | "up" | "forgot" | "reset";
const copy = {
  in: { title: "Welcome back", line: "", button: "Sign in" },
  up: { title: "Create your account", line: "It keeps your sessions private to you. We only email you about your account and your sessions.", button: "Create account" },
  forgot: { title: "Forgot your password?", line: "It happens. Tell us your email and we'll send you a link.", button: "Email me a link" },
  reset: { title: "Choose a new password", line: "", button: "Save password" },
} as const;
const wait = "One moment. We're still checking that you're a person.";
const tooMany = "That's a lot of tries in a row. Please wait a minute, then try again.";
const problems: Record<string, string> = {
  signup_disabled: "You're new here. Please agree to the terms below, then continue with Google again.",
  VERIFICATION_FAILED: "We couldn't confirm you're a person. Please try once more.",
  MISSING_RESPONSE: "We couldn't confirm you're a person. Please try once more.",
  INVALID_OTP: "That code isn't right. Check the newest email from us and try again.",
  OTP_EXPIRED: "That code has run out. Ask for a new one below.",
  TOO_MANY_ATTEMPTS: "That's too many tries with this code. Ask for a new one below.",
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Try again, or choose a new password below.",
  PASSWORD_TOO_SHORT: "Please use at least 10 characters.",
  account_not_linked: "That email already has an account here. Sign in with your password, or choose a new one below.",
  INVALID_TOKEN: "This link has expired or was already used. Ask for a new one from the sign-in page.",
};

const G = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
);

type Props = { kind: Kind; next: string; token?: string; google?: boolean; email?: boolean; problem?: string; siteKey?: string };
export function AuthForm({ kind, next, token, google, email: byEmail = true, problem, siteKey }: Props) {
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [error, setError] = useState(problem ? problems[problem] ?? "Google sign-in didn't finish. Please try again." : ""), [done, setDone] = useState(""), [code, setCode] = useState<string>(), [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [agreed, setAgreed] = useState(false), [unticked, setUnticked] = useState(false), box = useRef<HTMLInputElement>(null);
  const [human, setHuman] = useState(""), [round, setRound] = useState(0);
  const check = kind === "reset" ? undefined : siteKey;
  const q = `?next=${encodeURIComponent(next)}`;

  /** Nobody gets an account before ticking the box. */
  function mustAgree() {
    if (kind !== "up" || agreed) return false;
    setError(""); setUnticked(true); box.current?.focus();
    return true;
  }
  async function withGoogle() {
    if (mustAgree()) return;
    setBusy(true); setError("");
    const res = await authClient.signIn.social({ provider: "google", callbackURL: next, requestSignUp: kind === "up", errorCallbackURL: `/sign-in${q}` });
    if (res.error) { setBusy(false); setError(res.error.status === 429 ? tooMany : "We couldn't reach Google. Please try again."); }
  }

  const say = (e: { code?: string; status: number }) => setError(problems[e.code ?? ""] ?? (e.status === 503 ? "We're not open yet. Please come back soon." : e.status === 429 ? tooMany : "Something went wrong on our side. Please try again."));
  const askAgain = () => { setHuman(""); setRound((n) => n + 1); };
  const headers = () => (check ? { headers: { "x-captcha-response": human } } : undefined);

  async function confirm(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setNote("");
    const res = await authClient.emailOtp.verifyEmail({ email, otp: code!.replace(/\D/g, "") });
    setBusy(false);
    // Someone who confirmed earlier gets no new session, so the sign-in page takes over.
    if (res.error) say(res.error); else location.assign(res.data.token ? next : `/sign-in${q}`);
  }
  async function newCode() {
    if (check && !human) return setError(wait);
    setBusy(true); setError(""); setNote("");
    const res = await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification", fetchOptions: headers() });
    setBusy(false); askAgain();
    if (res.error) say(res.error); else setNote("A new code is on its way. The old one no longer works.");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mustAgree()) return;
    if (check && !human) return setError(wait);
    setBusy(true); setError("");
    const fetchOptions = headers();
    const res = kind === "in" ? await authClient.signIn.email({ email, password, callbackURL: next, fetchOptions })
      : kind === "up" ? await authClient.signUp.email({ name, email, password, callbackURL: next, fetchOptions, ...{ terms: agreed } })
      : kind === "forgot" ? await authClient.requestPasswordReset({ email, redirectTo: "/reset-password", fetchOptions })
      : await authClient.resetPassword({ newPassword: password, token: token! });
    setBusy(false);
    if (kind !== "reset") askAgain();
    if (res.error?.code === "EMAIL_NOT_VERIFIED") setCode("");
    else if (res.error) say(res.error);
    else if (kind === "in") location.assign(next);
    else if (kind === "up") setCode("");
    else if (kind === "forgot") setDone("If that address has an account, a link is on its way.");
    else location.assign("/sign-in"); // eslint-disable-line
  }

  if (done) return <div className="panel stack"><h1>Check your email</h1><p>{done}</p></div>;
  const person = byEmail && check && <HumanCheck key={round} siteKey={check} onToken={(t) => { setHuman(t); if (t) setError((e) => (e === wait ? "" : e)); }}
    onProblem={() => setError("The check that you're a person didn't load. Please refresh the page, or turn off your ad blocker for this site.")} />;
  if (code !== undefined) return (
    <form className="panel stack" onSubmit={confirm}>
      <h1>Check your email</h1>
      <p>If <strong>{email}</strong> is new here, we&apos;ve sent it a 6-digit code. It can take a minute, and sometimes lands in spam.</p>
      <TextInput label="Code" htmlName="code" autoComplete="one-time-code" inputMode="numeric" isRequired hasAutoFocus value={code} onChange={setCode} />
      <div role="alert">{error && <p className="error">{error}</p>}</div>
      <Button type="submit" variant="primary" size="lg" label="Confirm" isLoading={busy} isDisabled={code.replace(/\D/g, "").length !== 6} />
      <p role="status" className="muted">{note}</p>
      {person}
      <p className="row between"><button type="button" className="link" onClick={newCode} disabled={busy}>Send a new code</button><button type="button" className="link" onClick={() => { setCode(undefined); setError(""); setNote(""); }}>Use a different email</button></p>
    </form>
  );
  return (
    <form className="panel stack" onSubmit={submit}>
      <h1>{copy[kind].title}</h1>
      {next.startsWith("/book") && (kind === "in" || kind === "up") ? <p className="muted">You&apos;ll come straight back to your booking.</p> : copy[kind].line && <p className="muted">{copy[kind].line}</p>}
      {error === problems.signup_disabled && <p role="alert">{error}</p>}
      {kind === "up" && <div className="agree">
        <label><input ref={box} type="checkbox" checked={agreed} aria-invalid={unticked} aria-describedby="agree-error" onChange={(e) => { setAgreed(e.target.checked); setUnticked(false); }} />
          <span>I agree to the <a href="/terms" target="_blank">Terms of service</a> and <a href="/privacy" target="_blank">Privacy policy</a>.</span></label>
        <p id="agree-error" role="alert" className="error">{unticked && "Please tick this box first."}</p>
      </div>}
      {google && <><button type="button" className="google" onClick={withGoogle} disabled={busy}><G />Continue with Google</button>
        <p className="muted small">Google will know you signed in here. We never tell it anything about your sessions.</p></>}
      {google && byEmail && <p className="or">or</p>}
      {byEmail && <>
      {kind === "up" && <TextInput label="Name" htmlName="name" autoComplete="name" isRequired value={name} onChange={setName} />}
      {kind !== "reset" && <TextInput label="Email" type="email" htmlName="email" autoComplete="email" isRequired value={email} onChange={setEmail} />}
      {kind !== "forgot" && <TextInput label="Password" type="password" htmlName="password" isRequired description={kind === "in" ? undefined : "At least 10 characters"}
        autoComplete={kind === "in" ? "current-password" : "new-password"} value={password} onChange={setPassword} />}
      </>}
      {person}
      <div role="alert">{error && error !== problems.signup_disabled && <p className="error">{error}</p>}</div>
      {byEmail && <><Button type="submit" variant="primary" size="lg" label={copy[kind].button} isLoading={busy} />
      {kind === "in" && <p className="row between"><Link href={`/sign-up${q}`}>New here? Create an account</Link><Link href="/reset-password">Forgot password?</Link></p>}
      {kind === "up" && <p>Already have an account? <Link href={`/sign-in${q}`}>Sign in</Link></p>}</>}
    </form>
  );
}
