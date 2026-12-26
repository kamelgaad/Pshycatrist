import { afterEach, expect, test, vi } from "vitest";
import { ALL_POSTS, anchor, citedIn, isSource, quotable, SOURCES, textOf } from "@/lib/posts";
import { ALL_TOPICS } from "@/lib/topics";

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

test("every mark in a post leads somewhere", () => {
  const pages = ["/book", "/privacy", ...ALL_POSTS.map((p) => `/blogs/${p.slug}`), ...ALL_TOPICS.map((t) => `/mind/${t.slug}`)];
  for (const p of ALL_POSTS) {
    const text = textOf(p);
    for (const id of text.flatMap(citedIn)) expect(isSource(id), `${p.slug}: {${id}}`).toBe(true);
    for (const [, path] of text.join(" ").matchAll(/\]\(([^)]+)\)/g)) expect(pages, p.slug).toContain(path);
    for (const r of p.related) expect(pages).toContain(`/blogs/${r}`);
    if (p.mind) expect(pages).toContain(`/mind/${p.mind}`);
    expect(new Set(p.sections.map((s) => anchor(s.q))).size, p.slug).toBe(p.sections.length);
    for (const s of p.sections) expect(quotable(s), s.q).not.toMatch(/[{}[\]]|(?<!\.)\.\.(?!\.)|\s\./);
    for (const n of p.numbers) expect(citedIn(n.label).length, n.label).toBeGreaterThan(0);
  }
  const used = new Set(ALL_POSTS.flatMap((p) => textOf(p).flatMap(citedIn)));
  for (const s of Object.values(SOURCES)) expect(new URL(s.url).pathname.length, s.title).toBeGreaterThan(1);
  expect(Object.keys(SOURCES).filter((id) => !used.has(id))).toEqual([]);
});

test("the live site hides posts a psychiatrist hasn't checked", async () => {
  vi.stubEnv("NODE_ENV", "production"); vi.resetModules();
  const live = await import("@/lib/posts");
  expect(live.POSTS).toEqual(live.ALL_POSTS.filter((p) => p.reviewed));
  const draft = live.ALL_POSTS.find((p) => !p.reviewed);
  if (draft) expect(live.isOpen(`/blogs/${draft.slug}`)).toBe(false);
});
