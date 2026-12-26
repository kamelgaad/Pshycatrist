import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
export const metadata: Metadata = { title: "Reset your password" };
export default async function Page({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  return <div className="narrow page"><AuthForm kind={typeof token === "string" ? "reset" : "forgot"} next="/sessions" token={typeof token === "string" ? token : undefined} /></div>;
}
