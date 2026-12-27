import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { EMAIL_ACCOUNTS, GOOGLE, HUMAN_CHECK } from "@/lib/preview";
import { safeNext } from "@/lib/safe-next";
export const metadata: Metadata = { title: "Sign in" };
export default async function Page({ searchParams }: PageProps<"/sign-in">) {
  const q = await searchParams;
  // Someone new pressed "Continue with Google" here. They agree to the terms first, on the sign-up page.
  if (q.error === "signup_disabled") redirect(`/sign-up?error=signup_disabled&next=${encodeURIComponent(safeNext(q.next))}`);
  return <div className="narrow page"><AuthForm kind="in" next={safeNext(q.next)} google={GOOGLE} siteKey={HUMAN_CHECK} email={EMAIL_ACCOUNTS || !GOOGLE} problem={typeof q.error === "string" ? q.error : undefined} /></div>;
}
