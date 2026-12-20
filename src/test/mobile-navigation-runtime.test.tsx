import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

function renderMobileNav(initialPath: string) {
  const container = document.createElement("div");
  document.body.append(container);
  const root: Root = createRoot(container);

  act(() => {
    root.render(
      <MemoryRouter initialEntries={[initialPath]}>
        <MobileBottomNav />
      </MemoryRouter>,
    );
  });

  return {
    container,
    cleanup: () => {
      act(() => root.unmount());
      container.remove();
    },
  };
}

function linkByLabel(container: HTMLElement, label: string): HTMLAnchorElement {
  const link = container.querySelector<HTMLAnchorElement>(`a[aria-label="${label}"]`);
  if (!link) throw new Error(`Missing mobile navigation link: ${label}`);
  return link;
}

describe("MobileBottomNav runtime accessibility", () => {
  it("exposes the current nested route and updates it after link activation", () => {
    const { container, cleanup } = renderMobileNav("/trips/active");

    try {
      expect(container.querySelector('nav[aria-label="Primary"]')).not.toBeNull();

      const trips = linkByLabel(container, "Trips");
      const favorites = linkByLabel(container, "Favorites");

      expect(trips.getAttribute("aria-current")).toBe("page");
      expect(favorites.hasAttribute("aria-current")).toBe(false);

      favorites.focus();
      expect(document.activeElement).toBe(favorites);

      act(() => favorites.click());

      expect(favorites.getAttribute("aria-current")).toBe("page");
      expect(trips.hasAttribute("aria-current")).toBe(false);
    } finally {
      cleanup();
    }
  });

  it("hides the global fixed nav on checkout and handoff flows", () => {
    for (const path of ["/checkout/trip-1", "/trips/trip-1/check-in", "/trips/trip-1/check-out"]) {
      const { container, cleanup } = renderMobileNav(path);
      try {
        expect(container.querySelector('nav[aria-label="Primary"]')).toBeNull();
      } finally { cleanup(); }
    }
  });

  it("renders every primary mobile destination with the 44px minimum target contract", () => {
    const { container, cleanup } = renderMobileNav("/explore");

    try {
      for (const name of ["Drive", "Favorites", "Trips", "Inbox", "Account"]) {
        const link = linkByLabel(container, name);
        expect(link.classList.contains("min-w-11")).toBe(true);
        expect(link.classList.contains("min-h-11")).toBe(true);
      }
    } finally {
      cleanup();
    }
  });
});
