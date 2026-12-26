import "server-only";
import { and, eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/pglite/migrator";
import { auth } from "../auth";
import { db, schema } from "./index";

const people = [
  { name: "Dr. Meera Demo", focus: ["Anxiety", "Panic attacks", "Sleep"], languages: ["English", "Hindi"], countries: ["IN"], tz: "Asia/Kolkata", since: 2009,
    modes: ["video", "chat"], days: [1, 2, 3, 4, 5], hours: [10, 18], bio: "Works mostly with adults whose anxiety has started to shrink their life. Explains what a medicine does before suggesting one." },
  { name: "Dr. Arjun Demo", focus: ["Depression", "Bipolar disorder"], languages: ["English", "Hindi", "Marathi"], countries: ["IN"], tz: "Asia/Kolkata", since: 2014,
    modes: ["video"], days: [0, 2, 4, 6], hours: [16, 22], bio: "Sees people through long recoveries. Keeps evening and weekend hours for anyone who can't talk during a workday." },
  { name: "Dr. Kavya Demo", focus: ["ADHD in adults", "Anxiety"], languages: ["English", "Tamil", "Kannada"], countries: ["IN", "SG"], tz: "Asia/Kolkata", since: 2016,
    modes: ["video", "chat"], days: [1, 3, 5, 6], hours: [9, 14], bio: "Assesses and treats ADHD in adults who were missed as children. Happy to work over chat." },
  { name: "Dr. Ellis Demo", focus: ["Depression", "Trauma", "OCD"], languages: ["English"], countries: ["GB", "IE"], tz: "Europe/London", since: 2006,
    modes: ["video", "chat"], days: [1, 2, 3, 4], hours: [9, 17], bio: "Treats depression, trauma and OCD in adults, with a plain plan by the end of the first session." },
  { name: "Dr. Rowan Demo", focus: ["Anxiety", "Medication reviews"], languages: ["English", "Spanish"], countries: ["US"], tz: "America/New_York", since: 2011,
    modes: ["video"], days: [1, 2, 3, 4, 5], hours: [11, 19], bio: "Reviews medication that has stopped working or never quite did." },
] as const;

/**
 * Local only: one account that is a client, a psychiatrist and an admin at once
 * (admin comes from ADMIN_EMAILS). It has no hours, so nobody is matched to it.
 */
async function testAccount() {
  const email = process.env.TEST_ACCOUNT_EMAIL?.toLowerCase(), password = process.env.TEST_ACCOUNT_PASSWORD;
  if (!email || !password) return;
  const old = await db.query.user.findFirst({ where: eq(schema.user.email, email) });
  if (old && await db.query.psychiatrist.findFirst({ where: eq(schema.psychiatrist.userId, old.id) })) return;
  const userId = old?.id ?? crypto.randomUUID(), hash = await (await auth.$context).password.hash(password);
  await db.transaction(async (tx) => {
    // Someone may have signed up with this email already. Keep that account and upgrade it.
    if (old) await tx.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.id, userId));
    else await tx.insert(schema.user).values({ id: userId, name: "Testing Account", email, emailVerified: true });
    await tx.delete(schema.account).where(and(eq(schema.account.userId, userId), eq(schema.account.providerId, "credential")));
    await tx.insert(schema.account).values({ id: crypto.randomUUID(), accountId: userId, providerId: "credential", userId, password: hash });
    await tx.insert(schema.psychiatrist).values({
      userId, slug: "testing-account", name: "Testing Account", qualifications: "Test account", council: "Demo Medical Council", registrationNumber: "DEMO-TEST",
      practisingSince: 2020, bio: "For checking every page.", languages: ["English"], focus: ["Testing"], modes: ["video", "chat"], countries: [], timeZone: "Asia/Kolkata", status: "approved",
    });
  });
  console.log(`[dev] test account ${old ? "upgraded" : "created"}`);
}

/** Local only: creates tables and invented psychiatrists, all named "Demo". */
export async function devSetup() {
  await migrate(db as never, { migrationsFolder: "drizzle" });
  await demoPeople();
  await testAccount();
}

async function demoPeople() {
  if (await db.$count(schema.psychiatrist)) return;
  const password = process.env.DEMO_PASSWORD;
  if (!password) return;
  const signUp = async (name: string, email: string) => {
    const { user } = await auth.api.signUpEmail({ body: { name, email, password } });
    await db.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.email, email));
    return (await db.query.user.findFirst({ where: eq(schema.user.email, email) }))?.id ?? user.id;
  };
  await signUp("Demo Client", "client@demo.test");
  await signUp("Demo Admin", "admin@demo.test");
  for (const [i, p] of people.entries()) {
    const slug = p.name.toLowerCase().replace(/[^a-z]+/g, "-");
    const userId = await signUp(p.name, `${slug}@demo.test`);
    const [row] = await db.insert(schema.psychiatrist).values({
      userId, slug, name: p.name, qualifications: "MD Psychiatry (demo)", council: "Demo Medical Council", registrationNumber: `DEMO-${1001 + i}`,
      practisingSince: p.since, bio: p.bio, languages: [...p.languages], focus: [...p.focus], modes: [...p.modes],
      countries: [...p.countries], timeZone: p.tz, status: "approved",
    }).returning();
    await db.insert(schema.availability).values(p.days.map((weekday) => ({
      psychiatristId: row.id, weekday, startMinute: p.hours[0] * 60, endMinute: p.hours[1] * 60,
    })));
  }
  console.log("[dev] demo data ready");
}
