import { beforeEach, describe, expect, it, vi } from "vitest";
import { getUnavailableCarIds } from "@/lib/availability";

const query = vi.hoisted(() => ({
  from: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  in: vi.fn().mockReturnThis(),
  lt: vi.fn().mockReturnThis(),
  gt: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({ supabase: query }));

describe("public availability", () => {
  const start = new Date("2026-12-10T15:00:00Z");
  const end = new Date("2026-12-11T15:00:00Z");
  const ids = ["car-a", "car-b"];
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses the requested cars and strict overlap boundaries", async () => {
    query.gt.mockResolvedValue({ data: [{ car_id: "car-b" }, { car_id: "car-b" }], error: null });
    expect(await getUnavailableCarIds(ids, start, end)).toEqual(new Set(["car-b"]));
    expect(query.from).toHaveBeenCalledWith("availability_public");
    expect(query.in).toHaveBeenCalledWith("car_id", ids);
    expect(query.lt).toHaveBeenCalledWith("start_at", end.toISOString());
    expect(query.gt).toHaveBeenCalledWith("end_at", start.toISOString());
  });

  it("accepts an empty successful lookup", async () => {
    query.gt.mockResolvedValue({ data: [], error: null });
    expect(await getUnavailableCarIds(ids, start, end)).toEqual(new Set());
  });

  it("rejects failed or missing results even if there are no returned blocks", async () => {
    const error = { message: "Availability unavailable" };
    query.gt.mockResolvedValueOnce({ data: [], error }).mockResolvedValueOnce({ data: null, error: null });
    await expect(getUnavailableCarIds(ids, start, end)).rejects.toBe(error);
    await expect(getUnavailableCarIds(ids, start, end)).rejects.toThrow("Availability data is missing");
  });
});
