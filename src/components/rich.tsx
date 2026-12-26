import Link from "next/link";
import { Fragment } from "react";
import { isOpen, isSource, SOURCES, type Block } from "@/lib/posts";

const PARTS = /(\{[a-z0-9-]+\}|\[[^\]]+\]\([^)]+\))/;

/** Turns {source} into a link to the study, and [words](/path) into a link to one of our pages. */
export function Rich({ text }: { text: string }) {
  return text.replaceAll("}{", "} {").split(PARTS).map((part, i) => {
    const id = part.match(/^\{(.+)\}$/)?.[1], link = part.match(/^\[(.+)\]\((.+)\)$/);
    if (id && isSource(id)) { const s = SOURCES[id]; return <a key={i} className="cite" href={s.url} title={`${s.by}. ${s.title}`} target="_blank" rel="noopener noreferrer">{s.label}</a>; }
    if (link) return isOpen(link[2]) ? <Link key={i} href={link[2]} prefetch={false}>{link[1]}</Link> : <Fragment key={i}>{link[1]}</Fragment>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    if (typeof b === "string") return <p key={i}><Rich text={b} /></p>;
    if (Array.isArray(b)) return <ul key={i}>{b.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>;
    return (
      <div key={i} className="post-table" tabIndex={0} role="region" aria-label={`Table: ${b.head.filter(Boolean).join(", ")}`}><table>
        <thead><tr>{b.head.map((h, k) => h ? <th key={k} scope="col">{h}</th> : <td key={k} />)}</tr></thead>
        <tbody>{b.rows.map((r) => <tr key={r[0]}>{r.map((c, k) => k ? <td key={k}><Rich text={c} /></td> : <th key={k} scope="row"><Rich text={c} /></th>)}</tr>)}</tbody>
      </table></div>
    );
  });
}
