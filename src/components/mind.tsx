import Link from "next/link";
import { TOPICS } from "@/lib/topics";

export const Lines = ({ not }: { not?: string }) => (
  <ul className="lines">{TOPICS.filter((t) => t.slug !== not).map((t) => <li key={t.slug}><Link className="line" href={`/mind/${t.slug}`} prefetch={false}>{t.line}</Link></li>)}</ul>
);

export function Mind() {
  if (!TOPICS.length) return null;
  return (
    <section className="wrap mind" id="mind" aria-labelledby="mind-title">
      <h2 id="mind-title">What&apos;s on your mind?</h2>
      <p className="muted">Tap the one that sounds like you. No score, no label.</p>
      <Lines />
    </section>
  );
}
