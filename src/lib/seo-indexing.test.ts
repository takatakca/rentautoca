import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { shouldNoIndex } from "./seo-indexing";

describe("route indexing policy", () => {
  it.each(["/", "/explore", "/cars/vehicle-123", "/for-hosts", "/how-it-works", "/concierge", "/travel-planner"])(
    "allows public known route %s",
    (route) => expect(shouldNoIndex(route, true)).toBe(false),
  );

  it.each([
    "/trips", "/trips/abc", "/checkout/abc", "/dashboard/payments",
    "/admin/support", "/host/cars", "/profile", "/login", "/signup",
    "/favorites", "/messages", "/concierge/thread-123", "/TRIPS/",
    "/become-host", "/privacy-center",
  ])("excludes private route %s", (route) => {
    expect(shouldNoIndex(route, true)).toBe(true);
  });

  it.each(["/privacy", "/terms", "/insurance", "/cancellation-policy", "/help"])(
    "excludes unapproved draft legal route %s from indexing",
    (route) => expect(shouldNoIndex(route, true)).toBe(true),
  );

  it("excludes all unknown or 404 routes", () => {
    expect(shouldNoIndex("/not-a-real-route", false)).toBe(true);
  });

  it("uses path segment boundaries instead of overly broad prefix matching", () => {
    expect(shouldNoIndex("/hosted-vehicles", true)).toBe(false);
    expect(shouldNoIndex("/tripstory", true)).toBe(false);
  });
});

describe("public XML sitemap", () => {
  const sitemap = readFileSync(resolve(process.cwd(), "public/sitemap.xml"), "utf8");
  const robots = readFileSync(resolve(process.cwd(), "public/robots.txt"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\\/loc>/g)].map((match) => match[1]);

  it("contains unique canonical HTTPS marketing routes", () => {
    expect(sitemap).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(urls.length).toBeGreaterThan(5);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.every((url) => url.startsWith("https://rentauto.ca/"))).toBe(true);
    expect(urls).toContain("https://rentauto.ca/");
    expect(urls).toContain("https://rentauto.ca/explore");
    expect(urls).toContain("https://rentauto.ca/how-it-works");
  });

  it("does not list private or draft legal routes", () => {
    for (const path of [
      "/privacy", "/terms", "/insurance", "/cancellation-policy", "/help",
      "/privacy-center", "/login", "/signup", "/admin", "/dashboard",
      "/trips", "/checkout", "/profile",
    ]) {
      expect(urls).not.toContain(`https://rentauto.ca${path}`);
    }
  });

  it("advertises the sitemap in robots.txt", () => {
    expect(robots).toContain("Sitemap: https://rentauto.ca/sitemap.xml");
  });
});
