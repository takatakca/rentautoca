import { describe, expect, it } from "vitest";
import {
  isLocationFresh,
  LIVE_LOCATION_MAX_AGE_MS,
} from "@/lib/location-freshness";

describe("GPS location freshness", () => {
  const now = Date.parse("2026-12-14T12:00:00.000Z");

  it("accepts a timestamp inside the live window", () => {
    expect(isLocationFresh("2026-12-14T11:59:00.000Z", now)).toBe(true);
  });

  it("accepts the exact two-minute boundary", () => {
    expect(
      isLocationFresh(
        new Date(now - LIVE_LOCATION_MAX_AGE_MS).toISOString(),
        now,
      ),
    ).toBe(true);
  });

  it("marks an event older than two minutes as stale", () => {
    expect(
      isLocationFresh(
        new Date(now - LIVE_LOCATION_MAX_AGE_MS - 1).toISOString(),
        now,
      ),
    ).toBe(false);
  });

  it("never treats a future provider timestamp as live", () => {
    expect(isLocationFresh("2026-12-14T12:00:01.000Z", now)).toBe(false);
  });

  it("rejects missing and invalid timestamps", () => {
    expect(isLocationFresh(undefined, now)).toBe(false);
    expect(isLocationFresh(null, now)).toBe(false);
    expect(isLocationFresh("", now)).toBe(false);
    expect(isLocationFresh("not-a-timestamp", now)).toBe(false);
  });
});
