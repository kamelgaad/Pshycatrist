import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DEMO, DEMO_EMAIL, demoSessions } from "@/lib/db/demo-sessions";

export const metadata: Metadata = { title: "Every screen", robots: { index: false } };
type Who = keyof typeof DEMO_EMAIL;
const s = (id: string) => `/sessions/${id}`;
const groups: { title: string; hint: string; items: [who: Who, path: string, name: string, about: string][] }[] = [
  { title: "What a client sees", hint: "You'll be signed in as Maya, an invented client.", items: [
    ["client", "/sessions", "Dashboard", "Next session, calendar, reports"], ["fresh", "/sessions", "Dashboard on day one", "Before the first booking"],
    ["client", "/book", "Book a session", "Pick chat or video, a day and a time"], ["client", `/dev/pay/${DEMO.paying}`, "Payment", "A stand-in until your payment company is connected"],
    ["client", s(DEMO.finding), "After booking", "While your team chooses the psychiatrist"], ["client", s(DEMO.soon), "Psychiatrist chosen", "The waiting page before a session"], ["client", s(DEMO.chat), "Chat session", "Live now"],
    ["client", s(DEMO.video), "Video session", "Live now. Allow your camera"], ["client", s(DEMO.report), "After the session", "The report and old messages"],
    ["client", s(DEMO.cancelled), "Cancelled session", "With the refund message"] ] },
  { title: "What a psychiatrist sees", hint: "You'll be signed in as Dr. Asha or Dr. Nikhil, both invented.", items: [
    ["asha", "/sessions", "Dashboard", "Sessions, and reports to write"], ["asha", s(DEMO.toWrite), "Write a report", "What you write appears for Maya"],
    ["asha", s(DEMO.chat), "Chat session", "The other side of Maya's chat"], ["nikhil", s(DEMO.video), "Video session", "The other side of Maya's call"],
    ["asha", "/practice", "Weekly hours", "When your team should give you sessions"], ["fresh", "/practice", "Apply to join", "The form for new psychiatrists"] ] },
  { title: "What your team sees", hint: "You'll be signed in as the admin.", items: [["admin", "/admin", "Team", "Give sessions to psychiatrists, and approve new ones"]] },
];

async function open(form: FormData) {
  "use server";
  if (process.env.NODE_ENV === "production") notFound();
  const [g, i] = String(form.get("go")).split(".").map(Number), item = groups[g]?.items[i];
  if (!item) notFound();
  await demoSessions();
  await auth.api.signInEmail({ body: { email: DEMO_EMAIL[item[0]], password: process.env.DEMO_PASSWORD! } });
  redirect(item[1]);
}
async function reset() {
  "use server";
  if (process.env.NODE_ENV === "production") notFound();
  await demoSessions(true);
  redirect("/dev/screens");
}

/** Local only: opens any signed-in screen in one click. 404 in production. */
export default function Screens() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="wrap page">
      <div className="stack"><h1>Every screen</h1><p className="lede">Tap one and you&apos;re signed in and there. Everyone here is invented, and this page doesn&apos;t exist on the live site.</p></div>
      <p className="panel"><strong>To see both sides of a chat or call:</strong> open the client&apos;s side here. Then open this same page in a private window and pick the psychiatrist&apos;s side.</p>
      {groups.map((group, g) => <section key={group.title} className="panel"><h2>{group.title}</h2><p className="muted">{group.hint}</p>
        <form action={open} className="screens">{group.items.map(([, path, name, about], i) => <button key={path + name} name="go" value={`${g}.${i}`}><strong>{name}</strong><span className="muted small">{about}</span></button>)}</form></section>)}
      <form action={reset}><button className="plain">Put the invented sessions back to how they were</button></form>
    </div>
  );
}
