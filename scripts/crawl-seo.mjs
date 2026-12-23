import { readFile } from "node:fs/promises";

const origin = (process.argv[2] || "http://127.0.0.1:4174").replace(/\/$/, "");
const registry = JSON.parse(await readFile("seo-route-registry.json", "utf8"));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function decodeHtml(value) {
  return value
    .replaceAll("&quot;", '"')
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&amp;", "&");
}
function meta(html, attribute, value) {
  const re = new RegExp(`<meta\\s+[^>]*${attribute}="${escapeRegExp(value)}"[^>]*content="([^"]*)"[^>]*>`, "i");
  const reverse = new RegExp(`<meta\\s+[^>]*content="([^"]*)"[^>]*${attribute}="${escapeRegExp(value)}"[^>]*>`, "i");
  const raw = html.match(re)?.[1] ?? html.match(reverse)?.[1] ?? null;
  return raw === null ? null : decodeHtml(raw);
}
function canonical(html) {
  const raw = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i)?.[1]
    ?? html.match(/<link\s+[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i)?.[1]
    ?? null;
  return raw === null ? null : decodeHtml(raw);
}
function title(html) {
  const raw = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? null;
  return raw === null ? null : decodeHtml(raw);
}

const indexable = registry.routes.filter((route) => route.indexable && route.sitemap);
for (const route of indexable) {
  const response = await fetch(`${origin}${route.pattern}`);
  const html = await response.text();
  assert(response.status === 200, `${route.pattern}: expected 200, got ${response.status}`);
  assert(title(html) === route.title, `${route.pattern}: title mismatch`);
  assert(meta(html, "name", "description") === route.description, `${route.pattern}: description mismatch`);
  assert(meta(html, "name", "robots") === "index, follow", `${route.pattern}: robots mismatch`);
  const expectedCanonical = route.pattern === "/" ? `${registry.site}/` : `${registry.site}${route.pattern}`;
  assert(canonical(html) === expectedCanonical, `${route.pattern}: canonical mismatch`);
}

for (const [path, expectedStatus] of [["/login", 200], ["/privacy-center", 200], ["/privacy", 200], ["/not-a-real-route", 404]]) {
  const response = await fetch(`${origin}${path}`);
  const html = await response.text();
  assert(response.status === expectedStatus, `${path}: expected ${expectedStatus}, got ${response.status}`);
  assert(response.headers.get("x-robots-tag") === "noindex, nofollow", `${path}: missing X-Robots-Tag`);
  assert(meta(html, "name", "robots") === "noindex, nofollow", `${path}: missing HTML noindex`);
}

const robots = await (await fetch(`${origin}/robots.txt`)).text();
assert(robots.includes("Sitemap: https://rentauto.ca/sitemap.xml"), "robots.txt missing sitemap directive");

const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
for (const route of indexable) {
  const expected = route.pattern === "/" ? `${registry.site}/` : `${registry.site}${route.pattern}`;
  assert(sitemap.includes(`<loc>${expected}</loc>`), `sitemap missing ${expected}`);
}
assert(!sitemap.includes("/login"), "sitemap leaked private login route");
assert(!sitemap.includes("/privacy"), "sitemap exposed draft privacy routes");
assert(!sitemap.includes("/cars/:carId"), "sitemap leaked dynamic placeholder");

console.log(`SEO crawl passed: ${indexable.length} indexable routes + private/unknown fail-closed checks`);
