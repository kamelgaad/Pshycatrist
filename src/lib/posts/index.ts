import { adhd } from "./adhd";
import { antidepressants } from "./antidepressants";
import { cantSleep } from "./cant-sleep";
import { depressedOrSad } from "./depressed-or-sad";
import { howCommon } from "./how-common";
import { lonely } from "./lonely";
import { online } from "./online";
import { panicOrHeart } from "./panic-or-heart";
import { seePsychiatrist } from "./see-psychiatrist";
import { isSource, SOURCES, type Source, type SourceId } from "./sources";
import { TOPICS } from "../topics";
import { tired } from "./tired";
import type { Block, Post, Section } from "./types";

export type { Block, Post, Section, Table } from "./types";
export { isSource, SOURCES } from "./sources";

export const ALL_POSTS: Post[] = [howCommon, depressedOrSad, panicOrHeart, cantSleep, tired, lonely, adhd, antidepressants, online, seePsychiatrist];

/** The live site shows only posts a psychiatrist has checked. Locally you see the drafts too. */
export const POSTS = process.env.NODE_ENV === "production" ? ALL_POSTS.filter((p) => p.reviewed) : ALL_POSTS;

const flat = (b: Block): string[] => (typeof b === "string" ? [b] : Array.isArray(b) ? b : [...b.head, ...b.rows.flat()]);
/** Every piece of text in a post, in reading order. */
export const textOf = (p: Post) => [...p.answer, ...p.numbers.flatMap((n) => [n.value, n.label]), ...p.sections.flatMap((s) => [s.q, ...s.a.flatMap(flat)]), ...p.limits];

const CITE = /\{([a-z0-9-]+)\}/g;
export const citedIn = (text: string) => [...text.matchAll(CITE)].map((m) => m[1]);
/** The sources a post uses, numbered in the order they first appear. */
export const sourcesOf = (p: Post): (Source & { id: SourceId })[] => [...new Set(textOf(p).flatMap(citedIn))].filter(isSource).map((id) => ({ id, ...SOURCES[id] }));
/** Text without the marks, for structured data and previews. */
export const plain = (text: string) => text.replace(CITE, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+([.,:;])/g, "$1").replace(/\s+/g, " ").trim();
/** An answer as plain text: the paragraphs and lists, without tables. */
export const quotable = (s: Section) => plain(s.a.flatMap((b) => (typeof b === "string" ? [b] : Array.isArray(b) ? [`${b.map((t) => t.replace(/[.;]?(\s*(\{[a-z0-9-]+\})*)$/, "$1")).join("; ")}.`] : [])).join(" "));
/** The address of a question within its page. */
export const anchor = (q: string) => q.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** A link to a page that is still a draft would lead nowhere on the live site. */
export const isOpen = (path: string) => (path.startsWith("/blogs/") ? POSTS.some((p) => path === `/blogs/${p.slug}`) : path.startsWith("/mind/") ? TOPICS.some((t) => path === `/mind/${t.slug}`) : true);
/** At 220 words a minute, rounded. */
export const minutes = (p: Post) => Math.round(plain(textOf(p).join(" ")).split(" ").length / 220);
