import { Analytics } from "@/components/analytics";
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const id = process.env.GA_MEASUREMENT_ID;
  return <>{children}{id && <Analytics id={id} />}</>;
}
