import { Button } from "@astryxdesign/core/Button";
import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { assignSession, reviewPsychiatrist } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { LocalTime } from "@/components/local-time";
import { TrialPayment } from "@/components/trial-payment";
import { requireViewer } from "@/lib/auth";
import { toAssign } from "@/lib/bookings";
import { ASSIGN_BY_MINUTES } from "@/lib/brand";
import { db, schema } from "@/lib/db";
import { MISSING, OPEN } from "@/lib/preview";

export const metadata: Metadata = { title: "Team" };
const p = schema.psychiatrist;

export default async function Admin() {
  if (!(await requireViewer("/admin")).isAdmin) notFound();
  const rows = await db.select({ p, email: schema.user.email }).from(p).innerJoin(schema.user, eq(schema.user.id, p.userId)).orderBy(desc(p.createdAt)).limit(300);
  const sessions = await toAssign(), waiting = sessions.filter((s) => !s.psychiatristId), given = sessions.filter((s) => s.psychiatristId);
  const place = new Intl.DisplayNames("en", { type: "region" });
  const Session = ({ s }: { s: (typeof sessions)[number] }) => (
    <li><div><strong><LocalTime iso={s.startsAt.toISOString()} /></strong><br />{s.mode === "chat" ? "Chat" : "Video"}, {place.of(s.country)}{s.language && `, ${s.language}`}{s.name && <>. With <strong>{s.name}</strong></>}
      {s.someoneNew && <><br /><span className="muted small">Asked for someone they haven&apos;t met</span></>}</div>
      {s.choices.some((c) => c.id !== s.psychiatristId) ? <ActionForm key={s.psychiatristId} action={assignSession} label={s.name ? "Change" : "Give them this session"} variant={s.name ? "secondary" : "primary"}>
        <input type="hidden" name="id" value={s.id} />
        <label className="field"><span className="sr">Psychiatrist</span><select name="psychiatristId" defaultValue="" required><option value="" disabled>Choose a psychiatrist</option>
          {s.choices.filter((c) => c.id !== s.psychiatristId).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label></ActionForm>
        : <span className="muted small">{s.name ? "Nobody else is free then." : "Nobody licensed there is free then."}</span>}</li>
  );
  const beta = await db.select().from(schema.betaSignup).orderBy(desc(schema.betaSignup.createdAt)).limit(500);
  const Set = ({ id, status, label }: { id: string; status: string; label: string }) => (
    <form action={reviewPsychiatrist}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} />
      <Button type="submit" label={label} variant={status === "approved" ? "primary" : "secondary"} /></form>
  );
  return (
    <div className="wrap page">
      <h1>Team</h1>
      {!OPEN && <section className="panel"><h2>Bookings are closed</h2><p>They open to everyone once this is set in Render: <strong>{MISSING.join(", ")}</strong></p></section>}
      <section className="panel"><h2>Sessions waiting for a psychiatrist ({waiting.length})</h2>
        <p className="muted small">Any session still here {ASSIGN_BY_MINUTES} minutes before it starts is cancelled and refunded.</p>
        {!waiting.length && <p>Everyone has someone.</p>}
        <ul className="list assign">{waiting.map((s) => <Session key={s.id} s={s} />)}</ul></section>
      {given.length > 0 && <section className="panel"><h2>Coming up ({given.length})</h2><ul className="list assign">{given.map((s) => <Session key={s.id} s={s} />)}</ul></section>}
      <div className="stack"><h2>Psychiatrists</h2><p className="muted">Check the number against the council&apos;s own register before you approve.</p></div>
      {(["pending", "approved", "suspended", "rejected"] as const).map((status) => {
        const list = rows.filter((r) => r.p.status === status);
        if (!list.length && status !== "pending") return null;
        return <section key={status} className="panel"><h2>{status[0].toUpperCase() + status.slice(1)} ({list.length})</h2>
          {!list.length && <p className="muted">Nobody is waiting.</p>}
          <ul className="list">{list.map(({ p: d, email }) => <li key={d.id}>
            <div><strong>{d.name}</strong>, {d.qualifications}<br />{d.council}, <strong>{d.registrationNumber}</strong><br />
              <span className="muted small">Says they&apos;re licensed in {d.countries.join(", ")}. Practising since {d.practisingSince}. {email}</span></div>
            <div className="row">
              {status !== "approved" && <Set id={d.id} status="approved" label="Approve" />}
              {status === "pending" && <Set id={d.id} status="rejected" label="Reject" />}
              {status === "approved" && <Set id={d.id} status="suspended" label="Suspend" />}
            </div></li>)}</ul></section>;
      })}
      {process.env.DODO_PAYMENTS_API_KEY && <TrialPayment />}
      <section className="panel"><h2>App beta ({new global.Set(beta.map((b) => b.email)).size})</h2>
        {!beta.length && <p className="muted">Nobody has signed up yet.</p>}
        <ul className="list">{beta.map((b) => <li key={b.id}><span>{b.email}</span><span className="muted">{b.platform === "ios" ? "iOS" : "Android"}{b.country && `, ${b.country}`}</span></li>)}</ul></section>
    </div>
  );
}
