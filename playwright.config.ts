import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e", timeout: 120_000, workers: 1,
  webServer: { command: "npm run dev", url: "http://localhost:3000/api/health", reuseExistingServer: true, timeout: 120_000 },
  use: {
    baseURL: "http://localhost:3000", trace: "retain-on-failure", timezoneId: "Asia/Kolkata",
    channel: process.env.E2E_BROWSER ?? "msedge",
    permissions: ["camera", "microphone"],
    launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
  },
});
