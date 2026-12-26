import { afterEach, expect, test, vi } from "vitest";
import { counted } from "@/lib/counted";

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

test("the live site shows only topics a psychiatrist has checked", async () => {
  vi.stubEnv("NODE_ENV", "production"); vi.resetModules();
  const { ALL_TOPICS, TOPICS } = await import("@/lib/topics");
  expect(new Set(ALL_TOPICS.map((t) => t.slug)).size).toBe(ALL_TOPICS.length);
  expect(TOPICS).toEqual(ALL_TOPICS.filter((t) => t.reviewed));
});

test("analytics never hears about private pages", () => {
  for (const p of ["/", "/book", "/blogs"]) expect(counted(p), p).toBe(true);
  for (const p of ["/mind/feeling-nothing", "/blogs/do-antidepressants-work", "/sessions/1", "/admin", "/sign-in", "/bookings"]) expect(counted(p), p).toBe(false);
});
