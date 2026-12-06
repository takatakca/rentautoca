import { Car, Users, Clock, Sparkles, LifeBuoy, Phone } from "lucide-react";

export function IncludedInPriceCard() {
  return (
    <div className="px-4 py-6">
      <h2 className="text-xl font-bold mb-4">Before you book</h2>

      <h3 className="font-semibold mb-3">Convenience</h3>
      <div className="space-y-4 mb-6">
        <div className="flex items-start gap-3">
          <Car className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Skip the rental counter</p>
            <p className="text-muted-foreground text-sm">Use the app for pickup and return instructions</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Users className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
          <p className="font-medium">Check additional-driver eligibility and any applicable fees</p>
        </div>
        <div className="flex items-start gap-3">
          <Clock className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Check your agreed return time</p>
            <p className="text-sm text-success">
              Request any extension before the agreed return time.
            </p>
          </div>
        </div>
      </div>

      <h3 className="font-semibold mb-3">Peace of mind</h3>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
          <p className="font-medium">
            No need to wash the car before returning it, but please keep the vehicle tidy.
          </p>
        </div>
        <div className="flex items-start gap-3">
          <LifeBuoy className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
          <p className="font-medium">Check roadside assistance in the applicable trip terms</p>
        </div>
        <div className="flex items-start gap-3">
          <Phone className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
          <p className="font-medium">Report issues from your trip screen</p>
        </div>
      </div>
    </div>
  );
}
