import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("Rentauto production SEO contracts", () => {
  const indexHtml = read("index.html");
  const routeMeta = read("src/components/seo/RouteMeta.tsx");
  const registry = JSON.parse(read("seo-route-registry.json"));
  const robots = read("public/robots.txt");
  const sitemapGenerator = read("scripts/generate-sitemap.mjs");
  const server = read("server.cjs");
  const marketing = read("src/components/marketing/MarketingPage.tsx");
  const readme = read("README.md");

  it("uses one production route registry for client, server and sitemap generation", () => {
    expect(routeMeta).toContain('from "@/lib/seo-registry"');
    expect(server).toContain('seo-route-registry.json');
    expect(sitemapGenerator).toContain('"seo-route-registry.json"');
    expect(registry.site).toBe("https://rentauto.ca");
  });

  it("keeps sitemap routes static, unique and indexable", () => {
    const sitemapRoutes = registry.routes.filter((route: { sitemap: boolean }) => route.sitemap);
    expect(sitemapRoutes.length).toBeGreaterThan(0);
    expect(new Set(sitemapRoutes.map((route: { pattern: string }) => route.pattern)).size).toBe(sitemapRoutes.length);
    expect(sitemapRoutes.every((route: { pattern: string; indexable: boolean }) => route.indexable && !route.pattern.includes(":"))).toBe(true);
    expect(robots).toContain("Sitemap: https://rentauto.ca/sitemap.xml");
  });

  it("fails closed for unknown/private direct requests", () => {
    expect(server).toContain('X-Robots-Tag');
    expect(server).toContain('"noindex, nofollow"');
    expect(routeMeta).toContain('shouldNoIndex(pathname)');
  });

  it("uses rentauto.ca as the production canonical origin", () => {
    expect(indexHtml).not.toMatch(/rel=["']canonical["']/i);
    expect(routeMeta.match(/rel="canonical"/g)).toHaveLength(1);
    expect(routeMeta).toContain('<link rel="canonical" href={canonical} />');
    expect(routeMeta).toContain('noIndex ? "noindex, nofollow" : "index, follow"');
    expect(routeMeta).toContain('|| seoRegistry.site');
    expect(server).toContain('data-rh="true"');
    expect(indexHtml).not.toContain("rentautoca.lovable.app");
    expect(routeMeta).not.toContain("rentautoca.lovable.app");
    expect(indexHtml).toContain('property="og:url" content="https://rentauto.ca/"');
    expect(JSON.stringify(registry)).not.toContain("rentautoca.lovable.app");
  });

  it("does not claim unsupported inventory volume", () => {
    expect(JSON.stringify(registry)).not.toContain("Browse hundreds of cars");
    expect(marketing).not.toContain("Browse hundreds of cars");
  });

  it("keeps the sitemap aligned with static indexable routes", () => {
    const sitemap = read("public/sitemap.xml");
    expect(sitemap).toContain("https://rentauto.ca/concierge");
    expect(sitemap).toContain("https://rentauto.ca/travel-planner");
    expect(sitemap).not.toContain("/checkout");
    expect(sitemap).not.toContain("/trips");
  });

  it("serves real 404s and route-specific initial head metadata", () => {
    const server = read("server.cjs");
    expect(server).toContain("rendered.known ? 200 : 404");
    expect(server).toContain("renderIndex");
    expect(server).toContain("noindex, nofollow");
  });

  it("documents Coolify deployment and public release verification", () => {
    expect(readme).toContain("Rentauto CI");
    expect(readme).toContain("Production runtime: Coolify");
    expect(readme).toContain("manual MochaHost fallback");
    expect(readme).toContain("/revision.txt");
    expect(readme).not.toContain("Welcome to your Lovable project");
    expect(readme).not.toContain("Share -> Publish");
  });
});
