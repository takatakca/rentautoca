export const LOCATION_REFRESH_INTERVAL_MS = 60_000;
export const LOCATION_FRESHNESS_RECHECK_INTERVAL_MS = 5_000;

/**
 * A GPS event is labelled LIVE only for two refresh cycles after its source
 * timestamp. This is a conservative UI freshness window, not a provider SLA.
 */
export const LIVE_LOCATION_MAX_AGE_MINUTES = 2;
export const LIVE_LOCATION_MAX_AGE_MS =
  LIVE_LOCATION_MAX_AGE_MINUTES * 60_000;

export function isLocationFresh(
  recordedAt: string | null | undefined,
  nowMs = Date.now(),
): boolean {
  if (!recordedAt || !Number.isFinite(nowMs)) return false;

  const recordedAtMs = Date.parse(recordedAt);
  if (!Number.isFinite(recordedAtMs)) return false;

  const ageMs = nowMs - recordedAtMs;
  return ageMs >= 0 && ageMs <= LIVE_LOCATION_MAX_AGE_MS;
}
