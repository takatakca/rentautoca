import { describe, expect, it } from "vitest";
import { shouldShowLiveLocation } from "@/lib/tracking-visibility";

describe("live location visibility", () => {
  it("shows the location card only while the trip is active", () => {
    expect(shouldShowLiveLocation("active")).toBe(true);
    expect(shouldShowLiveLocation("check_out_pending")).toBe(false);
    expect(shouldShowLiveLocation("completed")).toBe(false);
    expect(shouldShowLiveLocation("confirmed")).toBe(false);
    expect(shouldShowLiveLocation("cancelled")).toBe(false);
    expect(shouldShowLiveLocation(null)).toBe(false);
    expect(shouldShowLiveLocation(undefined)).toBe(false);
  });
});
