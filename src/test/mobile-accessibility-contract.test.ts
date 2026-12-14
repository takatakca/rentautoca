import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("Rentauto mobile accessibility contracts", () => {
  it("provides a keyboard skip link to the application main landmark", () => {
    const layout = read("src/components/layout/AppLayout.tsx");
    expect(layout).toContain('href="#main-content"');
    expect(layout).toContain('id="main-content"');
    expect(layout).toContain("tabIndex={-1}");
  });

  it("does not nest a second main landmark in the privacy centre", () => {
    const privacyCenter = read("src/pages/legal/PrivacyCenter.tsx");
    expect(privacyCenter).not.toContain("<main");
    expect(privacyCenter).toContain('aria-labelledby="privacy-center-title"');
    expect(privacyCenter).toContain('id="privacy-center-title"');
  });

  it("links the privacy toggle to its controlled region and announces saves", () => {
    const preferences = read("src/components/GlobalPreferences.tsx");
    expect(preferences).toContain('aria-controls="rentauto-privacy-choices"');
    expect(preferences).toContain('id="rentauto-privacy-choices"');
    expect(preferences).toContain("aria-busy={busy}");
    expect(preferences).toContain('role="status"');
  });

  it("keeps mobile primary navigation targets at least 44px with current-page state", () => {
    const mobileNav = read("src/components/layout/MobileBottomNav.tsx");
    expect(mobileNav).toContain('aria-label="Primary"');
    expect(mobileNav).toContain('aria-current={isActive ? "page" : undefined}');
    expect(mobileNav).toContain("min-w-11 min-h-11");
  });
});
