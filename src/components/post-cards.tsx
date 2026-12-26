import Link from "next/link";
import { minutes, plain, type Post } from "@/lib/posts";

/** The question on top, and one number from the answer below it. */
export const PostCards = ({ posts, level: H = "h3" }: { posts: Post[]; level?: "h2" | "h3" }) => (
  <ul className="post-cards">{posts.map((p) => (
    <li key={p.slug}><Link className="post-card" href={`/blogs/${p.slug}`} prefetch={false}>
      <H>{p.title}</H><span className="muted small">{minutes(p)} minute read</span>
      <span className="post-fact"><strong>{p.numbers[0].value}</strong><span>{plain(p.numbers[0].label)}</span></span>
    </Link></li>
  ))}</ul>
);
