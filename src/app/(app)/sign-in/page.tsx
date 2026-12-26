import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { EMAIL_ACCOUNTS, GOOGLE, HUMAN_CHECK } from "@/lib/preview";
import { safeNext } from "@/lib/safe-next";
export const metadata: Metadata = { title: "Sign in" };
export default async function Page({ searchParams }: PageProps<"/sign-in">) {
  const q = await searchParams;
  return <div className="narrow page"><AuthForm kind="in" next={safeNext(q.next)} google={GOOGLE} siteKey={HUMAN_CHECK} email={EMAIL_ACCOUNTS || !GOOGLE} problem={typeof q.error === "string" ? q.error : undefined} /></div>;
}
