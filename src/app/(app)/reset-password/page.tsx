import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { HUMAN_CHECK } from "@/lib/preview";
export const metadata: Metadata = { title: "Reset your password" };
export default async function Page({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  return <div className="narrow page"><AuthForm kind={typeof token === "string" ? "reset" : "forgot"} next="/sessions" siteKey={HUMAN_CHECK} token={typeof token === "string" ? token : undefined} /></div>;
}
