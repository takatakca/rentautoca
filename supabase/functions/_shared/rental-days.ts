export const RENTAL_TIME_ZONE = "America/Toronto";

const DAY_MS = 24 * 60 * 60 * 1000;

function civilDayNumber(value: Date, timeZone = RENTAL_TIME_ZONE): number {
  if (Number.isNaN(value.getTime())) throw new RangeError("INVALID_TRIP_DATES");
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(value);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  if (!year || !month || !day) throw new RangeError("INVALID_TRIP_DATES");
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

export function rentalCalendarDays(start: Date, end: Date, timeZone = RENTAL_TIME_ZONE): number {
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end.getTime() <= start.getTime()) {
    throw new RangeError("INVALID_TRIP_DATES");
  }
  return Math.max(1, civilDayNumber(end, timeZone) - civilDayNumber(start, timeZone));
}
