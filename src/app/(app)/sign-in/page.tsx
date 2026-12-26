import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { safeNext } from "@/lib/safe-next";
export const metadata: Metadata = { title: "Sign in" };
export default async function Page({ searchParams }: PageProps<"/sign-in">) {
  return <div className="narrow page"><AuthForm kind="in" next={safeNext((await searchParams).next)} /></div>;
}
