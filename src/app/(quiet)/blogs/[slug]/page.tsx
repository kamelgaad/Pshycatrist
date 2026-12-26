import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crisis } from "@/components/frame";
import { Icon } from "@/components/icons";
import { PostCards } from "@/components/post-cards";
import { Blocks, Rich } from "@/components/rich";
import { BRAND, SESSION_MINUTES } from "@/lib/brand";
import { anchor, minutes, plain, POSTS, quotable, sourcesOf } from "@/lib/posts";
import { TOPICS } from "@/lib/topics";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return POSTS.find((p) => p.slug === slug) ?? notFound(); };
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await find(props), url = `/blogs/${p.slug}`;
  return {
    title: p.title, description: p.description, alternates: { canonical: url },
    openGraph: { title: p.title, description: p.description, url, type: "article", publishedTime: p.written, modifiedTime: p.reviewed?.on ?? p.written },
    referrer: "no-referrer", // The next site never learns which page you came from.
    robots: p.reviewed ? undefined : { index: false },
  };
}

/** Lives outside (site), so Google Analytics is never loaded here: which post you read says something about your health. */
export default async function PostPage(props: Props) {
  const p = await find(props), r = p.reviewed, sources = sourcesOf(p), topic = TOPICS.find((t) => t.slug === p.mind);
  const at = (path: string) => new URL(path, process.env.APP_URL ?? "http://localhost:3000").href, url = at(`/blogs/${p.slug}`);
  const org = { "@type": "Organization", name: BRAND.name, url: at("/") };
  const data = {
    "@context": "https://schema.org", "@graph": [
      {
        "@type": ["Article", "MedicalWebPage"], "@id": `${url}#article`, url, headline: p.title, name: p.title, description: p.description, abstract: plain(p.answer.join(" ")), inLanguage: "en",
        datePublished: p.written, dateModified: r?.on ?? p.written, author: org, publisher: org, isAccessibleForFree: true,
        ...(r && { lastReviewed: r.on, reviewedBy: { "@type": "Person", name: r.by, honorificSuffix: r.qualifications } }),
        citation: sources.map((s) => ({ "@type": s.where ? "ScholarlyArticle" : "WebPage", name: s.title, author: s.by, url: s.url })),
      },
      { "@type": "FAQPage", "@id": `${url}#questions`, mainEntity: p.sections.map((s) => ({ "@type": "Question", name: s.q, url: `${url}#${anchor(s.q)}`, acceptedAnswer: { "@type": "Answer", text: quotable(s) } })) },
      { "@type": "BreadcrumbList", itemListElement: [["Blogs", at("/blogs")], [p.title, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
    ],
  };
  return (
    <article className="wrap post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }} />
      <header>
        <p className="post-back"><Link href="/blogs">Blogs</Link></p>
        <h1>{p.title}</h1>
        <p className="muted small">{r ? <>Checked by {r.by}, {r.qualifications}, on <time dateTime={r.on}>{day(r.on)}</time></> : <strong>Draft. A psychiatrist hasn&apos;t checked this post yet, so the live site hides it</strong>} · Written <time dateTime={p.written}>{day(p.written)}</time> · {minutes(p)} minute read</p>
      </header>
      <section className="post-answer" aria-labelledby="short"><h2 id="short">The short answer</h2>{p.answer.map((t) => <p key={t}><Rich text={t} /></p>)}</section>
      {p.urgent && <aside className="urgent" aria-label="Urgent help"><p>{p.urgent}</p><Crisis /></aside>}
      <section aria-labelledby="numbers"><h2 id="numbers">The numbers</h2>
        <dl className="post-numbers">{p.numbers.map((n) => <div key={n.label}><dt>{n.value}</dt><dd><Rich text={n.label} /></dd></div>)}</dl></section>
      <details className="post-contents"><summary>{p.sections.length} questions answered here<Icon name="down" /></summary>
        <ol>{p.sections.map((s) => <li key={s.q}><a href={`#${anchor(s.q)}`}>{s.q}</a></li>)}</ol></details>
      <div className="post-body">{p.sections.map((s) => <section key={s.q}><h2 id={anchor(s.q)}>{s.q}</h2><Blocks blocks={s.a} /></section>)}</div>
      <section className="post-body" aria-labelledby="limits"><h2 id="limits">What these numbers can&apos;t tell you</h2><Blocks blocks={[p.limits]} />
        <p className="muted small">This is general information, not a diagnosis. Don&apos;t start, stop or change a medicine because of it. Talk to a doctor first.</p></section>
      <aside className="topic-book"><div><h2>Would it help to talk it through?</h2><p>{SESSION_MINUTES} private minutes with a psychiatrist, by chat or video. You don&apos;t need the right words.</p></div>
        <p className="row"><Link className="cta" href="/book">Book a session<Icon name="arrow" /></Link>{topic && <Link href={`/mind/${topic.slug}`} prefetch={false}>{topic.line}</Link>}</p></aside>
      <section className="post-sources" aria-labelledby="sources"><h2 id="sources">Sources</h2>
        <ol>{sources.map((s) => <li key={s.id}>{s.by}. <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>. {s.where && <><cite>{s.where}</cite>, </>}{s.date}.</li>)}</ol></section>
      <nav className="post-more" aria-labelledby="more"><h2 id="more">Read next</h2><PostCards posts={POSTS.filter((o) => p.related.includes(o.slug))} /></nav>
    </article>
  );
}
