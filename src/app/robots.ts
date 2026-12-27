import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/sessions", "/reset-password"] }, sitemap: new URL("/sitemap.xml", process.env.APP_URL ?? "http://localhost:3000").href };
}
