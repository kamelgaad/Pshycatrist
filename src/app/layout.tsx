import type { Metadata } from "next";
import { Aleo, Nunito } from "next/font/google";
import { Footer, Header } from "@/components/frame";
import { Providers } from "@/components/providers";
import { BRAND } from "@/lib/brand";
import "./globals.css";

// Soft, rounded letters that stay easy to read: what readers rated most pleasant.
const face = Nunito({ variable: "--font-face", subsets: ["latin", "latin-ext"] });
const display = Aleo({ variable: "--font-display", subsets: ["latin", "latin-ext"] });

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: { default: `${BRAND.name}: ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: "Talk privately with a registered psychiatrist, by chat or video. 45 minutes, one to one. You don't need the right words.",
  openGraph: { siteName: BRAND.name, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${face.variable} ${display.variable}`}><body><Providers>
      <Header /><main id="main">{children}</main><Footer />
    </Providers></body></html>
  );
}
