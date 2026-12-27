import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { applyToPractise } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Hours } from "@/components/hours";
import { Join } from "@/components/join";
import { getViewer } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { MARKETS } from "@/lib/pricing";

export async function generateMetadata(): Promise<Metadata> {
  if (await getViewer()) return { title: "My practice" };
  return { title: "For psychiatrists: see people online", description: "Join UnsaidMind as a registered psychiatrist. See people one to one by chat or video, in the hours you choose.", alternates: { canonical: "/practice" }, robots: { index: true } };
}

function Field({ name, label, hint, type = "text", long }: { name: string; label: string; hint?: string; type?: string; long?: boolean }) {
  return <label className={`field ${long ? "full" : ""}`}><span>{label}</span>{hint && <small>{hint}</small>}
    {long ? <textarea name={name} rows={4} required maxLength={1200} /> : <input name={name} type={type} required />}</label>;
}

export default async function Practice() {
  const viewer = await getViewer();
  if (!viewer) return <Join />;
  const me = viewer.practice;
  if (!me) return (
    <div className="wrap page">
      <div className="stack"><h1>Practise with us</h1><p className="lede">Tell us where you&apos;re registered. We check with the council before your profile goes live.</p></div>
      <div className="panel"><ActionForm action={applyToPractise} label="Send application" variant="primary" className="formgrid">
        <Field name="name" label="Name as registered" />
        <Field name="qualifications" label="Qualifications" hint="For example: MBBS, MD Psychiatry" />
        <Field name="council" label="Medical council" />
        <Field name="registrationNumber" label="Registration number" />
        <Field name="practisingSince" label="Year you started practising" type="number" />
        <Field name="timeZone" label="Time zone" hint="For example: Asia/Kolkata" />
        <Field name="countries" label="Countries you're licensed in" hint={`Codes, separated by commas: ${MARKETS.flatMap((m) => m.countries).join(", ")}`} />
        <Field name="languages" label="Languages" hint="Separated by commas" />
        <Field name="focus" label="Areas you treat" hint="Separated by commas" />
        <fieldset className="field"><legend>Session types</legend>
          <label><input type="checkbox" name="modes" value="video" defaultChecked style={{ width: "auto" }} /> Video</label>
          <label><input type="checkbox" name="modes" value="chat" style={{ width: "auto" }} /> Chat</label></fieldset>
        <Field name="bio" label="Introduce yourself to clients" long />
      </ActionForm></div>
    </div>
  );
  const hours = await db.select().from(schema.availability).where(eq(schema.availability.psychiatristId, me.id));
  const note = { pending: "We're checking your registration. You can set your hours while you wait.", approved: null,
    rejected: "We couldn't approve this application. Write to us if you think that's wrong.", suspended: "Your profile is hidden and you can't take new bookings. Write to us for details." }[me.status];
  return (
    <div className="wrap page">
      <h1>My practice</h1>
      {note && <p className="panel">{note}</p>}
      <section className="panel stack"><h2>Weekly hours</h2><Hours initial={hours} timeZone={me.timeZone} /></section>
    </div>
  );
}
