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

  it("keeps transaction bars free from the global fixed nav", () => {
    const mobileNav = read("src/components/layout/MobileBottomNav.tsx");
    expect(mobileNav).toContain("shouldHideMobileBottomNav");
    expect(mobileNav).toContain("check-in|check-out");
  });

  it("keeps calendar and favorite controls at least 44px", () => {
    const calendar = read("src/components/ui/calendar.tsx");
    const vehicleCard = read("src/components/vehicle/VehicleCard.tsx");
    expect(calendar).toContain('"h-11 w-11 bg-transparent p-0');
    expect(calendar).toContain('"h-11 w-11 p-0 font-normal');
    expect(vehicleCard).toContain('"absolute right-2 top-2 flex h-11 w-11');
  });

  it("keeps mobile header and sheet controls at least 44px", () => {
    const header = read("src/components/layout/AppHeader.tsx");
    const sheet = read("src/components/ui/sheet.tsx");
    expect(header).toContain('className={cn("min-h-11 min-w-11"');
    expect(header).toContain('"min-h-11 gap-2 rounded-full px-3"');
    expect(header).toContain('className="relative h-11 w-11 rounded-full p-0"');
    expect(header).toContain('className="mt-3 min-h-11"');
    expect(header).toContain('className="min-h-11 w-full justify-start"');
    expect(sheet).toContain("flex h-11 w-11 items-center justify-center");
  });
});
