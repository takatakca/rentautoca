import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { rentalCalendarDays } from "@/lib/rental-dates";
import { rentalCalendarDays as edgeDays } from "../../supabase/functions/_shared/rental-days";

const cases = [
  ["fall DST", "2026-11-01T04:00:00Z", "2026-11-02T05:00:00Z", 1],
  ["spring DST", "2026-03-08T05:00:00Z", "2026-03-09T04:00:00Z", 1],
  ["3 days", "2026-07-01T04:00:00Z", "2026-07-04T04:00:00Z", 3],
  ["7 across fall", "2026-11-01T04:00:00Z", "2026-11-08T05:00:00Z", 7],
  ["leap", "2028-02-28T05:00:00Z", "2028-03-01T05:00:00Z", 2],
  ["365", "2026-01-01T05:00:00Z", "2027-01-01T05:00:00Z", 365],
] as const;

describe("rental civil-day parity", () => {
  for (const [name,start,end,want] of cases) it(name, () => {
    const a=rentalCalendarDays(new Date(start),new Date(end));
    const b=edgeDays(new Date(start),new Date(end));
    expect(a).toBe(want); expect(b).toBe(want); expect(a).toBe(b);
  });
  it("keeps SQL on the same civil timezone", () => {
    const sql=readFileSync(join(process.cwd(),"supabase/draft-migrations/rentauto_booking_payment_authority.sql"),"utf8");
    expect(sql).toContain("AT TIME ZONE 'America/Toronto'");
    expect(sql).not.toContain("EXTRACT(EPOCH FROM (p_end_at - p_start_at)) / 86400.0");
  });
});
