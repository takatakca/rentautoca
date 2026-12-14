const ISO_TIMESTAMP_WITH_TIMEZONE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i;

/**
 * Provider event time must be explicit and timezone-aware. Never substitute
 * server receipt time for a missing source timestamp: queued old pings would
 * otherwise look current to the UI.
 */
export function parseProviderRecordedAt(value: unknown): string | null {
  if (typeof value !== "string" || !ISO_TIMESTAMP_WITH_TIMEZONE.test(value)) {
    return null;
  }

  const timestampMs = Date.parse(value);
  if (!Number.isFinite(timestampMs)) return null;

  return new Date(timestampMs).toISOString();
}
