import { randomBytes } from "node:crypto";
import path from "node:path";
import { defineConfig } from "vitest/config";
export default defineConfig({
  resolve: { alias: { "@": path.resolve("src"), "server-only": path.resolve("tests/empty.ts") } },
  test: {
    include: ["tests/**/*.test.ts"], testTimeout: 30_000, hookTimeout: 60_000,
    env: { PGLITE_DIR: "memory://", DATA_ENCRYPTION_KEY: randomBytes(32).toString("base64"), PAYMENT_PROVIDER: "dev", APP_URL: "http://localhost:3000", LOG_LEVEL: "silent" },
  },
});
