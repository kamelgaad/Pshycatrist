import "server-only";
import { cookies, headers } from "next/headers";
import { marketFor } from "./pricing";

/**
 * Country from Cloudflare's CF-IPCountry header. The proxy rejects production
 * requests that skipped Cloudflare, so a visitor can't write this header.
 */
export async function getCountry(): Promise<string | null> {
  if (process.env.NODE_ENV !== "production") {
    return (await cookies()).get("dev_country")?.value ?? process.env.DEV_COUNTRY ?? "IN";
  }
  const code = (await headers()).get("cf-ipcountry")?.toUpperCase();
  return code && /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : null;
}
export async function getMarket() {
  const country = await getCountry();
  return { country, market: marketFor(country) };
}
