/**
 * Production Node server for MochaHost / cPanel Node.js hosting.
 *
 * - Serves the Vite production build from /dist
 * - Falls back any unknown route to dist/index.html so React Router (BrowserRouter)
 *   handles deep links like /cars/:id, /trips, /favorites, etc.
 * - Listens on process.env.PORT (cPanel/MochaHost injects this) or 3000 locally.
 *
 * Run:
 *   npm install
 *   npm run build
 *   npm start
 */

const path = require("path");
const fs = require("fs");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Baseline production security headers. Keep this intentionally conservative:
// Rentauto loads payment/auth resources from external providers, so a full
// connect-src/img-src CSP is maintained separately and should be rolled out
// only after browser verification.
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
const DIST_DIR = path.join(__dirname, "dist");
const INDEX_HTML = path.join(DIST_DIR, "index.html");

if (!fs.existsSync(INDEX_HTML)) {
  console.error(
    "[server] dist/index.html not found. Run `npm run build` before starting."
  );
  process.exit(1);
}

// Deployment probes must never fall through to the SPA. Keep them explicit,
// uncacheable and backed by the same dist directory the app serves.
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

// Version probes precede static serving to avoid its one-year asset cache.
app.use(
  express.static(DIST_DIR, {
    index: false,
    maxAge: "1y",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith("index.html")) {
        res.setHeader("Cache-Control", "no-cache");
      }
    },
  })
);

// SPA fallback — only declared React routes get a 200 shell; unknown paths are real 404s.
const INDEX_TEMPLATE = fs.readFileSync(INDEX_HTML, "utf8");

const PUBLIC_HEAD = new Map([
  ["/", ["Rentauto.ca — Peer-to-peer car rental in Canada", "Rent cars from trusted local hosts across Canada. Skip the rental counter and book unique vehicles at great prices."]],
  ["/explore", ["Explore cars to rent in Canada | Rentauto.ca", "Browse cars, SUVs and trucks available to rent from local hosts. Filter by city, dates and vehicle type."]],
  ["/how-it-works", ["How Rentauto works — Rent a car in minutes | Rentauto.ca", "From searching cars to returning the keys: a step-by-step guide to renting a car on Rentauto.ca."]],
  ["/for-hosts", ["Host resources — Earn with your car | Rentauto.ca", "Pricing tools, calendar control, payouts and protection for Rentauto hosts."]],
  ["/airport-rentals", ["Airport car rentals at YUL, YQB and beyond | Rentauto.ca", "Skip the rental counter at Canadian airports and book directly from local hosts."]],
  ["/monthly-car-rentals", ["Monthly car rentals in Quebec | Rentauto.ca", "Long-stay car rentals across Quebec with transparent pricing and monthly discounts."]],
  ["/electric-vehicles", ["Rent an EV — Tesla, Polestar, Ioniq | Rentauto.ca", "Try electric vehicles from local Quebec hosts on Rentauto.ca."]],
  ["/luxury-rentals", ["Luxury car rentals across Quebec | Rentauto.ca", "Book premium cars from local hosts for business trips, events and weekend drives."]],
  ["/safety", ["Safety & trust on Rentauto | Rentauto.ca", "Verified identities, protection plans and trip evidence help keep Rentauto trips safe."]],
  ["/tracking", ["GPS tracking & privacy on Rentauto | Rentauto.ca", "How Rentauto handles in-trip GPS and privacy."]],
  ["/concierge", ["AI Rental Concierge | Rentauto.ca", "Use the Rentauto concierge to find vehicles and compare trip options."]],
  ["/travel-planner", ["Travel Planner — Plan your trip | Rentauto.ca", "Plan a trip and match a vehicle to your route and timing."]],
]);

