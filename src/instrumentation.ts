import { PREVIEW } from "./lib/preview";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV === "production") {
    const need = ["DATABASE_URL", "APP_URL", "BETTER_AUTH_SECRET", "DATA_ENCRYPTION_KEY"];
    if (!PREVIEW) need.push("REALTIME_SECRET", "REALTIME_PUBLIC_URL", "ORIGIN_SECRET", "CRON_SECRET", "EMAIL_FROM",
      "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_EMAIL_TOKEN", "ADMIN_EMAILS");
    const missing = need.filter((k) => !process.env[k]);
    if (missing.length) throw new Error(`Missing environment variables: ${missing.join(", ")}`);
    return;
  }
  if (!process.env.DATABASE_URL) await (await import("./lib/db/dev-setup")).devSetup();
}
