import "server-only";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { captcha, emailOTP } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { admins } from "./admins";
import { BRAND } from "./brand";
import { db, schema } from "./db";
import { sendEmail } from "./email";
import { GOOGLE, HUMAN_CHECK } from "./preview";

/** Google's tokens are only needed for the moment of signing in, so they are never stored. */
const forgetTokens = async <T extends object>(account: T) => ({ data: { ...account, ...Object.fromEntries(["accessToken", "refreshToken", "idToken"].filter((k) => k in account).map((k) => [k, null])) } });

const CODE_MINUTES = 10;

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
    // The page says the same either way, so only the owner of the address learns there's an account.
    onExistingUserSignUp: ({ user }) =>
      sendEmail(user.email, "You already have an account", `Someone tried to make a new account with this email, but you already have one. If it was you, sign in here:\n${process.env.APP_URL}/sign-in\n\nForgot your password? You can choose a new one from that page. If it wasn't you, you can ignore this email.`),
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
  },
  // Only the name and email are asked for, and the photo is dropped. "select_account" stops a shared computer from picking someone for you.
  socialProviders: GOOGLE ? { google: {
    clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET!, prompt: "select_account",
    // Signing in never makes an account by itself: new people go to the sign-up page and agree to the terms first.
    disableImplicitSignUp: true,
    mapProfileToUser: () => ({ image: undefined }),
  } } : {},
  user: { additionalFields: { termsAcceptedAt: { type: "date", required: false, input: false, returned: false } } },
  hooks: { before: createAuthMiddleware(async (ctx) => {
    if (ctx.request && ctx.path === "/sign-up/email" && ctx.body?.terms !== true) throw new APIError("BAD_REQUEST", { code: "TERMS_REQUIRED", message: "Agree to the terms and privacy policy first." });
  }) },
  // Both ways to make an account need the box ticked first, so the moment it's made is the moment they agreed.
  databaseHooks: { user: { create: { before: async (user) => ({ data: { ...user, termsAcceptedAt: new Date() } }) } }, account: { create: { before: forgetTokens }, update: { before: forgetTokens } } },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  rateLimit: {
    enabled: true, storage: "database", window: 60, max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 8 },
      // There's no password to guess here, and many phones share one address.
      "/sign-in/social": { window: 60, max: 60 },
      "/sign-up/email": { window: 3600, max: 10 },
      "/request-password-reset": { window: 3600, max: 5 },
      "/email-otp/send-verification-otp": { window: 3600, max: 10 },
      "/email-otp/verify-email": { window: 60, max: 10 },
    },
  },
  onAPIError: { errorURL: `${process.env.APP_URL ?? "http://localhost:3000"}/sign-in` },
  advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] } },
  plugins: [
    ...(HUMAN_CHECK ? [captcha({
      provider: "cloudflare-turnstile", secretKey: process.env.TURNSTILE_SECRET_KEY!, expectedAction: "account",
      allowedHostnames: [new URL(process.env.APP_URL ?? "http://localhost:3000").hostname],
      endpoints: ["/sign-up/email", "/sign-in/email", "/request-password-reset", "/email-otp/send-verification-otp"],
    })] : []),
    // Codes only confirm an address. Signing in always takes the password or Google.
    emailOTP({
      overrideDefaultEmailVerification: true, storeOTP: "hashed", expiresIn: CODE_MINUTES * 60, allowedAttempts: 5, disableSignUp: true, rateLimit: { window: 60, max: 20 },
      sendVerificationOTP: ({ email, otp }) =>
        sendEmail(email, "Your code to confirm your email", `Welcome to ${BRAND.name}. Your code is:\n\n${otp}\n\nIt works for ${CODE_MINUTES} minutes. We'll never ask you for it by phone or message. If this wasn't you, you can ignore this email.`),
    }),
    nextCookies(),
  ],
  disabledPaths: ["/sign-in/email-otp", "/email-otp/check-verification-otp", "/email-otp/request-password-reset", "/forget-password/email-otp",
    "/email-otp/reset-password", "/email-otp/request-email-change", "/email-otp/change-email"],
});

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