const KNOWN_SPA_ROUTES = [
  /^\/$/,
  /^\/(?:explore|favorites|messages|profile|more|become-host|terms|privacy|privacy-center|insurance|cancellation-policy|help|how-it-works|for-hosts|airport-rentals|monthly-car-rentals|electric-vehicles|luxury-rentals|safety|tracking|travel-planner|login|signup|forgot-password|reset-password|verify-email)\/?$/,
  /^\/cars\/[^/]+\/?$/,
  /^\/trips\/?$/,
  /^\/trips\/[^/]+(?:\/(?:check-in|check-out|report-issue))?\/?$/,
  /^\/checkout\/[^/]+\/?$/,
  /^\/concierge(?:\/[^/]+)?\/?$/,
  /^\/host(?:\/onboarding|\/cars|\/cars\/new|\/cars\/[^/]+\/(?:edit|documents))?\/?$/,
  /^\/admin(?:\/(?:launch-checklist|vehicle-reviews|incidents|cancellations|payouts|privacy-requests|support))?\/?$/,
  /^\/dashboard(?:\/(?:trips|favorites|messages|profile|documents|payments|notifications|support|security))?\/?$/,
];

const NOINDEX_ROUTES = [
  /^\/(?:admin|checkout|dashboard|favorites|host|login|signup|forgot-password|reset-password|verify-email|messages|more|profile|trips|become-host|privacy-center)(?:\/|$)/,
  /^\/(?:privacy|terms|insurance|cancellation-policy|help)\/?$/,
  /^\/concierge\/[^/]+\/?$/,
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function replaceHeadTag(html, pattern, replacement) {
  return pattern.test(html)
    ? html.replace(pattern, replacement)
    : html.replace("</head>", `${replacement}\n</head>`);
}

function renderInitialHead(pathname, known) {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "") || "/";
  const carRoute = /^\/cars\/[^/]+$/.test(normalized);
  const direct = PUBLIC_HEAD.get(normalized);
  const title = !known
    ? "Page not found | Rentauto.ca"
    : direct?.[0] || (carRoute ? "Car details — Book this vehicle | Rentauto.ca" : "Rentauto.ca");
  const description = !known
    ? "The requested Rentauto.ca page could not be found."
    : direct?.[1] || (carRoute ? "See photos, pricing and availability for this vehicle on Rentauto.ca." : "Rentauto.ca account and booking experience.");
  const noindex = !known || NOINDEX_ROUTES.some((pattern) => pattern.test(normalized));
  const canonical = `https://rentauto.ca${normalized === "/" ? "/" : normalized}`;

  let html = INDEX_TEMPLATE;
  html = replaceHeadTag(html, /<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = replaceHeadTag(html, /<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${escapeHtml(description)}" />`);
  html = replaceHeadTag(html, /<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  html = replaceHeadTag(html, /<meta\s+name=["']robots["'][^>]*>/i, `<meta name="robots" content="${noindex ? "noindex, nofollow" : "index, follow"}" />`);
  html = replaceHeadTag(html, /<meta\s+property=["']og:title["'][^>]*>/i, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  html = replaceHeadTag(html, /<meta\s+property=["']og:description["'][^>]*>/i, `<meta property="og:description" content="${escapeHtml(description)}" />`);
  html = replaceHeadTag(html, /<meta\s+property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${escapeHtml(canonical)}" />`);
  html = replaceHeadTag(html, /<meta\s+name=["']twitter:title["'][^>]*>/i, `<meta name="twitter:title" content="${escapeHtml(title)}" />`);
  html = replaceHeadTag(html, /<meta\s+name=["']twitter:description["'][^>]*>/i, `<meta name="twitter:description" content="${escapeHtml(description)}" />`);
  return html;
}

app.get(/.*/, (req, res) => {
  const known = KNOWN_SPA_ROUTES.some((pattern) => pattern.test(req.path));
  res.setHeader("Cache-Control", "no-cache");
  return res.status(known ? 200 : 404).type("html").send(renderInitialHead(req.path, known));
});

const server = app.listen(PORT, () => {
  const address = server.address();
  console.log(`[server] Rentauto listening on port ${typeof address === "object" ? address.port : PORT}`);
});
