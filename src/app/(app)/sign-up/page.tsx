import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { GOOGLE, PREVIEW } from "@/lib/preview";
import { safeNext } from "@/lib/safe-next";
export const metadata: Metadata = { title: "Create an account" };
export default async function Page({ searchParams }: PageProps<"/sign-up">) {
  const q = await searchParams;
  return <div className="narrow page"><AuthForm kind="up" next={safeNext(q.next)} google={GOOGLE} email={!(PREVIEW && GOOGLE)} /></div>;
}
