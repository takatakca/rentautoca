import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/use-favorite", () => ({
  useFavorite: () => ({ isFavorite: false, toggle: vi.fn(), loading: false }),
}));

import { VehicleCard } from "@/components/vehicle/VehicleCard";

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}{location.search}</output>;
}

describe("VehicleCard discovery deep-link navigation", () => {
  it("keeps start/end query values through a real router navigation", () => {
    const container = document.createElement("div");
    document.body.append(container);
    const root: Root = createRoot(container);
    const detailsSearch = "?start=2026-11-01T04%3A00%3A00.000Z&end=2026-11-08T05%3A00%3A00.000Z";

    act(() => {
      root.render(
        <MemoryRouter initialEntries={["/explore" + detailsSearch]}>
          <VehicleCard
            hideFavorite
            detailsSearch={detailsSearch}
            car={{
              id: "11111111-1111-4111-8111-111111111111",
              make: "Test",
              model: "Car",
              year: 2026,
              base_daily_price_cents: 10000,
            }}
          />
          <LocationProbe />
        </MemoryRouter>,
      );
    });

    try {
      const link = container.querySelector<HTMLAnchorElement>("article a");
      expect(link).not.toBeNull();
      act(() => link!.click());
      const location = container.querySelector('[data-testid="location"]')?.textContent || "";
      expect(location).toContain("/cars/11111111-1111-4111-8111-111111111111?");
      const parsed = new URL("https://rentauto.test" + location);
      expect(parsed.searchParams.get("start")).toBe("2026-11-01T04:00:00.000Z");
      expect(parsed.searchParams.get("end")).toBe("2026-11-08T05:00:00.000Z");
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });
});
