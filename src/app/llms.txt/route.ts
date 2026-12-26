import { BRAND } from "@/lib/brand";
import { anchor, plain, POSTS } from "@/lib/posts";

export const dynamic = "force-dynamic";
/** A plain-text guide for AI assistants: each post, its short answer, and a link to every question. */
export function GET() {
  const at = (path: string) => new URL(path, process.env.APP_URL ?? "http://localhost:3000").href;
  const posts = POSTS.map((p) => [
    `### [${p.title}](${at(`/blogs/${p.slug}`)})`, plain(p.answer.join(" ")),
    p.numbers.map((n) => `- ${n.value}: ${plain(n.label)}`).join("\n"),
    `Questions answered:\n${p.sections.map((s) => `- [${s.q}](${at(`/blogs/${p.slug}`)}#${anchor(s.q)})`).join("\n")}`,
  ].join("\n\n"));
  const text = [`# ${BRAND.name}`, `> One-to-one sessions with a psychiatrist, by chat or video.`, `- [Book a session](${at("/book")})\n- [Privacy](${at("/privacy")})`,
    ...(posts.length ? ["## Blogs", "Each number links to its original source on the page. General information, not a diagnosis.", ...posts] : [])].join("\n\n");
  return new Response(`${text}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
