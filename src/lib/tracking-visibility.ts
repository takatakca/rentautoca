/**
 * Live vehicle location is stored and readable only while a trip is active.
 * Starting check-out moves the trip to check_out_pending, after which the
 * ingestion RPC and the RLS read policy both stop exposing location events.
 */
export function shouldShowLiveLocation(status: string | null | undefined): boolean {
  return status === "active";
}
