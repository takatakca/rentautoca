import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LiveLocationCard } from "@/components/tracking/LiveLocationCard";

const mocks = vi.hoisted(() => {
  const channel = { on: vi.fn(), subscribe: vi.fn() };
  channel.on.mockReturnValue(channel);
  channel.subscribe.mockReturnValue(channel);
  return {
    channel,
    useQuery: vi.fn(),
    invalidateQueries: vi.fn(),
    removeChannel: vi.fn(),
  };
});

vi.mock("@tanstack/react-query", () => ({
  useQuery: mocks.useQuery,
  useQueryClient: () => ({ invalidateQueries: mocks.invalidateQueries }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    channel: vi.fn(() => mocks.channel),
    removeChannel: mocks.removeChannel,
  },
}));

describe("LiveLocationCard Realtime subscription", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mocks.useQuery.mockReset().mockReturnValue({ data: [], isLoading: false });
    mocks.invalidateQueries.mockReset();
    mocks.removeChannel.mockReset();
    mocks.channel.on.mockReset().mockReturnValue(mocks.channel);
    mocks.channel.subscribe.mockReset().mockReturnValue(mocks.channel);
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: false });
  });

  it("subscribes to the published location table in the private rentauto schema", async () => {
    await act(async () => {
      root.render(<LiveLocationCard tripId="trip-123" />);
    });

    expect(mocks.channel.on).toHaveBeenCalledWith(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "rentauto",
        table: "vehicle_location_events",
        filter: "trip_id=eq.trip-123",
      },
      expect.any(Function),
    );
    expect(mocks.channel.subscribe).toHaveBeenCalledTimes(1);
  });
  it("labels a recent provider ping as LIVE", async () => {
    mocks.useQuery.mockReturnValue({
      data: [{
        lat: 45.5017,
        lng: -73.5673,
        speed_kmh: 42,
        heading: 180,
        recorded_at: new Date(Date.now() - 30_000).toISOString(),
        accuracy_meters: 8,
      }],
      isLoading: false,
    });

    await act(async () => {
      root.render(<LiveLocationCard tripId="trip-fresh" />);
    });

    expect(host.textContent).toContain("LIVE");
    expect(host.textContent).toContain("Live vehicle location");
    expect(host.textContent).not.toContain("LAST KNOWN");
  });

  it("labels an old provider ping as LAST KNOWN, never LIVE", async () => {
    mocks.useQuery.mockReturnValue({
      data: [{
        lat: 45.5017,
        lng: -73.5673,
        speed_kmh: 42,
        heading: 180,
        recorded_at: new Date(Date.now() - 3 * 60_000).toISOString(),
        accuracy_meters: 8,
      }],
      isLoading: false,
    });

    await act(async () => {
      root.render(<LiveLocationCard tripId="trip-stale" />);
    });

    expect(host.textContent).toContain("LAST KNOWN");
    expect(host.textContent).not.toContain("LIVE");
    expect(host.textContent).toContain("last reported position only");
    expect(host.textContent).toContain("Last known vehicle location");
  });

  it("does not label an invalid timestamp as LIVE", async () => {
    mocks.useQuery.mockReturnValue({
      data: [{
        lat: 45.5017,
        lng: -73.5673,
        speed_kmh: null,
        heading: null,
        recorded_at: "not-a-timestamp",
        accuracy_meters: null,
      }],
      isLoading: false,
    });

    await act(async () => {
      root.render(<LiveLocationCard tripId="trip-invalid" />);
    });

    expect(host.textContent).toContain("LAST KNOWN");
    expect(host.textContent).not.toContain("LIVE");
    expect(host.textContent).toContain("Update time unavailable");
  });
});
