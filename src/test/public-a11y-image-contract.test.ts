import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("public accessibility and image-loading contracts", () => {
  const layout = read("src/components/layout/AppLayout.tsx");
  const app = read("src/App.tsx");
  const listing = read("src/pages/CarListing.tsx");
  const button = read("src/components/ui/button.tsx");
  const vehicle = read("src/components/vehicle/VehicleCard.tsx");
  const gallery = read("src/components/listing/PhotoGallery.tsx");
  const footer = read("src/components/layout/PublicFooter.tsx");
  const header = read("src/components/layout/AppHeader.tsx");
  const favorites = read("src/pages/Favorites.tsx");
  const concierge = read("src/components/concierge/ConciergeChat.tsx");
  const calendar = read("src/components/ui/calendar.tsx");
  const sidebar = read("src/components/ui/sidebar.tsx");
  const editorialHero = read("src/components/marketing/EditorialHero.tsx");
  const destinationTiles = read("src/components/marketing/DestinationTiles.tsx");
  const home = read("src/pages/Home.tsx");

  it("provides one route-level main landmark with a keyboard skip target", () => {
    expect(layout).toContain('href="#main-content"');
    expect(layout).toContain('id="main-content"');
    expect(layout).toContain('tabIndex={-1}');
    expect(listing).not.toContain('<main className="min-w-0 space-y-10">');
    expect(listing).not.toContain("</main>");
    expect(listing).toContain('aria-label="Vehicle details"');
  });

  it("announces route loading and route changes to assistive technology", () => {
    expect(app).toContain('role="status"');
    expect(app).toContain("Loading page…");
    expect(layout).toContain('aria-live="polite"');
    expect(layout).toContain("Page content updated");
  });

  it("keeps primary interactive targets at least 44 CSS pixels", () => {
    expect(button).toContain('default: "min-h-11 px-4 py-2"');
    expect(button).toContain('sm: "min-h-11 rounded-md px-3"');
    expect(button).toContain('icon: "h-11 w-11"');
    expect(vehicle).toContain("h-11 w-11 items-center");
    expect(header).toContain("relative h-11 w-11 rounded-full");
    expect(favorites).toContain('className="h-11 w-11"');
    expect(concierge).toContain('className="h-11 w-11 shrink-0 rounded-xl"');
    expect(calendar).toContain('"h-11 w-11 p-0 font-normal');
    expect(sidebar).toContain('cn("h-11 w-11", className)');
  });

  it("versions the complete responsive WebP/AVIF asset matrix", () => {
    const stems = ["hero-road", "hero-mobile", "loc-montreal", "loc-quebec", "loc-laval", "loc-yul"];
    const widths = [640, 960, 1280];
    const formats = ["avif", "webp"];
    const expected = stems.flatMap((stem) =>
      widths.flatMap((width) => formats.map((format) => `${stem}-${width}.${format}`)),
    ).sort();
    const directory = join(root, "public/images/rentauto");
    const actual = readdirSync(directory).filter((name) => /\.(avif|webp)$/.test(name)).sort();

    expect(actual).toEqual(expected);
    expect(actual.every((name) => statSync(join(directory, name)).size > 0)).toBe(true);
  });

  it("uses responsive AVIF/WebP sources with JPEG fallbacks on public editorial imagery", () => {
    expect(editorialHero).toContain('type="image/avif"');
    expect(editorialHero).toContain('type="image/webp"');
    expect(editorialHero).toContain("hero-road-1280.avif");
    expect(editorialHero).toContain("hero-mobile-1280.webp");
    expect(destinationTiles).toContain("loc-montreal");
    expect(destinationTiles).toContain("loc-quebec");
    expect(destinationTiles).toContain("loc-laval");
    expect(destinationTiles).toContain("loc-yul");
    expect(home).toContain("loc-yul-1280.avif");
    expect(home).toContain("loc-yul-1280.webp");
  });

  it("prioritizes the vehicle hero image and keeps mobile support links visible", () => {
    expect(gallery.match(/fetchPriority="high"/g)?.length).toBeGreaterThanOrEqual(2);
    expect(gallery).toContain('decoding="async"');
    expect(footer).not.toContain("hidden md:block");
    expect(footer).toContain("pb-24 md:pb-0");
  });
});
