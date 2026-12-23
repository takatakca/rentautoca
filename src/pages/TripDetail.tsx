/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { ArrowLeft, MapPin, Calendar, Shield, AlertTriangle, KeyRound, LogOut, MessageCircle, CreditCard, Clock3 } from "lucide-react";
import { format } from "date-fns";
import { bookingRef } from "@/lib/dashboard-utils";
import { GpsAuthorizationCard } from "@/components/tracking/GpsAuthorizationCard";
import { LiveLocationCard } from "@/components/tracking/LiveLocationCard";
import { TripReviewCard } from "@/components/trips/TripReviewCard";
import { TripEvidenceCard } from "@/components/trips/TripEvidenceCard";
import { TripCancellationCard } from "@/components/trips/TripCancellationCard";
import { shouldShowLiveLocation } from "@/lib/tracking-visibility";

export default function TripDetail() {
  const { tripId } = useParams<{ tripId: string }>();
  const { user, isLoading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [trip, setTrip] = useState<any>(null);
  const [car, setCar] = useState<any>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !tripId) return;
    (async () => {
      setLoading(true);
      const { data: t, error: tErr } = await supabase
        .from("trips")
        .select("*")
        .eq("id", tripId)
        .maybeSingle();
      if (tErr || !t) {
        setError(tErr?.message || "Trip not found");
        setLoading(false);
        return;
      }
      setTrip(t);
      const [{ data: c }, { data: p }] = await Promise.all([
        supabase
          .from("cars_accessible")
          .select("id, make, model, year, title, location_label, host_id")
          .eq("id", t.car_id)
          .maybeSingle(),
        supabase
          .from("car_photos")
          .select("url")
          .eq("car_id", t.car_id)
          .order("sort_order"),
      ]);
      setCar(c);
      setPhotos((p || []).map((x: any) => x.url));
      setLoading(false);
    })();
  }, [tripId, authLoading]);

  if (loading) {
    return (
      <div className="container py-8 max-w-3xl mx-auto pb-24 md:pb-8 space-y-3">
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="container py-8 max-w-3xl mx-auto pb-24 md:pb-8">
        <ErrorState
          title="Trip not found"
          description={error || "We couldn't load this trip."}
          onRetry={() => (window.location.href = "/trips")}
        />
      </div>
    );
  }

  const pricing = trip.pricing_breakdown || {};
  const protection = pricing.protection_snapshot;

  return (
    <div className="container py-8 max-w-3xl mx-auto pb-24 md:pb-8 space-y-4">
      <Link
        to="/trips"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to trips
      </Link>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-2 rounded-xl overflow-hidden">
          <img src={photos[0]} alt="" className="aspect-[4/3] object-cover w-full row-span-2" />
          {photos.slice(1, 3).map((p, i) => (
            <img key={i} src={p} alt="" className="aspect-[4/3] object-cover w-full" />
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {car ? `${car.year} ${car.make} ${car.model}` : "Vehicle"}
          </CardTitle>
          <p className="font-mono text-xs text-muted-foreground">
            Booking {bookingRef(trip.id, trip.created_at, trip.booking_reference)}
          </p>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            {format(new Date(trip.start_at), "MMM d, yyyy h:mma")} →{" "}
            {format(new Date(trip.end_at), "MMM d, yyyy h:mma")}
          </div>
          {trip.pickup_location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" /> Pickup: {trip.pickup_location}
            </div>
          )}
          {trip.return_location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" /> Return: {trip.return_location}
            </div>
          )}
          <div className="pt-2 flex items-center gap-2 flex-wrap">
            <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary capitalize">
              {trip.status.replace(/_/g, " ")}
            </span>
            {trip.status === "approved" && trip.guest_id === user?.id && (
              <Button asChild size="sm">
                <Link to={`/checkout/${trip.id}`}>
                  <CreditCard className="h-3.5 w-3.5 mr-1" />Complete payment
                </Link>
              </Button>
            )}
            {["confirmed", "check_in_pending"].includes(trip.status) && trip.guest_id === user?.id && (
              <Button asChild size="sm"><Link to={`/trips/${trip.id}/check-in`}><KeyRound className="h-3.5 w-3.5 mr-1" />Start check-in</Link></Button>
            )}
            {["active", "check_out_pending"].includes(trip.status) && (
              <Button asChild size="sm" variant="outline"><Link to={`/trips/${trip.id}/check-out`}><LogOut className="h-3.5 w-3.5 mr-1" />Check-out</Link></Button>
            )}
            {!["draft", "pending_payment"].includes(trip.status) &&
              (trip.guest_id === user?.id || car?.host_id === user?.id) && (
                <Button asChild size="sm" variant="outline">
                  <Link to={`/messages?trip=${trip.id}`}>
                    <MessageCircle className="h-3.5 w-3.5 mr-1" />Message {trip.guest_id === user?.id ? "host" : "guest"}
                  </Link>
                </Button>
              )}
            <Button asChild size="sm" variant="ghost"><Link to={`/trips/${trip.id}/report-issue`}><AlertTriangle className="h-3.5 w-3.5 mr-1" />Report issue</Link></Button>
          </div>
        </CardContent>
      </Card>

      {trip.status === "requested" && trip.guest_id === user?.id ? (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4 flex gap-3 items-start">
            <Clock3 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium">Waiting for host approval</p>
              <p className="mt-1 text-muted-foreground">
                No payment has been taken. The host can approve or decline this request within the review window.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {trip.status === "approved" && trip.guest_id === user?.id ? (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="p-4">
            <p className="font-medium">Host approved your request</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Complete payment while the vehicle is held for you.
            </p>
            <Button asChild className="mt-3">
              <Link to={`/checkout/${trip.id}`}>
                <CreditCard className="h-4 w-4" />Complete payment
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {trip.guest_id === user?.id && <GpsAuthorizationCard key={trip.id} tripId={trip.id} />}

      {shouldShowLiveLocation(trip.status) && (
        <LiveLocationCard tripId={trip.id} showRoute />
      )}

      {protection && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4" /> Protection: {protection.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            ${(protection.price_per_day_cents / 100).toFixed(2)}/day
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pricing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          {pricing.base_price != null && (
            <Row
              label={`Base rental${pricing.days ? ` (${pricing.days} day${pricing.days === 1 ? "" : "s"})` : ""}`}
              value={`$${(Number(pricing.base_price) / 100).toFixed(2)}`}
            />
          )}
          {Number(pricing.extras_total || 0) > 0 && (
            <Row label="Extras" value={`$${(Number(pricing.extras_total) / 100).toFixed(2)}`} />
          )}
          {Number(pricing.protection_total || 0) > 0 && (
            <Row label="Protection" value={`$${(Number(pricing.protection_total) / 100).toFixed(2)}`} />
          )}
          {Number(pricing.discounts || 0) > 0 && (
            <Row label="Discount" value={`−$${(Number(pricing.discounts) / 100).toFixed(2)}`} />
          )}
          {pricing.taxes != null && (
            <Row label="Taxes" value={`$${(Number(pricing.taxes) / 100).toFixed(2)}`} />
          )}
          <div className="border-t border-border my-2" />
          <Row
            label="Total"
            value={`$${((trip.total_cents || pricing.total_after_tax || 0) / 100).toFixed(2)} ${trip.currency || "CAD"}`}
            bold
          />
        </CardContent>
      </Card>

      <TripCancellationCard
        tripId={trip.id}
        tripStatus={trip.status}
        currentUserId={user?.id}
        guestId={trip.guest_id}
        hostId={car?.host_id}
      />

      <TripEvidenceCard tripId={trip.id} />

      {trip.guest_id === user?.id && car ? (
        <TripReviewCard
          tripId={trip.id}
          carId={car.id}
          reviewerId={user.id}
          tripStatus={trip.status}
        />
      ) : null}
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "font-semibold" : ""}`}>
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
