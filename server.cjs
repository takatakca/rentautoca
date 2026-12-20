/**
 * Production Node server for Rentauto.
 * Serves the immutable Vite build and injects deterministic SEO head metadata
 * for direct GET requests from the shared SEO route registry generated at build.
 */

const path = require("path");
const fs = require("fs");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const DIST_DIR = path.join(__dirname, "dist");
const INDEX_HTML = path.join(DIST_DIR, "index.html");
const SEO_REGISTRY = path.join(DIST_DIR, "seo-route-registry.json");

app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Content-Security-Policy", "frame-ancestors 'self'");
  res.setHeader(
    "Permissions-Policy",
    "camera=(self), microphone=(self), geolocation=(self), payment=(self)"
  );
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  next();
});

if (!fs.existsSync(INDEX_HTML)) {
  console.error("[server] dist/index.html not found. Run `npm run build` before starting.");
  process.exit(1);
}
const indexTemplate = fs.readFileSync(INDEX_HTML, "utf8");
let seoRegistryCache = null;

function getSeoRegistry() {
  if (seoRegistryCache) return seoRegistryCache;
  const candidates = [
    SEO_REGISTRY,
    path.join(__dirname, "seo-route-registry.json"),
  ];
  const registryPath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!registryPath) return null;
  seoRegistryCache = JSON.parse(fs.readFileSync(registryPath, "utf8"));
  return seoRegistryCache;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function routePatternToRegExp(pattern) {
  if (pattern === "/") return /^\/$/;
  const segments = String(pattern).split("/").map((segment) =>
    segment.startsWith(":") ? "[^/]+" : escapeRegExp(segment)
  );
  return new RegExp(`^${segments.join("/")}/?$`, "i");
}

function findSeoRoute(registry, pathname) {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return registry.routes.find((route) => routePatternToRegExp(route.pattern).test(normalized));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function replaceMeta(html, pattern, replacement) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace("</head>", `    ${replacement}\n  </head>`);
}

function renderIndex(pathname) {
  const registry = getSeoRegistry();
  if (!registry) return { html: indexTemplate, indexable: false, known: true };
  const route = findSeoRoute(registry, pathname);
  const meta = route || registry.fallback;
  const indexable = route?.indexable === true;
  const site = String(registry.site).replace(/\/$/, "");
  const canonical = `${site}${pathname === "/" ? "/" : pathname.replace(/\/+$/, "")}`;
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const url = escapeHtml(canonical);
  const robots = indexable ? "index, follow" : "noindex, nofollow";

  let html = indexTemplate
    .replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${description}" />`);

  html = replaceMeta(html, /<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" data-rh="true" />`);

  html = replaceMeta(html, /<meta\s+name="robots"[^>]*>/i, `<meta name="robots" content="${robots}" />`);
  html = replaceMeta(html, /<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${title}" />`);
  html = replaceMeta(html, /<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${description}" />`);
  html = replaceMeta(html, /<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${url}" />`);
  html = replaceMeta(html, /<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${title}" />`);
  html = replaceMeta(html, /<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${description}" />`);

  return { html, indexable, known: Boolean(route) };
}

app.get("/healthz", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.type("text/plain").status(200).send("ok");
});

app.get("/revision.txt", (_req, res) => {
  const revisionPath = path.join(DIST_DIR, "revision.txt");
  res.setHeader("Cache-Control", "no-store");
  if (!fs.existsSync(revisionPath)) {
    return res.status(404).type("text/plain").send("revision missing");
  }
  return res.type("text/plain").sendFile(revisionPath);
});

app.use(
  express.static(DIST_DIR, {
    index: false,
    maxAge: "1y",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith("index.html") || filePath.endsWith("sitemap.xml") || filePath.endsWith("robots.txt")) {
        res.setHeader("Cache-Control", "no-cache");
      }
    },
  })
);

// SPA fallback — direct GETs receive deterministic SEO metadata when the build registry is present.
app.get(/.*/, (req, res) => {
  const rendered = renderIndex(req.path);
  res.setHeader("Cache-Control", "no-cache");
  if (!rendered.indexable) res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.type("html").status(rendered.known ? 200 : 404).send(rendered.html);
});

const server = app.listen(PORT, () => {
  const address = server.address();
  console.log(`[server] Rentauto listening on port ${typeof address === "object" ? address.port : PORT}`);
});
