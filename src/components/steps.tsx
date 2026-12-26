import { FREE_CANCEL_HOURS, SESSION_MINUTES } from "@/lib/brand";

/** What happens, before anyone has to ask. */
export function Steps() {
  return (
    <section className="wrap goes" id="how" aria-labelledby="goes">
      <h2 id="goes">How it goes</h2>
      <ol>
        <li><h3>Pick a time</h3><p>Chat or video, whenever suits you.</p></li>
        <li><h3>We find your psychiatrist</h3><p>Someone registered, checked by us and free then. We email you as soon as that&apos;s set, and you&apos;ll see who they are before you meet.</p></li>
        <li><h3>Start anywhere</h3><p>You have {SESSION_MINUTES} minutes. &ldquo;I don&apos;t know where to start&rdquo; is a good first line.</p></li>
      </ol>
    </section>
  );
}

const worries = [
  ["Is this serious enough?", "If it's on your mind, that's reason enough. You don't have to wait for it to get worse."],
  ["What if I don't know what to say?", "Then say that. You can also write a few words when you book, so you don't have to start out loud."],
  ["Will anyone find out?", "Our emails never say what a session is about. Your notes and messages are encrypted, and on this site only you and your psychiatrist can open them. If someone's life is in danger, your psychiatrist may need to get help."],
  ["What if we don't get along?", "It happens. Next time you book, ask for someone new. You don't have to say why."],
  ["What if I change my mind?", `Cancel ${FREE_CANCEL_HOURS} hours or more before and you get all your money back. No reason needed.`],
] as const;

/** The worries that keep people from booking, answered plainly. */
export const Worries = () => (
  <section className="wrap worries" aria-labelledby="worries">
    <h2 id="worries">You might be wondering</h2>
    <div>{worries.map(([q, a]) => <details key={q} name="worry"><summary>{q}</summary><p>{a}</p></details>)}</div>
  </section>
);
