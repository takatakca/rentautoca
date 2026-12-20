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
    from: vi.fn(),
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
    from: mocks.from,
    removeChannel: mocks.removeChannel,
  },
}));

describe("LiveLocationCard Realtime subscription", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mocks.useQuery.mockReset().mockReturnValue({ data: [], isLoading: false });
    mocks.invalidateQueries.mockReset();
    mocks.from.mockReset();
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
    vi.useRealTimers();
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
    expect(host.textContent).toContain("Waiting for first location ping");
  });
  it("preserves a location-read failure instead of presenting an empty history", async () => {
    const error = new Error("Synthetic location query failure");
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: null, error }),
    });
    mocks.useQuery.mockReturnValue({ data: undefined, isLoading: false, isError: true });

    await act(async () => {
      root.render(<LiveLocationCard tripId="trip-read-failure" />);
    });

    await expect(mocks.useQuery.mock.calls[0]?.[0].queryFn()).rejects.toBe(error);
    expect(host.textContent).toContain("Vehicle location is temporarily unavailable.");
    expect(host.textContent).not.toContain("Waiting for first location ping");
  });

  it("hides cached coordinates after a failed refresh", async () => {
    mocks.useQuery.mockReturnValue({
      data: [{
        lat: 0,
        lng: 0,
        speed_kmh: null,
        heading: null,
        recorded_at: new Date(Date.now() - 30_000).toISOString(),
        accuracy_meters: null,
      }],
      isLoading: false,
      isError: true,
    });

    await act(async () => {
      root.render(<LiveLocationCard tripId="trip-cached-refresh-failure" />);
    });

    expect(host.textContent).toContain("Vehicle location is temporarily unavailable.");
    expect(host.textContent).not.toContain("LIVE");
    expect(host.querySelector("iframe")).toBeNull();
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
  it("changes LIVE to LAST KNOWN when the source ping ages past the threshold", async () => {
    vi.useFakeTimers();
    const start = new Date("2026-12-14T12:00:00.000Z");
    vi.setSystemTime(start);
    mocks.useQuery.mockReturnValue({
      data: [{
        lat: 45.5017,
        lng: -73.5673,
        speed_kmh: 42,
        heading: 180,
        recorded_at: new Date(start.getTime() - 60_000).toISOString(),
        accuracy_meters: 8,
      }],
      isLoading: false,
    });

    await act(async () => {
      root.render(<LiveLocationCard tripId="trip-aging" />);
    });
    expect(host.textContent).toContain("LIVE");

    await act(async () => {
      vi.advanceTimersByTime(65_000);
    });

    expect(host.textContent).toContain("LAST KNOWN");
    expect(host.textContent).not.toContain("LIVE");
  });
});
