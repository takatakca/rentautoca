import { describe, expect, it } from "vitest";
import { shouldNoIndex } from "./seo-indexing";
import { findSeoRoute, seoRegistry } from "./seo-registry";

describe("route indexing policy", () => {
  it.each(["/", "/explore", "/cars/vehicle-123", "/for-hosts", "/how-it-works", "/privacy", "/concierge", "/travel-planner"])(
    "allows public known route %s",
    (route) => expect(shouldNoIndex(route)).toBe(false),
  );

  it.each(["/trips", "/trips/abc", "/checkout/abc", "/dashboard/payments", "/admin/support", "/host/cars", "/profile", "/login", "/signup", "/favorites", "/messages", "/concierge/thread-123", "/TRIPS/", "/become-host", "/host/cars/new", "/host/cars/abc/documents", "/admin/privacy-requests", "/dashboard/security", "/privacy-center"])(
    "excludes private route %s",
    (route) => expect(shouldNoIndex(route)).toBe(true),
  );

  it.each(["/privacy", "/terms", "/insurance", "/cancellation-policy", "/help"])(
    "excludes draft legal content from indexing at %s",
    (route) => expect(shouldNoIndex(route)).toBe(true),
  );

  it("excludes all unknown or 404 routes", () => {
    expect(shouldNoIndex("/not-a-real-route")).toBe(true);
  });

  it("matches dynamic routes and path segment boundaries", () => {
    expect(findSeoRoute("/cars/vehicle-123")?.pattern).toBe("/cars/:carId");
    expect(shouldNoIndex("/hosted-vehicles")).toBe(true);
    expect(shouldNoIndex("/tripstory")).toBe(true);
  });

  it("keeps sitemap entries indexable, static and unique", () => {
    const sitemap = seoRegistry.routes.filter((route) => route.sitemap);
    expect(sitemap.length).toBeGreaterThan(0);
    expect(new Set(sitemap.map((route) => route.pattern)).size).toBe(sitemap.length);
    expect(sitemap.every((route) => route.indexable && !route.pattern.includes(":"))).toBe(true);
  });
});
