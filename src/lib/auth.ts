import "server-only";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { BRAND } from "./brand";
import { db, schema } from "./db";
import { sendEmail } from "./email";
import { GOOGLE } from "./preview";

/** Google's tokens are only needed for the moment of signing in, so they are never stored. */
const forgetTokens = async <T extends object>(account: T) => ({ data: { ...account, ...Object.fromEntries(["accessToken", "refreshToken", "idToken"].filter((k) => k in account).map((k) => [k, null])) } });

export const auth = betterAuth({
  appName: BRAND.name,
  baseURL: process.env.APP_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: ({ user, url }) =>
      sendEmail(user.email, "Reset your password", `Choose a new password here:\n${url}\n\nIf you didn't ask for this, you can ignore this email. Your password stays the same.`),
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: ({ user, url }) =>
      sendEmail(user.email, "Confirm your email", `Welcome to ${BRAND.name}. Confirm this address and you're in:\n${url}\n\nIf this wasn't you, you can ignore this email.`),
  },
  // Only the name and email are asked for, and the photo is dropped. "select_account" stops a shared computer from picking someone for you.
  socialProviders: GOOGLE ? { google: {
    clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET!, prompt: "select_account",
    mapProfileToUser: () => ({ image: undefined }),
  } } : {},
  databaseHooks: { account: { create: { before: forgetTokens }, update: { before: forgetTokens } } },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  rateLimit: {
    enabled: true, storage: "database", window: 60, max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 8 },
      // There's no password to guess here, and many phones share one address.
      "/sign-in/social": { window: 60, max: 60 },
      "/sign-up/email": { window: 3600, max: 10 },
      "/request-password-reset": { window: 3600, max: 5 },
    },
  },
  onAPIError: { errorURL: `${process.env.APP_URL ?? "http://localhost:3000"}/sign-in` },
  advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] } },
  plugins: [nextCookies()],
});

const admins = () => (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);

/** The signed-in person and what they may do. Roles are read fresh on every request. */
export const getViewer = cache(async () => {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const practice = await db.query.psychiatrist.findFirst({ where: eq(schema.psychiatrist.userId, s.user.id) });
  return {
    id: s.user.id, name: s.user.name, email: s.user.email,
    practice: practice ?? null,
    isAdmin: s.user.emailVerified && admins().includes(s.user.email.toLowerCase()),
  };
});

export async function requireViewer(next: string) {
  return (await getViewer()) ?? redirect(`/sign-in?next=${encodeURIComponent(next)}`);
}
