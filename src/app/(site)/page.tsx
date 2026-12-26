import { Beta } from "@/components/beta";
import { BlogPreview } from "@/components/blog-preview";
import { HeroArt } from "@/components/hero-art";
import { Icon } from "@/components/icons";
import { Mind } from "@/components/mind";
import { ModeCards } from "@/components/mode-cards";
import { QuickBook } from "@/components/quick-book";
import { Steps, Worries } from "@/components/steps";
import { getViewer } from "@/lib/auth";
import { openTimes } from "@/lib/bookings";
import { FREE_CANCEL_HOURS, SESSION_MINUTES } from "@/lib/brand";
import { getMarket } from "@/lib/geo";
import { formatPrice } from "@/lib/pricing";

const promises = [["shield", "Registered psychiatrists"], ["lock", "Private, never used for ads"], ["talk", "No camera needed"], ["date", `Free to cancel ${FREE_CANCEL_HOURS} hours ahead`]] as const;

export default async function Home() {
  const [{ country, market }, viewer] = await Promise.all([getMarket(), getViewer()]);
  const need = { country, clientId: viewer?.id };
  const [chat, video] = market ? await Promise.all([openTimes({ ...need, mode: "chat" }), openTimes({ ...need, mode: "video" })]) : [];
  const price = (m: "chat" | "video") => formatPrice(market!.minor[m], market!.currency, market!.locale);
  return (
    <>
      <div className="wrap hero">
        <div className="hero-words">
          <p className="eyebrow">Online psychiatry, one to one</p>
          <h1>Let it Go</h1>
          <p className="sub">Talk privately with a psychiatrist, by chat or video. You don&apos;t need the right words.</p>
        </div>
        <HeroArt />
        <div className="start">{market ? <><QuickBook times={{ chat: chat!.times.map(Number), video: video!.times.map(Number) }} prices={{ chat: price("chat"), video: price("video") }} />
          <p className="muted">{SESSION_MINUTES} minutes, from {price("chat")}</p></>
          : <><p className="soon">We&apos;re not in your country yet</p><p className="muted">You can still talk to someone today. <a href="https://findahelpline.com" rel="noopener">Find a helpline</a></p></>}</div>
      </div>
      <ul className="wrap promises">{promises.map(([icon, label]) => <li key={label}><Icon name={icon} />{label}</li>)}</ul>
      <Mind />
      {market && <Steps />}
      {market && <section className="wrap choose" aria-labelledby="choose"><h2 id="choose">How would you like to talk?</h2><ModeCards market={market} /></section>}
      {market && <Worries />}
      <BlogPreview />
      <Beta />
      <svg className="corner" viewBox="0 0 220 240" aria-hidden="true">
        <g><path d="M-10 250C10 190 20 120 50 0C5 40-12 90 0 130C35 105 50 60 50 0Z" /><path d="M20 118C50 70 95 58 128 62C105 95 60 112 20 118Z" /><path d="M110 178C130 140 170 128 210 132C190 160 150 176 110 178Z" /><path d="M-20 190C10 150 45 140 76 146C50 180 10 196-20 190Z" /><path d="M120 178C160 176 190 195 206 230C170 226 140 206 120 178Z" /></g>
      </svg>
    </>
  );
}
