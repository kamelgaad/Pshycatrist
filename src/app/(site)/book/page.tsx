import type { Metadata } from "next";
import { BookingForm } from "@/components/booking-form";
import { getViewer } from "@/lib/auth";
import { lastPsychiatrist, openTimes, refundableFrom } from "@/lib/bookings";
import { getMarket } from "@/lib/geo";
import { formatPrice } from "@/lib/pricing";

export const metadata: Metadata = { title: "Book a session" };
const one = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

export default async function Book({ searchParams }: PageProps<"/book">) {
  const [q, { country, market }, viewer] = await Promise.all([searchParams, getMarket(), getViewer()]);
  if (!market) return <div className="wrap page"><h1>We&apos;re not in your country yet</h1><p>You can still talk to someone today. <a href="https://findahelpline.com" rel="noopener">Find a helpline</a></p></div>;
  const language = one(q.language), mode = one(q.mode), at = Number(one(q.at));
  const need = { country, language, clientId: viewer?.id };
  const [chat, video, known] = await Promise.all([
    openTimes({ ...need, mode: "chat" }), openTimes({ ...need, mode: "video" }), viewer && lastPsychiatrist(viewer.id),
  ]);
  const price = (m: "chat" | "video") => formatPrice(market.minor[m], market.currency, market.locale);
  return (
    <div className="wrap page book">
      <header><h1>Let&apos;s find you a time</h1><p className="muted">No rush. Nothing is booked until you pay.</p></header>
      <BookingForm
        times={{ chat: chat.times.map(Number), video: video.times.map(Number) }} prices={{ chat: price("chat"), video: price("video") }}
        languages={[...new Set([...chat.languages, ...video.languages])]} language={language}
        first={{ mode: mode === "chat" || mode === "video" ? mode : undefined, at: at || undefined, day: one(q.day) }} signedIn={!!viewer} returning={!!known} refundableFrom={refundableFrom()}
      />
    </div>
  );
}
