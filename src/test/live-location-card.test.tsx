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
});
