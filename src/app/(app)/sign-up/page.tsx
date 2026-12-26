import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { safeNext } from "@/lib/safe-next";
export const metadata: Metadata = { title: "Create an account" };
export default async function Page({ searchParams }: PageProps<"/sign-up">) {
  return <div className="narrow page"><AuthForm kind="up" next={safeNext((await searchParams).next)} /></div>;
}
