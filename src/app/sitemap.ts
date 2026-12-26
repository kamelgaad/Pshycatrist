import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/posts";
import { TOPICS } from "@/lib/topics";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const at = (path: string) => new URL(path, process.env.APP_URL ?? "http://localhost:3000").href;
  return [...["/", "/book", "/privacy", "/terms"].map((p) => ({ url: at(p) })), ...(POSTS.some((p) => p.reviewed) ? [{ url: at("/blogs") }] : []),
    ...POSTS.filter((p) => p.reviewed).map((p) => ({ url: at(`/blogs/${p.slug}`), lastModified: p.reviewed!.on })), ...TOPICS.filter((t) => t.reviewed).map((t) => ({ url: at(`/mind/${t.slug}`), lastModified: t.reviewed!.on }))];
}
