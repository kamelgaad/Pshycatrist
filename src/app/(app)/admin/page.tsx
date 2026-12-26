import { Button } from "@astryxdesign/core/Button";
import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { reviewPsychiatrist } from "@/app/actions";
import { requireViewer } from "@/lib/auth";
import { db, schema } from "@/lib/db";

export const metadata: Metadata = { title: "Review psychiatrists" };
const p = schema.psychiatrist;

export default async function Admin() {
  if (!(await requireViewer("/admin")).isAdmin) notFound();
  const rows = await db.select({ p, email: schema.user.email }).from(p).innerJoin(schema.user, eq(schema.user.id, p.userId)).orderBy(desc(p.createdAt)).limit(300);
  const beta = await db.select().from(schema.betaSignup).orderBy(desc(schema.betaSignup.createdAt)).limit(500);
  const Set = ({ id, status, label }: { id: string; status: string; label: string }) => (
    <form action={reviewPsychiatrist}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} />
      <Button type="submit" label={label} variant={status === "approved" ? "primary" : "secondary"} /></form>
  );
  return (
    <div className="wrap page">
      <div className="stack"><h1>Review psychiatrists</h1><p className="lede">Check the number against the council&apos;s own register before you approve.</p></div>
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
      <section className="panel"><h2>App beta ({new global.Set(beta.map((b) => b.email)).size})</h2>
        {!beta.length && <p className="muted">Nobody has signed up yet.</p>}
        <ul className="list">{beta.map((b) => <li key={b.id}><span>{b.email}</span><span className="muted">{b.platform === "ios" ? "iOS" : "Android"}{b.country && `, ${b.country}`}</span></li>)}</ul></section>
    </div>
  );
}
