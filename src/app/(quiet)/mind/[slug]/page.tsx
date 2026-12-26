import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crisis } from "@/components/frame";
import { Icon } from "@/components/icons";
import { Lines } from "@/components/mind";
import { OwnWords } from "@/components/own-words";
import { TryOne } from "@/components/try-one";
import { Untangle } from "@/components/untangle";
import { BRAND, SESSION_MINUTES } from "@/lib/brand";
import { TOPICS } from "@/lib/topics";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return TOPICS.find((t) => t.slug === slug) ?? notFound(); };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const t = await find(props), url = `/mind/${t.slug}`;
  return {
    title: t.title, description: t.description, alternates: { canonical: url }, openGraph: { title: t.title, description: t.description, url, type: "article" },
    referrer: "no-referrer", // The next site never learns which page you came from.
    robots: t.reviewed ? undefined : { index: false },
  };
}

/** Lives outside (site), so Google Analytics is never loaded here. */
export default async function MindPage(props: Props) {
  const t = await find(props), r = t.reviewed;
  const data = r && {
    "@context": "https://schema.org", "@type": "MedicalWebPage", name: t.title, description: t.description, lastReviewed: r.on,
    reviewedBy: { "@type": "Person", name: r.by, honorificSuffix: r.qualifications }, publisher: { "@type": "Organization", name: BRAND.name },
  };
  return (
    <article className="wrap topic">
      {data && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }} />}
      <header><h1>{t.line}</h1><p className="lead">You&apos;re not the only one. Many people carry this and rarely say it.</p><Untangle /></header>
      {t.urgent && <aside className="urgent" aria-label="Urgent help"><p>{t.urgent}</p><Crisis /></aside>}
      <div className="topic-body">
        <section><h2>How it can feel</h2><p>{t.feels}</p></section>
        <section><h2>What can be behind it</h2><p>{t.behind}</p></section>
      </div>
      <TryOne steps={t.today} />
      <section className="talk"><h2>When to talk to someone</h2><p>{t.talk}</p></section>
      <p className="muted small">{r
        ? <>Checked by {r.by}, {r.qualifications}, on {new Date(r.on).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" })}. </>
        : <strong>Draft. A psychiatrist hasn&apos;t checked this page yet, so the live site hides it. </strong>}
        This is general information, not a diagnosis.</p>
      <aside className="topic-book"><div><h2>You don&apos;t have to find the right words</h2><p>{SESSION_MINUTES} private minutes with a psychiatrist, by chat or video.</p></div>
        <OwnWords />
        <Link className="cta" href="/book">Book a session<Icon name="arrow" /></Link></aside>
      {TOPICS.length > 1 && <nav className="topic-more" aria-labelledby="more"><h2 id="more">Something else?</h2><Lines not={t.slug} /></nav>}
    </article>
  );
}
