/**
 * How the text works: {id} is a source from sources.ts, placed right after the claim it backs.
 * [words](/path) is a link to another page of this site. An array of strings is a bullet list.
 */
export type Table = { head: string[]; rows: string[][] };
export type Block = string | string[] | Table;
/** The first block of an answer is short and stands on its own, so search and AI can quote it. */
export type Section = { q: string; a: Block[] };
export type Post = {
  slug: string;
  /** The question, as someone would type it. */
  title: string;
  /** Fits in a search result. */
  description: string;
  answer: string[];
  numbers: { value: string; label: string }[];
  sections: Section[];
  /** What the evidence can't tell you. */
  limits: string[];
  /** Shows crisis help near the top. */
  urgent?: string;
  /** A page in /mind that goes with it. */
  mind?: string;
  related: string[];
  written: string;
  /** Fill this in only when a psychiatrist has checked this exact text. The live site hides posts without it. */
  reviewed?: { by: string; qualifications: string; on: string };
};
