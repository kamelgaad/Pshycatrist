import Link from "next/link";
import { MODES } from "@/lib/brand";
import { formatPrice, type Market } from "@/lib/pricing";
import { ChatArt, VideoArt } from "./mode-art";

export function ModeCards({ market }: { market: Market }) {
  return (
    <ul className="modes">{(["chat", "video"] as const).map((mode) => (
      <li key={mode}><Link className={`mode mode-${mode}`} href={`/book?mode=${mode}`}>
        {mode === "chat" ? <ChatArt /> : <VideoArt />}
        <span className="mode-foot"><strong>{MODES[mode].label}</strong><span className="price">{formatPrice(market.minor[mode], market.currency, market.locale)}</span><small>{MODES[mode].line}</small></span>
      </Link></li>
    ))}</ul>
  );
}
