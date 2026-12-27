import { Button } from "@astryxdesign/core/Button";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { cancelSession } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Breathe } from "@/components/breathe";
import { LocalTime } from "@/components/local-time";
import { ReportForm } from "@/components/report-form";
import { Icon } from "@/components/icons";
import { Reload } from "@/components/reload";
import { Room } from "@/components/room";
import { requireViewer } from "@/lib/auth";
import { bookingFor, checkPayment, refundable, sessionAccess } from "@/lib/bookings";
import { open } from "@/lib/crypto";
import { reportFor } from "@/lib/report";

export const metadata: Metadata = { title: "Session" };

export default async function Session({ params, searchParams }: PageProps<"/sessions/[id]">) {
  const { id } = await params, { status } = await searchParams;
  const viewer = await requireViewer(`/sessions/${id}`);
  const row = await bookingFor(id, viewer.id);
  if (!row) notFound();
  const { booking: b, payment, role } = row;
  // Runs once the page is sent. The waiting page reloads itself, so it shows the result.
  if (payment.status === "pending") after(() => checkPayment(b.id));

  if (b.status === "held") return <div className="narrow page"><div className="panel stack">
    <h1>Waiting for your payment</h1><p>If you&apos;ve just paid, give it a few seconds. This page updates by itself.</p>
    <p className="muted">We&apos;re keeping your time for you until <LocalTime iso={b.holdExpiresAt.toISOString()} as="time" />.</p><Reload seconds={4} />
    {payment.checkoutUrl && status !== "succeeded" && status !== "processing" && <p>{status === "failed" && "That payment didn't go through, and you haven't been charged. "}<Link href={`/pay/${b.id}`}>{status === "failed" ? "Try again" : "Haven't paid yet? Go to payment"}</Link></p>}
  </div></div>;

  if (b.status !== "confirmed" || payment.status !== "paid") return <div className="narrow page"><div className="panel stack">
    <h1>{b.status === "cancelled" ? "This session was cancelled" : "We couldn't keep this time any longer"}</h1>
    <p>{payment.status === "refund_due" || payment.status === "refunded" ? "Your money is on its way back to you. Banks can take several days to show it."
      : payment.status === "paid" ? "It was cancelled less than 24 hours before the start, so we can't refund it. You can book again whenever you're ready." : "The payment didn't come through in time. You haven't been charged, and you can pick another time."}</p>
    <div><Button variant="primary" label="Find another time" href="/book" /></div>
  </div></div>;

  const { doctor } = row;
  if (!doctor) return <div className="narrow page"><div className="panel stack">
    <h1>Your time is booked</h1><p><LocalTime iso={b.startsAt.toISOString()} />, by {b.mode}.</p>
    <p>We&apos;re choosing your psychiatrist now. We&apos;ll email you as soon as that&apos;s set, and you&apos;ll see who they are here. If we can&apos;t find one, you get all your money back.</p>
    <p><a href={`/api/sessions/${b.id}/calendar`} download>Add to my calendar</a></p><Reload seconds={30} />
    <ActionForm action={cancelSession} label="Cancel this session"><input type="hidden" name="id" value={b.id} /></ActionForm>
  </div></div>;

  const other = role === "client" ? doctor.name : row.client.name;
  const access = sessionAccess(b);
  const report = access === "early" ? null : await reportFor(b.id);
  const lateCancel = role === "client" && !refundable(b);
  return (
    <div className={`wrap page ${access === "ended" ? "ended" : ""}`}>
      <p className="post-back"><Link href="/sessions">My sessions</Link></p>
      <div className="row between"><h1>{other}</h1><p className="muted"><LocalTime iso={b.startsAt.toISOString()} /></p></div>
      {b.note && role === "psychiatrist" && <details className="panel"><summary>Note from {other}</summary><p>{open(b.note, b.id)}</p></details>}
      {access === "early" ? <div className="panel waiting"><Breathe /><div className="stack">
        <h2>The room opens 10 minutes before</h2>{role === "client" && <p>You don&apos;t need to prepare anything. If you can, find a spot where nobody will overhear you.</p>}<Reload seconds={30} />
        {role === "client" && <p><strong>{doctor.name}</strong>, {doctor.qualifications}<br /><span className="muted small">{doctor.council}, {doctor.registrationNumber}</span></p>}
        {role === "client" && <p>{doctor.bio}</p>}
        <p><a href={`/api/sessions/${b.id}/calendar`} download>Add to my calendar</a></p>
        {lateCancel && <p className="muted">It&apos;s less than 24 hours away, so we can&apos;t refund you if you cancel now.</p>}
        <ActionForm action={cancelSession} label="Cancel this session"><input type="hidden" name="id" value={b.id} /></ActionForm>
      </div></div> : <>
        {access === "ended" && role === "client" && !report && <p className="panel muted">{other} hasn&apos;t shared a report yet. We&apos;ll email you when it&apos;s here.</p>}
        {report && role === "client" && <section className="panel report" aria-labelledby="report">
          <h2 id="report">Your report</h2><p className="muted small">Written by {doctor.name}, {doctor.qualifications}. <LocalTime iso={report.at.toISOString()} /></p>
          <h3>What we talked about</h3><p>{report.summary}</p>
          {report.plan && <><h3>Plan until next time</h3><p>{report.plan}</p></>}
          {report.next && <><h3>When to meet again</h3><p>{report.next}</p></>}
          <p className="muted small">Only you and {other} can read this. It isn&apos;t a prescription.</p>
          <div className="row"><Button variant="primary" label="Book the next session" href="/book" /></div>
        </section>}
        {access === "ended" && role === "psychiatrist" && <section className="panel stack"><h2>{report ? "Report" : "Write the report"}</h2><p className="muted small">Only you and {other} can read it.</p><ReportForm id={b.id} initial={report && { summary: report.summary, plan: report.plan, next: report.next }} /></section>}
        <Room id={b.id} role={role} mode={b.mode} other={other} endsAt={b.endsAt.toISOString()} open={access === "open"} />
        {access === "open" && role === "psychiatrist" && <details className="panel fold"><summary><span><strong>{report ? "Change the report" : "Write the report"}</strong><small>You can also do this after the session. Only you and {other} can read it.</small></span><Icon name="down" /></summary><ReportForm id={b.id} initial={report && { summary: report.summary, plan: report.plan, next: report.next }} /></details>}
      </>}
    </div>
  );
}
