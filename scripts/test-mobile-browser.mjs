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
    const popover = page.locator('[data-radix-popper-content-wrapper]').first();
    await popover.waitFor({ state: "visible" });

    await page.keyboard.press("Tab");
    const focusInsidePopover = await page.evaluate(() =>
      Boolean(document.activeElement?.closest('[data-radix-popper-content-wrapper]')),
    );
    assert(focusInsidePopover, `calendar did not receive keyboard focus at ${width}px`);

    await page.keyboard.press("Escape");
    await popover.waitFor({ state: "hidden" });
    const returnedToTrigger = await dateButton.evaluate((button) => document.activeElement === button);
    assert(returnedToTrigger, `Escape did not restore calendar trigger focus at ${width}px`);

    await context.close();
  }

  console.log("Mobile keyboard browser smoke passed at 320/375/390px.");
} finally {
  if (browser) await browser.close();
  child.kill("SIGTERM");
}
