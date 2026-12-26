import type { Metadata } from "next";
import { PostCards } from "@/components/post-cards";
import { POSTS } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blogs", alternates: { canonical: "/blogs" },
  description: "Honest answers to questions about anxiety, depression, sleep, loneliness, ADHD, medicine and getting help. Every number links to its source.",
};
export default function Blogs() {
  if (!POSTS.length) return <section className="wrap page empty"><h1>Blogs</h1></section>;
  return (
    <section className="wrap page blog-list">
      <header><h1>Blogs</h1><p className="lede">Questions people ask at 2 am, answered plainly. Every number links to its source.</p></header>
      <PostCards posts={POSTS} level="h2" />
    </section>
  );
}
