import { describe, expect, it } from "vitest";
import { ensureRentalEndDate, parseRentalDateParam } from "@/lib/rental-dates";

describe("rental deep-link date parsing", () => {
  it("falls back rather than producing Invalid Date", () => {
    const fallback = new Date(2026, 6, 1);
    const parsed = parseRentalDateParam("not-a-date", fallback);
    expect(parsed.getTime()).toBe(fallback.getTime());
    expect(() => parsed.toISOString()).not.toThrow();
  });
  it("keeps civil YYYY-MM-DD in the browser calendar date", () => {
    const parsed = parseRentalDateParam("2026-11-01", new Date(0));
    expect([parsed.getFullYear(), parsed.getMonth(), parsed.getDate()]).toEqual([2026,10,1]);
  });
  it("repairs reversed ranges", () => {
    const start = new Date(2026,10,1);
    const end = ensureRentalEndDate(start, new Date(2026,9,31));
    expect(end.getTime()).toBeGreaterThan(start.getTime());
  });
});
