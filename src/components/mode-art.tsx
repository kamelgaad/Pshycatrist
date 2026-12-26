import { EYE, HEAD, smooth } from "@/lib/head";

const face = smooth(HEAD), eye = smooth(EYE);
const Face = ({ className, transform }: { className: string; transform: string }) => <g className={className}><g transform={transform}><path d={face} /><path d={eye} /></g></g>;

/** Chat: two people taking turns to type. */
export const ChatArt = () => (
  <svg className="art chat-art" viewBox="0 0 320 200" aria-hidden="true">
    <g className="b1"><path d="M40 34h132a22 22 0 0 1 22 22v18a22 22 0 0 1-22 22H64l-22 16V96a22 22 0 0 1-22-22V56a22 22 0 0 1 20-22Z" />
      <rect className="l1" x="44" y="54" width="118" height="7" rx="3.5" /><rect className="l2" x="44" y="70" width="74" height="7" rx="3.5" /></g>
    <g className="b2"><path d="M148 108h132a22 22 0 0 1 22 22v18a22 22 0 0 1-22 22v16l-22-16H148a22 22 0 0 1-22-22v-18a22 22 0 0 1 22-22Z" />
      <circle cx="194" cy="139" r="6" /><circle cx="214" cy="139" r="6" /><circle cx="234" cy="139" r="6" /></g>
  </svg>
);

/** Video: two people in two frames, voices passing between them. */
export const VideoArt = () => (
  <svg className="art video-art" viewBox="0 0 320 200" aria-hidden="true">
    <defs><clipPath id="va"><rect x="16" y="28" width="136" height="144" rx="22" /></clipPath><clipPath id="vb"><rect x="168" y="28" width="136" height="144" rx="22" /></clipPath></defs>
    <g clipPath="url(#va)"><rect x="16" y="28" width="136" height="144" rx="22" /><Face className="h1" transform="translate(84 116) scale(-.34 .34) translate(-1262 -372)" /></g>
    <g clipPath="url(#vb)"><rect x="168" y="28" width="136" height="144" rx="22" /><Face className="h2" transform="translate(236 116) scale(.34) translate(-1262 -372)" /></g>
    <g className="voice">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={138 + i * 10} y="82" width="5" height="36" rx="2.5" />)}</g>
  </svg>
);
