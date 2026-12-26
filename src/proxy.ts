import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { openInPreview, PREVIEW } from "./lib/preview";

const dev = process.env.NODE_ENV !== "production";

function cameThroughCloudflare(req: NextRequest) {
  const want = process.env.ORIGIN_SECRET;
  if (dev) return true;
  if (!want) return false;
  const a = Buffer.from(req.headers.get("x-origin-secret") ?? ""), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function proxy(req: NextRequest) {
  // Prices and licensing depend on the country header, so nobody may reach the
  // app except through Cloudflare, which is what sets it.
  // A preview takes no bookings or payments, so it may be opened directly.
  if (!PREVIEW && !cameThroughCloudflare(req)) return new NextResponse("Forbidden", { status: 403 });

  const path = req.nextUrl.pathname;
  if (path.startsWith("/api/")) {
    if (PREVIEW && req.method !== "GET" && !openInPreview(path)) return NextResponse.json({ message: "We're not open yet. Please come back soon.", error: "Bookings aren't open yet, so you haven't been charged. Please come back soon." }, { status: 503 });
    const machine = path.startsWith("/api/webhooks/") || path.startsWith("/api/cron/");
    const origin = req.headers.get("origin");
    if (!machine && req.method !== "GET" && origin !== new URL(process.env.APP_URL!).origin) {
      return NextResponse.json({ error: "Bad origin" }, { status: 403 });
    }
    return NextResponse.next();
  }

  // The payment company's form may load on the payment page and nowhere else.
  const pay = path.startsWith("/pay/") ? " https://*.dodopayments.com" : "";
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const ga = "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${ga}`,
    "font-src 'self' data:",
    "media-src 'self' blob:",
    `connect-src 'self' ${process.env.REALTIME_PUBLIC_URL ?? ""} ${ga}${pay}${dev ? " ws:" : ""}`,
    `frame-src 'self' https://challenges.cloudflare.com${pay}`,
    "frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'", "form-action 'self'",
  ].join("; ");
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("content-security-policy", csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("content-security-policy", csp);
  // Search engines may list the real domain only, never the host's spare address with the same pages.
  if (req.headers.get("host") !== new URL(process.env.APP_URL ?? "http://localhost:3000").host) res.headers.set("x-robots-tag", "noindex");
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|icon.svg|api/health).*)"] };
