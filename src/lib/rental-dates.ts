export const RENTAL_TIME_ZONE = "America/Toronto";

const DAY_MS = 24 * 60 * 60 * 1000;

function civilDayNumber(value: Date, timeZone = RENTAL_TIME_ZONE): number {
  if (Number.isNaN(value.getTime())) throw new RangeError("INVALID_TRIP_DATES");
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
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

export function parseRentalDateParam(value: string | null, fallback: Date): Date {
  if (!value) return new Date(fallback.getTime());
  let parsed: Date;
  const civil = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (civil) {
    parsed = new Date(Number(civil[1]), Number(civil[2]) - 1, Number(civil[3]));
    if (parsed.getFullYear() !== Number(civil[1]) || parsed.getMonth() !== Number(civil[2]) - 1 || parsed.getDate() !== Number(civil[3])) {
      return new Date(fallback.getTime());
    }
  } else {
    parsed = new Date(value);
  }
  return Number.isNaN(parsed.getTime()) ? new Date(fallback.getTime()) : parsed;
}

export function ensureRentalEndDate(start: Date, candidate: Date, fallbackDays = 3): Date {
  if (!Number.isNaN(candidate.getTime()) && candidate.getTime() > start.getTime()) return candidate;
  const fallback = new Date(start.getTime());
  fallback.setDate(fallback.getDate() + fallbackDays);
  return fallback;
}
