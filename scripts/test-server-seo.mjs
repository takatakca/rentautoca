import { spawn } from "node:child_process";

const port = 4179;
const child = spawn(process.execPath, ["server.cjs"], {
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "pipe"],
});
const base = `http://127.0.0.1:${port}`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

async function ready() {
  for (let i = 0; i < 40; i += 1) {
    try {
      if ((await fetch(`${base}/healthz`)).ok) return;
    } catch {}
    await sleep(100);
  }
  throw new Error("server did not become ready");
}

try {
  await ready();

  const publicResponse = await fetch(`${base}/how-it-works`);
  const publicHtml = await publicResponse.text();
  assert(publicResponse.status === 200, "known public route must be 200");
  assert(publicHtml.includes('rel="canonical" href="https://rentauto.ca/how-it-works"'), "public deep canonical missing");
  assert(publicHtml.includes("How Rentauto works"), "public direct-GET title missing");
  assert(publicHtml.includes('name="robots" content="index, follow"'), "public robots mismatch");

  const privateResponse = await fetch(`${base}/checkout/test-trip`);
  const privateHtml = await privateResponse.text();
  assert(privateResponse.status === 200, "known private SPA route must be 200");
  assert(privateHtml.includes('name="robots" content="noindex, nofollow"'), "private route must be noindex");

  const carResponse = await fetch(`${base}/cars/test-car`);
  const carHtml = await carResponse.text();
  assert(carResponse.status === 200, "vehicle deep link must be 200");
  assert(carHtml.includes('href="https://rentauto.ca/cars/test-car"'), "vehicle canonical missing");
  assert(carHtml.includes("Car details — Book this vehicle"), "vehicle initial head still homepage");

  const missingResponse = await fetch(`${base}/definitely-not-a-route`);
  const missingHtml = await missingResponse.text();
  assert(missingResponse.status === 404, "unknown route must be HTTP 404");
  assert(missingHtml.includes('name="robots" content="noindex, nofollow"'), "404 must be noindex");

  const sitemapResponse = await fetch(`${base}/sitemap.xml`);
  const sitemap = await sitemapResponse.text();
  assert(sitemapResponse.status === 200, "sitemap must be served");
  assert(sitemap.includes("https://rentauto.ca/concierge"), "concierge missing from sitemap");
  assert(sitemap.includes("https://rentauto.ca/travel-planner"), "travel planner missing from sitemap");
  assert(!sitemap.includes("/checkout"), "private checkout leaked into sitemap");

  console.log("Server SEO/404 smoke passed.");
} finally {
  child.kill("SIGTERM");
}
