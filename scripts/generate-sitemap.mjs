import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const sourcePath = resolve(root, "seo-route-registry.json");
const distDir = resolve(root, "dist");
const raw = await readFile(sourcePath, "utf8");
const registry = JSON.parse(raw);

if (!registry?.site || !Array.isArray(registry.routes)) {
  throw new Error("Invalid SEO route registry");
}

const routes = registry.routes.filter(
  (route) => route.indexable === true && route.sitemap === true && !String(route.pattern).includes(":"),
);
const unique = new Set(routes.map((route) => route.pattern));
if (unique.size !== routes.length) throw new Error("Duplicate sitemap route in SEO registry");

const site = String(registry.site).replace(/\/$/, "");
const urls = routes
  .map((route) => {
    const loc = route.pattern === "/" ? `${site}/` : `${site}${route.pattern}`;
    return `  <url><loc>${loc}</loc></url>`;
  })
  .join("\n");

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  urls,
  "</urlset>",
  "",
].join("\n");

await mkdir(distDir, { recursive: true });
await writeFile(resolve(distDir, "sitemap.xml"), xml, "utf8");
await writeFile(resolve(distDir, "seo-route-registry.json"), raw, "utf8");

console.log(`SEO sitemap: ${routes.length} static indexable routes`);
