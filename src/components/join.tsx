import Link from "next/link";
import { BRAND, JOIN_EARLY_MINUTES, SESSION_MINUTES } from "@/lib/brand";
import { Icon } from "./icons";

const APPLY = "/sign-up?next=%2Fpractice";
const steps = [
  ["Apply", "Create an account and tell us where you're registered. It's one short form."],
  ["We check your registration", "We check with your medical council before you're approved, and email you either way."],
  ["Set your hours", "Choose the hours you're free each week. We use them to decide who takes each session, and email you when one is yours."],
] as const;
const questions = [
  ["Who can join?", "Psychiatrists registered with a medical council. You'll only be given sessions with people in countries where you've told us you're licensed."],
  ["How do sessions work?", `Each one is ${SESSION_MINUTES} minutes, one to one, by video or chat. You choose whether you offer one or both. Everything happens on our website, so there's nothing to install. You can join from ${JOIN_EARLY_MINUTES} minutes before the start.`],
  ["Will my name be public?", "No. We don't list psychiatrists on the site. Someone sees your name, qualifications and registration only once you've been chosen for their session."],
  ["Do people choose me?", "No. Our team matches each person with a psychiatrist, looking at country, language, session type and your hours."],
  ["Do I need to write a report?", "You can write one for the person after a session, on the same page. They find it in their account."],
] as const;

/** What a psychiatrist sees before they have an account. */
export function Join() {
  return (
    <div className="wrap page">
      <div className="stack">
        <h1>See people online, in the hours you choose</h1>
        <p className="lede">{BRAND.name} is looking for registered psychiatrists to see people one to one, by chat or video.</p>
        <div className="row"><Link className="cta" href={APPLY}>Apply to join<Icon name="arrow" /></Link></div>
        <p className="muted">Already have an account? <Link href="/sign-in?next=%2Fpractice">Sign in</Link></p>
      </div>
      <section className="goes" aria-labelledby="join-how"><h2 id="join-how">How joining works</h2>
        <ol>{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol></section>
      <section className="wrap worries" aria-labelledby="join-questions"><h2 id="join-questions">Good to know</h2>
        <div>{questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    </div>
  );
}
