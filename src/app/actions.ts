"use server";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getViewer } from "@/lib/auth";
import { assign, BookingError, bookingFor, cancelBooking, sessionAccess } from "@/lib/bookings";
import { SESSION_MINUTES } from "@/lib/brand";
import { db, schema } from "@/lib/db";
import { trySendEmail } from "@/lib/email";
import { getCountry } from "@/lib/geo";
import { log } from "@/lib/log";
import { dodoProblem, refundTrial, startTrial } from "@/lib/payments/trial";
import { MARKETS } from "@/lib/pricing";
import { saveReport } from "@/lib/report";

export type Result = { ok: boolean; message: string };
const fail = (message: string): Result => ({ ok: false, message });
const known = new Set(MARKETS.flatMap((m) => m.countries));
const list = z.string().transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean)).pipe(z.array(z.string().max(60)).min(1).max(12));

const Application = z.object({
  name: z.string().trim().min(3).max(100), qualifications: z.string().trim().min(2).max(200),
  council: z.string().trim().min(2).max(150), registrationNumber: z.string().trim().min(2).max(60),
  practisingSince: z.coerce.number().int().min(1950).max(new Date().getFullYear()),
  bio: z.string().trim().min(40).max(1200), languages: list, focus: list,
  countries: list.transform((c) => c.map((x) => x.toUpperCase())).refine((c) => c.every((x) => known.has(x)), "Use country codes from the list"),
  modes: z.array(z.enum(["video", "chat"])).min(1),
  timeZone: z.string().refine((tz) => { try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; } }),
});

export async function applyToPractise(_: Result | null, form: FormData): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer) return fail("Please sign in first.");
  if (viewer.practice) return fail("You've already applied.");
  const parsed = Application.safeParse({ ...Object.fromEntries(form), modes: form.getAll("modes") });
  if (!parsed.success) {
    const names: Record<string, string> = { registrationNumber: "registration number", practisingSince: "year you started practising", bio: "introduction (at least 40 characters)", countries: "countries", modes: "session types", focus: "areas you treat" };
    const field = String(parsed.error.issues[0].path[0]);
    return fail(`Please check your ${names[field] ?? field}.`);
  }
  const slug = `${parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "dr"}-${crypto.randomUUID().slice(0, 5)}`;
  const added = await db.insert(schema.psychiatrist).values({ ...parsed.data, userId: viewer.id, slug }).onConflictDoNothing().returning();
  if (!added.length) return fail("That registration number is already on file.");
  revalidatePath("/practice");
  return { ok: true, message: "Application sent. We'll check your registration and email you." };
}

const Hours = z.array(z.object({
  weekday: z.number().int().min(0).max(6), startMinute: z.number().int().min(0).max(1439), endMinute: z.number().int().min(1).max(1440),
}).refine((w) => w.endMinute - w.startMinute >= SESSION_MINUTES)).max(7);

export async function saveHours(input: unknown): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer?.practice) return fail("Not allowed.");
  const hours = Hours.safeParse(input);
  if (!hours.success) return fail("Each day needs at least 45 minutes between start and end.");
  const psychiatristId = viewer.practice.id;
  await db.transaction(async (tx) => {
    await tx.delete(schema.availability).where(eq(schema.availability.psychiatristId, psychiatristId));
    if (hours.data.length) await tx.insert(schema.availability).values(hours.data.map((h) => ({ ...h, psychiatristId })));
  });
  revalidatePath("/practice");
  return { ok: true, message: "Hours saved. Sessions already booked are unchanged." };
}

export async function cancelSession(_: Result | null, form: FormData): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer) return fail("Please sign in first.");
  const id = String(form.get("id"));
  try { await cancelBooking(id, { id: viewer.id, practiceId: viewer.practice?.id ?? null }); }
  catch (err) { if (err instanceof BookingError) return fail(err.message); throw err; }
  revalidatePath(`/sessions/${id}`);
  return { ok: true, message: "Your session is cancelled." };
}

const ReportText = z.object({ summary: z.string().trim().min(1).max(4000), plan: z.string().trim().max(4000), next: z.string().trim().max(200) });
export async function writeReport(id: string, input: unknown): Promise<Result> {
  const viewer = await getViewer();
  const row = viewer && await bookingFor(String(id), viewer.id);
  if (!row || row.role !== "psychiatrist" || row.booking.status !== "confirmed" || row.payment.status !== "paid") return fail("Not allowed.");
  if (sessionAccess(row.booking) === "early") return fail("You can write the report once the session has started.");
  const body = ReportText.safeParse(input);
  if (!body.success) return fail("Please write what you talked about.");
  await saveReport(row.booking.id, viewer.id, row.client.email, body.data);
  revalidatePath(`/sessions/${row.booking.id}`);
  return { ok: true, message: `Saved. ${row.client.name} can read it now.` };
}

