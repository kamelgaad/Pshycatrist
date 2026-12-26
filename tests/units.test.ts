import { describe, expect, it } from "vitest";
import { open, seal } from "@/lib/crypto";
import { MARKETS, formatPrice, marketFor } from "@/lib/pricing";
import { safeNext } from "@/lib/safe-next";
import { generateSlots, zonedToUtc } from "@/lib/slots";
import { readTicket, signTicket } from "@/lib/ticket";

describe("slots", () => {
  const base = { days: 0, busy: [], timeZone: "Asia/Kolkata", windows: [{ weekday: 1, startMinute: 600, endMinute: 780 }] };
  const now = new Date("2027-01-04T00:00:00Z"); // Monday 05:30 in India
  it("turns local hours into instants", () => {
    expect(generateSlots({ ...base, now }).map((d) => d.toISOString())).toEqual(["2027-01-04T04:30:00.000Z", "2027-01-04T05:30:00.000Z", "2027-01-04T06:30:00.000Z"]);
  });
  it("needs four hours' notice", () => {
    expect(generateSlots({ ...base, now: new Date("2027-01-04T02:00:00Z") })).toHaveLength(1);
  });
  it("leaves out taken times", () => {
    const busy = [{ startsAt: new Date("2027-01-04T05:30:00Z"), endsAt: new Date("2027-01-04T06:15:00Z") }];
    expect(generateSlots({ ...base, now, busy })).toHaveLength(2);
  });
  it("copes with clock changes", () => {
    expect(zonedToUtc(2027, 3, 14, 150, "America/New_York")).toBeNull(); // 02:30 doesn't exist
    expect(zonedToUtc(2027, 3, 13, 600, "America/New_York")?.toISOString()).toBe("2027-03-13T15:00:00.000Z");
    expect(zonedToUtc(2027, 3, 14, 600, "America/New_York")?.toISOString()).toBe("2027-03-14T14:00:00.000Z");
  });
});

describe("prices", () => {
  it("charges 399 for chat and 699 for video in India", () => {
    const m = marketFor("in")!;
    expect(formatPrice(m.minor.chat, m.currency, m.locale)).toBe("₹399");
    expect(formatPrice(m.minor.video, m.currency, m.locale)).toBe("₹699");
  });
  it("is at or just under half the average elsewhere", () => {
    for (const m of MARKETS) if (m.average) {
      expect(m.minor.video / 100).toBeLessThanOrEqual(m.average / 2);
      expect(m.minor.video / 100).toBeGreaterThan(m.average * 0.45);
      expect(m.minor.chat).toBeLessThan(m.minor.video);
    }
  });
  it("has no price for countries we haven't opened", () => { expect(marketFor("BR")).toBeNull(); expect(marketFor(null)).toBeNull(); });
});

describe("secrets", () => {
  it("opens only in the booking it was sealed for", () => {
    const s = seal("hello", "a");
    expect(open(s, "a")).toBe("hello");
    expect(() => open(s, "b")).toThrow();
  });
  it("refuses forged and expired room tickets", () => {
    const t = { room: "r", user: "u", role: "client" as const, exp: Date.now() + 1000, until: 0 };
    const token = signTicket(t, "k".repeat(32));
    expect(readTicket(token, "k".repeat(32))).toEqual(t);
    expect(readTicket(token, "x".repeat(32))).toBeNull();
    expect(readTicket(token, "k".repeat(32), Date.now() + 5000)).toBeNull();
  });
  it("never redirects off the site", () => {
    expect(safeNext("/psychiatrists/dr-a")).toBe("/psychiatrists/dr-a");
    for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", undefined]) expect(safeNext(bad)).toBe("/sessions");
  });
});
