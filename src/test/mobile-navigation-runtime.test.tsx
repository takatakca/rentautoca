import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

describe("MobileBottomNav runtime accessibility", () => {
  it("exposes the current nested route and updates it after link activation", () => {
    render(
      <MemoryRouter initialEntries={["/trips/active"]}>
        <MobileBottomNav />
      </MemoryRouter>,
    );

    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();

    const trips = screen.getByRole("link", { name: "Trips" });
    const favorites = screen.getByRole("link", { name: "Favorites" });

    expect(trips).toHaveAttribute("aria-current", "page");
    expect(favorites).not.toHaveAttribute("aria-current");

    favorites.focus();
    expect(favorites).toHaveFocus();
    fireEvent.click(favorites);

    expect(favorites).toHaveAttribute("aria-current", "page");
    expect(trips).not.toHaveAttribute("aria-current");
  });

  it("renders every primary mobile destination with the 44px minimum target contract", () => {
    render(
      <MemoryRouter initialEntries={["/explore"]}>
        <MobileBottomNav />
      </MemoryRouter>,
    );

    for (const name of ["Drive", "Favorites", "Trips", "Inbox", "More"]) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveClass("min-w-11", "min-h-11");
    }
  });
});
