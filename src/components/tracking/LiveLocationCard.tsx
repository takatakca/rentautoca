import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, Activity, Clock, Wifi } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import {
  isLocationFresh,
  LIVE_LOCATION_MAX_AGE_MINUTES,
  LOCATION_FRESHNESS_RECHECK_INTERVAL_MS,
  LOCATION_REFRESH_INTERVAL_MS,
} from "@/lib/location-freshness";

interface Props {
  tripId: string;
  showRoute?: boolean;
}

type LocEvent = {
  lat: number;
  lng: number;
  speed_kmh: number | null;
  heading: number | null;
  recorded_at: string;
  accuracy_meters: number | null;
};

export function LiveLocationCard({ tripId, showRoute = false }: Props) {
  const queryClient = useQueryClient();
  const queryKey = ["live-location", tripId, showRoute];

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: async (): Promise<LocEvent[]> => {
      const { data: events, error } = await supabase
        .from("vehicle_location_events")
        .select("lat, lng, speed_kmh, heading, recorded_at, accuracy_meters")
        .eq("trip_id", tripId)
        .order("recorded_at", { ascending: false })
        .limit(showRoute ? 50 : 1);
      if (error) throw error;
      return (events as LocEvent[]) || [];
    },
    refetchInterval: LOCATION_REFRESH_INTERVAL_MS,
  });

  // Supabase Realtime — instant updates without polling
  useEffect(() => {
    const channel = supabase
      .channel(`location-${tripId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "rentauto",
          table: "vehicle_location_events",
          filter: `trip_id=eq.${tripId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId]);

  const last = isError ? undefined : data?.[0];
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Re-evaluate freshness locally; do not wait for the 60s network poll to
  // expire a LIVE badge when the source event crosses the 120s threshold.
  useEffect(() => {
    const timer = window.setInterval(
      () => setNowMs(Date.now()),
      LOCATION_FRESHNESS_RECHECK_INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, []);
  const isLive = isLocationFresh(last?.recorded_at, nowMs);
  const lastRecordedAt = last ? new Date(last.recorded_at) : null;
  const hasUsableTimestamp =
    lastRecordedAt !== null &&
    Number.isFinite(lastRecordedAt.getTime()) &&
    lastRecordedAt.getTime() <= nowMs;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">{!last ? "Vehicle location" : isLive ? "Live vehicle location" : "Last known vehicle location"}</h3>
        </div>
        {last && (
          <span
            role="status"
            aria-label={
              isLive
                ? `Live GPS location updated within the last ${LIVE_LOCATION_MAX_AGE_MINUTES} minutes`
                : "Last known GPS location; no valid recent update"
            }
            title={
              isLive
                ? "Recent GPS update"
                : "This is the last reported position, not a live location"
            }
            className={`flex items-center gap-1 text-[10px] font-bold ${isLive ? "text-success" : "text-amber-700 dark:text-amber-300"}`}
          >
            {isLive ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                </span>
                <Wifi className="h-3 w-3" />
                LIVE
              </>
            ) : (
              <>
                <Clock className="h-3 w-3" />
                LAST KNOWN
              </>
            )}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="p-4 space-y-2">
          <Skeleton className="aspect-[16/9] w-full rounded-lg" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : isError ? (
        <p role="status" className="p-6 text-center text-sm text-muted-foreground">
          Vehicle location is temporarily unavailable.
        </p>
      ) : !last ? (
        <div className="p-6 text-center text-sm text-muted-foreground">
          <MapPin className="h-8 w-8 mx-auto mb-2 opacity-40" aria-hidden="true" />
          Waiting for first location ping. Tracking activates after check-in.
        </div>
      ) : (
        <>
          {!isLive && (
            <div
              role="status"
              className="flex items-start gap-2 border-b border-border bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200"
            >
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              No valid GPS update has been received in the last {LIVE_LOCATION_MAX_AGE_MINUTES} minutes.
              This is the last reported position only, not a live location.
            </div>
          )}
          <div className="relative aspect-[16/9] bg-muted">
            <iframe
              title={isLive ? "Live vehicle location map" : "Last known vehicle location map"}
              className="w-full h-full"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(last.lng) - 0.01}%2C${Number(last.lat) - 0.01}%2C${Number(last.lng) + 0.01}%2C${Number(last.lat) + 0.01}&layer=mapnik&marker=${last.lat}%2C${last.lng}`}
              loading="lazy"
            />
          </div>
          <div className="p-4 space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <span className="font-mono text-xs">
                {Number(last.lat).toFixed(5)}, {Number(last.lng).toFixed(5)}
              </span>
            </div>
            {last.speed_kmh != null && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Activity className="h-4 w-4" aria-hidden="true" /> {Number(last.speed_kmh).toFixed(0)} km/h
              </div>
            )}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" aria-hidden="true" />{" "}
              {hasUsableTimestamp && lastRecordedAt
                ? `Updated ${formatDistanceToNow(lastRecordedAt, { addSuffix: true })}`
                : "Update time unavailable"}
            </div>
            {showRoute && data && data.length > 1 && (
              <p className="text-xs text-muted-foreground pt-2 border-t border-border mt-2">
                {data.length} location pings in this trip
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
