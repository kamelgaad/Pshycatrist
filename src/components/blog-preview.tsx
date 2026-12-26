import Link from "next/link";
import { POSTS } from "@/lib/posts";
import { PostCards } from "./post-cards";

/** Three posts on the homepage. Nothing shows until a post has been checked. */
export function BlogPreview() {
  if (!POSTS.length) return null;
  return (
    <section className="wrap posts" aria-labelledby="posts">
      <div className="posts-top"><h2 id="posts">Questions people ask</h2><Link href="/blogs">All blogs</Link></div>
      <PostCards posts={POSTS.slice(0, 3)} />
    </section>
  );
}