export async function assignSession(_: Result | null, form: FormData): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return fail("Not allowed.");
  const input = z.object({ id: z.string().min(1), psychiatristId: z.string().min(1) }).safeParse(Object.fromEntries(form));
  if (!input.success) return fail("Please choose someone first.");
  try { await assign(input.data.id, input.data.psychiatristId, viewer.id); }
  catch (err) { if (err instanceof BookingError) return fail(err.message); throw err; }
  revalidatePath("/admin");
  return { ok: true, message: "Done. We've emailed them both." };
}

export async function startTestPayment(): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) return fail("Not allowed.");
  let url;
  try { url = await startTrial({ email: viewer.email, name: viewer.name }); }
  catch (err) { log.error({ err }, "test payment failed to start"); return fail(`Dodo wouldn't open the payment (${dodoProblem(err)}). You haven't been charged.`); }
  redirect(url);
}

export async function refundTestPayment(): Promise<Result> {
  if (!(await getViewer())?.isAdmin) return fail("Not allowed.");
  try { if (!await refundTrial()) return fail("There's nothing to refund."); }
  catch (err) { log.error({ err }, "test refund failed"); return fail(`Dodo wouldn't refund it (${dodoProblem(err)}). You can also refund it in Dodo.`); }
  revalidatePath("/admin");
  return { ok: true, message: "Refund sent." };
}

export async function reviewPsychiatrist(form: FormData) {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) throw new Error("Not allowed");
  const { id, status } = z.object({ id: z.string(), status: z.enum(["approved", "rejected", "suspended"]) }).parse(Object.fromEntries(form));
  const [row] = await db.update(schema.psychiatrist).set({ status, reviewedBy: viewer.id, reviewedAt: new Date() })
    .where(eq(schema.psychiatrist.id, id)).returning();
  await db.insert(schema.auditLog).values({ actorId: viewer.id, action: `psychiatrist.${status}`, target: id });
  const person = row && await db.query.user.findFirst({ where: eq(schema.user.id, row.userId) });
  if (person) await trySendEmail(person.email, "Your application was reviewed", status === "approved"
    ? `You're approved. Set your weekly hours, so we know when to give you sessions:\n${process.env.APP_URL}/practice`
    : `The status of your profile is now: ${status}. Reply to this email if you have questions.`);
  revalidatePath("/admin");
}

/** True once this address has made too many tries in the last hour. */
async function tooMany(name: string, max: number) {
  const h = await headers(), ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const key = `${name}:${ip}`, now = Date.now(), r = schema.rateLimit, old = sql`${r.lastRequest} < ${now - 3_600_000}`;
  const [row] = await db.insert(r).values({ id: crypto.randomUUID(), key, count: 1, lastRequest: now }).onConflictDoUpdate({
    target: r.key, set: { count: sql`case when ${old} then 1 else ${r.count} + 1 end`, lastRequest: sql`case when ${old} then ${now} else ${r.lastRequest} end` },
  }).returning();
  return row.count > max;
}

export type BetaResult = Result & { kept?: { email: string; platforms: string[] } };
export async function joinBeta(_: BetaResult | null, form: FormData): Promise<BetaResult> {
  const kept = { email: String(form.get("email") ?? "").slice(0, 200), platforms: form.getAll("platform").map(String) };
  const done = { ok: true, message: "You're on the list. We'll email you when the beta opens." };
  if (form.get("website")) return done; // Only a bot fills in the hidden field.
  const email = z.email().max(200).safeParse(kept.email.trim().toLowerCase());
  const platforms = z.array(z.enum(["ios", "android"])).min(1).max(2).safeParse(kept.platforms);
  if (!platforms.success) return { ...fail("Please pick iOS, Android or both."), kept };
  if (!email.success) return { ...fail("Please check your email address."), kept };
  if (await tooMany("beta", 10)) return { ...fail("That's a lot of tries. Please come back in an hour."), kept };
  const country = await getCountry();
  await db.insert(schema.betaSignup).values(platforms.data.map((platform) => ({ email: email.data, platform, country }))).onConflictDoNothing();
  return done;
}
