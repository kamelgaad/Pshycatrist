import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
export const metadata: Metadata = { title: "Terms and refunds" };
export default function Terms() {
  return (
    <article className="wrap page"><div className="prose">
      <h1>Terms and refunds</h1>
      <h2>What this is</h2>
      <p>{BRAND.name} introduces you to independent, registered psychiatrists and runs the room you meet in. Your psychiatrist is responsible for the care they give.</p>
      <h2>Not for emergencies</h2>
      <p>If you or someone else is in danger, call your local emergency number now. Please don&apos;t wait for a session.</p>
      <h2>Refunds</h2>
      <p>Cancel 24 hours or more before the start and you get all your money back. After that we can&apos;t refund the session, because your psychiatrist has kept that time for you. If your psychiatrist cancels, or we can&apos;t find one for the time you picked, you get everything back automatically.</p>
      <h2>Limits of online care</h2>
      <p>Your psychiatrist may decide that you need to be seen in person. Some medicines can&apos;t be prescribed online.</p>
      <h2>Complaints</h2>
      <p>If something wasn&apos;t right, tell us. Write to <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>.</p>
    </div></article>
  );
}
