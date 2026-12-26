"use client";
import { useEffect, useRef } from "react";
import { BLOB, BROW, EYE, HEAD, LEAVES, leafSides, MIND, MOUTH, smooth, STEMS, tangle } from "@/lib/head";

const POINTS = 240, TAIL = 26;
/** The scribble as a path. Its last stretch runs down to the nape, where the leaves start. */
function scribble(time: number) {
  const end = tangle(1 - TAIL / POINTS, time), from = [MIND.x + end[0], MIND.y + end[1]];
  let d = "";
  for (let i = 0; i <= POINTS - TAIL; i++) { const [x, y] = tangle(i / POINTS, time); d += `${i ? "L" : "M"}${(MIND.x + x).toFixed(1)} ${(MIND.y + y).toFixed(1)}`; }
  const next = tangle(1 - (TAIL - 1) / POINTS, time), vx = (next[0] - end[0]) * 9, vy = (next[1] - end[1]) * 9;
  return `${d}C${(from[0] + vx).toFixed(1)} ${(from[1] + vy).toFixed(1)} 1378 342 1362 388`;
}
const paths = { head: smooth(HEAD), blob: smooth(BLOB, true), stems: STEMS.map((s) => smooth(s)), eye: smooth(EYE), mouth: smooth(MOUTH), brow: smooth(BROW), first: scribble(0) };

/** The drawing from the brand design. It draws itself once, then the thoughts keep turning over. */
export function HeroArt() {
  const line = useRef<SVGPathElement>(null);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)"), el = line.current!;
    let frame = 0;
    const draw = (ms: number) => { el.setAttribute("d", scribble(ms / 1000)); frame = requestAnimationFrame(draw); };
    const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e.isIntersecting && !still.matches) frame = requestAnimationFrame(draw); });
    seen.observe(el.ownerSVGElement!);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return (
    <svg className="hero-art" viewBox="925 100 645 480" role="img" aria-label="A line drawing of a calm face. Tangled thoughts turn inside the head, and leaves grow from behind it.">
      <defs><clipPath id="blob"><path d={paths.blob} /></clipPath>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stopColor="#f4efe8" /><stop offset="1" stopColor="#f4efe8" stopOpacity="0" /></linearGradient></defs>
      <g className="blob"><path d={paths.blob} fill="#eff0ea" />
        <path clipPath="url(#blob)" d="M1090 558C1230 520 1270 450 1370 415S1500 350 1580 250V600H1090Z" fill="#e3e6dd" /></g>
      <path d={paths.head} fill="url(#skin)" />
      <g className="sprig">
        {paths.stems.map((d, i) => <path key={d} className="stem" pathLength="1" d={d} style={{ animationDelay: `${1.5 + (i && 0.5)}s` }} />)}
        {LEAVES.map((leaf, i) => { const { left, right, vein } = leafSides(leaf), { base, tip } = leaf; return (
          <g key={i} className="leaf" style={{ transformOrigin: `${base[0]}px ${base[1]}px`, animationDelay: `${2.1 + i * 0.14}s, ${3 + i * 0.4}s` }}>
            <path d={`M${base}C${left[0]} ${left[1]} ${tip}C${right[0]} ${right[1]} ${base}Z`} /><path className="vein" d={`M${base}L${vein}`} />
          </g>
        ); })}
      </g>
      <g className="ink"><path className="outline" pathLength="1" d={paths.head} /><path className="late" d={paths.eye} strokeWidth="2.6" /><path className="late" d={paths.mouth} /><path className="late" d={paths.brow} opacity=".35" />
        <path ref={line} className="scribble" pathLength="1" d={paths.first} /></g>
    </svg>
  );
}
