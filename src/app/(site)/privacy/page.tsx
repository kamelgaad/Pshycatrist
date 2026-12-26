import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
export const metadata: Metadata = { title: "Privacy" };
export default function Privacy() {
  return (
    <article className="wrap page"><div className="prose">
      <h1>Privacy</h1>
      <p className="lede">What you tell us is personal. Here is exactly what happens to it.</p>
      <h2>What we keep</h2>
      <p>Your name, email and password (scrambled so we can&apos;t read it), your bookings and payments, the note you write when booking, your chat messages and any files you send in them, and the report your psychiatrist writes after a session. Notes, messages, files and reports are encrypted before they reach our database.</p>
      <h2>What we don&apos;t keep</h2>
      <p>Video and sound. Calls are encrypted between the two browsers. If your network blocks direct calls, the encrypted stream passes through a Cloudflare relay that can&apos;t open it.</p>
      <h2>Who can read a session</h2>
      <p>You and the psychiatrist you booked. Nothing on this site lets our team open your notes, messages, files or reports. If someone&apos;s life is in danger, your psychiatrist may need to tell someone who can help. Psychiatrists may also keep their own clinical records, as their medical council requires.</p>
      <h2>Who else is involved</h2>
      <p>Render runs the site, Supabase stores the data, Cloudflare protects the site, Resend sends our emails, and our payment company takes your payment. We never see your card number, and we don&apos;t share anything about your health for advertising.</p>
      <h2>Keeping bots out</h2>
      <p>When you sign up, sign in or reset a password by email, Cloudflare Turnstile checks that you&apos;re a person. To do that, Cloudflare looks at your IP address and details of your browser. It never sees what you type.</p>
      <h2>Signing in with Google</h2>
      <p>It&apos;s optional. If you use it, Google tells us your name and email, and knows you signed in to this site. We don&apos;t keep your Google photo, and we tell Google nothing about your bookings or sessions.</p>
      <h2>Analytics</h2>
      <p>If you agree, Google Analytics counts visits to public pages. It is off on every signed-in page, on every blog post, and on the “What&apos;s on your mind?” pages, so nobody is told which one you read. What you pick there isn&apos;t saved. What you write there stays in your browser tab unless you add it to a booking.</p>
      <h2>App beta</h2>
      <p>If you ask to try our phone apps, we keep your email, country and which phone you use, and only write to you about the beta.</p>
      <h2>Your data, your call</h2>
      <p>To see, correct or delete your data, or to complain, write to <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>. We may have to keep medical and payment records for as long as the law requires.</p>
    </div></article>
  );
}
