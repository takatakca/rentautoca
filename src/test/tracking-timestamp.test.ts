import { describe, expect, it } from "vitest";
import { parseProviderRecordedAt } from "../../supabase/functions/_shared/tracking-timestamp.ts";

describe("provider GPS source timestamp", () => {
  it("normalizes a timezone-aware UTC timestamp", () => {
    expect(
      parseProviderRecordedAt("2026-12-14T12:00:00.123Z"),
    ).toBe("2026-12-14T12:00:00.123Z");
  });

  it("normalizes an explicit timezone offset to UTC", () => {
    expect(
      parseProviderRecordedAt("2026-12-14T12:00:00-05:00"),
    ).toBe("2026-12-14T17:00:00.000Z");
  });

  it("rejects missing, invalid, or timezone-free values", () => {
    expect(parseProviderRecordedAt(undefined)).toBeNull();
    expect(parseProviderRecordedAt(null)).toBeNull();
    expect(parseProviderRecordedAt("")).toBeNull();
    expect(parseProviderRecordedAt("not-a-date")).toBeNull();
    expect(parseProviderRecordedAt("2026-12-14T12:00:00")).toBeNull();
  });
});
