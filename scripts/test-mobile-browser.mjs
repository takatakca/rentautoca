import { spawn } from "node:child_process";
import { chromium } from "playwright";

const port = 4183;
const child = spawn(process.execPath, ["server.cjs"], {
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "pipe"],
});
const base = `http://127.0.0.1:${port}`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

async function ready() {
  for (let i = 0; i < 50; i += 1) {
    try {
      if ((await fetch(`${base}/healthz`)).ok) return;
    } catch {}
    await sleep(100);
  }
  throw new Error("local server did not become ready");
}

let browser;

async function checkExploreDeepLinks() {
  const context = await browser.newContext({ timezoneId: "America/Toronto" });
  const page = await context.newPage();
  const availabilityRequests = [];

  try {
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== base || route.request().method() !== "GET") return route.abort();
      if (url.pathname === "/rest/v1/cars_public") {
        return route.fulfill({
          json: [{
            id: "11111111-1111-4111-8111-111111111111",
            make: "Fixture",
            model: "Car",
            year: 2026,
            base_daily_price_cents: 10000,
            lat: null,
            lng: null,
          }],
        });
      }
      if (url.pathname === "/rest/v1/availability_public") {
        availabilityRequests.push([url.searchParams.get("end_at"), url.searchParams.get("start_at")]);
      }
      if (url.pathname.startsWith("/rest/v1/")) return route.fulfill({ json: [] });
      return route.continue();
    });

    const cases = [
      ["2026-12-25", "2026-12-27", "Dec 25 – Dec 27", [
        ["gt.2026-12-25T05:00:00.000Z", "lt.2026-12-27T05:00:00.000Z"],
      ]],
      ["2026-12-25T09:30:00-05:00", "2026-12-27T18:00:00-05:00", "Dec 25 – Dec 27", [
        ["gt.2026-12-25T14:30:00.000Z", "lt.2026-12-27T23:00:00.000Z"],
      ]],
      ["2026-02-30", "2026-03-02", "Any dates", []],
      ["2026-12-27", "2026-12-25", "Dec 27 – Return", []],
    ];

    for (const [start, end, label, expectedRequests] of cases) {
      availabilityRequests.length = 0;
      const search = new URLSearchParams({ start, end });
      await page.goto(base + "/explore?" + search, { waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: label, exact: true }).waitFor();
      await page.getByRole("heading", { name: "2026 Fixture Car" }).waitFor();
      assert(
        JSON.stringify(availabilityRequests) === JSON.stringify(expectedRequests),
        "unexpected availability window for " + label + ": " + JSON.stringify(availabilityRequests),
      );
    }
  } finally {
    await context.close();
  }
}

try {
  await ready();
  browser = await chromium.launch({ headless: true });

  for (const width of [320, 375, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 844 } });
    const page = await context.newPage();

    await page.goto(`${base}/how-it-works`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#main-content");

    const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    assert(noOverflow, `horizontal overflow at ${width}px`);

    await page.keyboard.press("Tab");
    const firstFocus = await page.evaluate(() => ({
      href: document.activeElement?.getAttribute("href"),
      text: document.activeElement?.textContent?.trim(),
    }));
    assert(firstFocus.href === "#main-content", `skip link is not first keyboard target at ${width}px`);

    await page.keyboard.press("Enter");
    await page.waitForTimeout(25);
    const mainFocused = await page.evaluate(() => document.activeElement?.id === "main-content");
    assert(mainFocused, `skip link did not focus #main-content at ${width}px`);

    const navSizes = await page.locator('nav[aria-label="Primary"] a').evaluateAll((links) =>
      links.map((link) => {
        const r = link.getBoundingClientRect();
        return { width: r.width, height: r.height, label: link.getAttribute("aria-label") };
      }),
    );
    assert(navSizes.length === 5, `expected 5 mobile nav links at ${width}px`);
    for (const item of navSizes) {
      assert(item.width >= 44 && item.height >= 44, `mobile target below 44px at ${width}px: ${item.label}`);
    }

    await page.goto(`${base}/explore`, { waitUntil: "domcontentloaded" });
    const dateButton = page.getByRole("button", { name: /Any dates/ }).first();
    await dateButton.waitFor({ state: "visible" });
    await dateButton.focus();
    await page.keyboard.press("Enter");
    const popover = page.getByRole("dialog", { name: "Rental dates", exact: true });
    await popover.waitFor({ state: "visible" });

    await page.keyboard.press("Tab");
    const focusInsidePopover = await popover.evaluate((dialog) => dialog.contains(document.activeElement));
    assert(focusInsidePopover, `calendar did not receive keyboard focus at ${width}px`);

    await page.keyboard.press("Escape");
    await popover.waitFor({ state: "hidden" });
    const trigger = await dateButton.elementHandle();
    await page.waitForFunction((button) => document.activeElement === button, trigger);
    await trigger.dispose();

    await context.close();
  }

  await checkExploreDeepLinks();
  console.log("Mobile keyboard smoke and Montréal Explore date-link checks passed.");
} finally {
  if (browser) await browser.close();
  child.kill("SIGTERM");
}
