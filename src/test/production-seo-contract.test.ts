import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("Rentauto production SEO contracts", () => {
  const indexHtml = read("index.html");
  const routeMeta = read("src/components/seo/RouteMeta.tsx");
  const marketing = read("src/components/marketing/MarketingPage.tsx");
  const readme = read("README.md");

  it("uses rentauto.ca as the production canonical origin", () => {
    expect(indexHtml).toContain('rel="canonical" href="https://rentauto.ca/"');
    expect(indexHtml).toContain('property="og:url" content="https://rentauto.ca/"');
    expect(routeMeta).toContain('|| "https://rentauto.ca"');
    expect(indexHtml).not.toContain("rentautoca.lovable.app");
    expect(routeMeta).not.toContain("rentautoca.lovable.app");
  });

  it("does not claim unsupported inventory volume", () => {
    expect(routeMeta).not.toContain("Browse hundreds of cars");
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
    expect(server).toContain("known ? 200 : 404");
    expect(server).toContain("renderInitialHead");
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
