import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { EMAIL_ACCOUNTS, GOOGLE, HUMAN_CHECK } from "@/lib/preview";
import { safeNext } from "@/lib/safe-next";
export const metadata: Metadata = { title: "Create an account" };
export default async function Page({ searchParams }: PageProps<"/sign-up">) {
  const q = await searchParams;
  return <div className="narrow page"><AuthForm kind="up" next={safeNext(q.next)} google={GOOGLE} siteKey={HUMAN_CHECK} email={EMAIL_ACCOUNTS || !GOOGLE} problem={q.error === "signup_disabled" ? q.error : undefined} /></div>;
}
