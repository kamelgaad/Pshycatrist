import { Button } from "@astryxdesign/core/Button";
import { and, eq, or } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Calendar } from "@/components/calendar";
import { Icon } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import { SignOut } from "@/components/sign-out";
import { requireViewer } from "@/lib/auth";
import { listFor, sessionAccess } from "@/lib/bookings";
import { schema } from "@/lib/db";
import { formatPrice } from "@/lib/pricing";

export const metadata: Metadata = { title: "My sessions" };
const { booking } = schema;

/** "in 3 hours". Days are rounded, the exact time stands next to it. */
function away(at: Date, now: Date) {
  const min = Math.round((at.getTime() - now.getTime()) / 60_000), say = new Intl.RelativeTimeFormat("en", { numeric: "always" });
  return min < 60 ? say.format(Math.max(min, 1), "minute") : min < 36 * 60 ? say.format(Math.round(min / 60), "hour") : say.format(Math.round(min / 1440), "day");
}

/** Home for anyone signed in: what's next, a calendar, reports, and what came before. */
export default async function Sessions() {
  const viewer = await requireViewer("/sessions"), now = new Date();
  const rows = (await listFor(and(or(eq(booking.status, "confirmed"), eq(booking.status, "cancelled")),
    or(eq(booking.clientId, viewer.id), viewer.practice ? eq(booking.psychiatristId, viewer.practice.id) : undefined)))).map((r) => {
    const mine = r.booking.clientId === viewer.id, cancelled = r.booking.status === "cancelled", access = sessionAccess(r.booking);
    return { ...r.booking, ...r, mine, cancelled, access, who: mine ? r.doctorName ?? (cancelled ? "Your session" : "We're choosing your psychiatrist") : r.clientName, ahead: !cancelled && access !== "ended" };
  });
  const ahead = rows.filter((r) => r.ahead).reverse(), [next, ...later] = ahead;
  const past = rows.filter((r) => !r.ahead), toWrite = past.filter((r) => !r.mine && !r.cancelled && !r.reportAt), reports = rows.filter((r) => r.reportAt);
  const Row = ({ r, label }: { r: (typeof rows)[number]; label: string }) => (
    <li><div className="dash-who"><Icon name={r.mode === "chat" ? "talk" : "video"} /><div><strong>{r.who}</strong><br /><span className="muted small"><LocalTime iso={r.startsAt.toISOString()} as="when" />
      {r.cancelled ? r.payment === "paid" ? " · Cancelled" : " · Cancelled, refunded" : r.mine && !r.ahead ? ` · Paid ${formatPrice(r.amountMinor, r.currency)}` : ""}</span></div></div>
      {!r.cancelled && <Button variant="secondary" label={label} href={`/sessions/${r.id}`} />}</li>
  );
  return (
    <div className="wrap page dash">
      <header className="row between"><h1>Hello, {viewer.name.replace(/^Dr\.? /, "").split(" ")[0]}</h1><SignOut /></header>
      <div className="dash-main">
        {next ? <section className="dash-next" aria-labelledby="next">
          <p id="next" className="dash-when">{next.access === "open" ? "Your session is open now" : `Your next session is ${away(next.startsAt, now)}`}</p>
          <h2>{next.who}</h2>
          <ul>
            <li><Icon name="date" /><LocalTime iso={next.startsAt.toISOString()} as="when" /></li>
            <li><Icon name={next.mode === "chat" ? "talk" : "video"} />{next.mode === "chat" ? "By chat" : "By video"}</li>
          </ul>
          <div className="row"><Link className="cta" href={`/sessions/${next.id}`}>{next.access === "open" ? "Join now" : "See details"}<Icon name="arrow" /></Link>
            {next.access === "early" && <a href={`/api/sessions/${next.id}/calendar`} download>Add to my calendar</a>}</div>
        </section> : <section className="dash-next"><p className="dash-when">Nothing booked</p><h2>{viewer.practice ? "Your day is clear" : "Whenever you're ready"}</h2>
          <div className="row">{viewer.practice ? <Link className="cta" href="/practice">Set your hours<Icon name="arrow" /></Link> : <Link className="cta" href="/book">Find a time<Icon name="arrow" /></Link>}</div></section>}
        {toWrite.length > 0 && <section className="panel"><h2>Reports to write</h2><ul className="list">{toWrite.map((r) => <Row key={r.id} r={r} label="Write" />)}</ul></section>}
        {later.length > 0 && <section className="panel"><h2>After that</h2><ul className="list">{later.map((r) => <Row key={r.id} r={r} label={r.access === "open" ? "Join now" : "Open"} />)}</ul></section>}
        <section className="panel"><h2>Reports</h2>{reports.length
          ? <ul className="list">{reports.map((r) => <li key={r.id}><div className="dash-who"><Icon name="page" /><div><strong><LocalTime iso={r.startsAt.toISOString()} as="day" /></strong><br /><span className="muted small">{r.mine ? `Written by ${r.who}` : `For ${r.who}`}</span></div></div>
            <Button variant="secondary" label="Read" href={`/sessions/${r.id}`} /></li>)}</ul>
          : <p className="muted dash-none">{viewer.practice ? "Reports you write will be kept here." : "After each session, your psychiatrist can write you a report. You'll find it here."}</p>}</section>
        {past.length > 0 && <section className="panel"><h2>Past sessions</h2><ul className="list">{past.map((r) => <Row key={r.id} r={r} label="Open" />)}</ul></section>}
      </div>
      <aside className="dash-side">
        <Calendar now={now.toISOString()} meetings={rows.filter((r) => !r.cancelled).map((r) => ({ id: r.id, iso: r.startsAt.toISOString(), who: r.who, mode: r.mode, past: !r.ahead })).reverse()} />
        {next && !viewer.practice && <Link className="dash-more" href="/book">Book another session<Icon name="arrow" /></Link>}
        {viewer.practice && <Link className="dash-more" href="/practice">Change my weekly hours<Icon name="arrow" /></Link>}
      </aside>
    </div>
  );
}
