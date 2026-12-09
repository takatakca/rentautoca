import { Search, FileCheck, KeyRound, Car, Star, Shield } from "lucide-react";
import {
  MarketingPage, MarketingSection, FeatureGrid, FAQSection, FinalCTA,
} from "@/components/marketing/MarketingPage";

const steps = [
  { icon: <Search className="h-5 w-5" />, title: "1. Search & filter", body: "Pick your city, dates, and the vehicle that fits your trip — sedan, SUV, EV, or luxury." },
  { icon: <FileCheck className="h-5 w-5" />, title: "2. Book in minutes", body: "Add your licence once, choose a protection plan, and request the trip. Most hosts respond within an hour." },
  { icon: <KeyRound className="h-5 w-5" />, title: "3. Pick up the car", body: "Meet the host at the agreed location, snap walk-around photos in-app, and drive away." },
  { icon: <Car className="h-5 w-5" />, title: "4. Enjoy your trip", body: "When enabled for your trip, GPS tracking is limited to the active rental window. Report incidents from your trip screen." },
  { icon: <KeyRound className="h-5 w-5" />, title: "5. Return the car", body: "Refuel to the level shown at pickup, take exit photos, and hand back the keys." },
  { icon: <Star className="h-5 w-5" />, title: "6. Rate your host", body: "Help the community by leaving a review — it improves trust for everyone." },
];

const faqs = [
  { q: "How long does approval take?", a: "Most trip requests are accepted within an hour during business hours. Instant Book listings confirm immediately." },
  { q: "When does payment happen?", a: "Your card is authorized at booking and charged once the host confirms. Refunds follow our cancellation policy." },
  { q: "What's a Protection Plan?", a: "It's the trip protection selection shown at checkout. The applicable terms are presented before payment; pre-launch plan names and examples are not insurance promises." },
  { q: "What if the car is dirty or low on fuel?", a: "Capture it in your pickup photos and contact support. We use the photo evidence to resolve fuel and cleaning disputes fairly." },
];

export default function HowItWorks() {
  return (
    <MarketingPage
      eyebrow="How it works"
      title="Rent a car in three taps. Drive in minutes."
      subtitle="Rentauto connects you with verified local hosts so you can skip rental counters, fees, and shuttles."
      primaryCta={{ label: "Browse cars", to: "/explore" }}
      secondaryCta={{ label: "Become a host", to: "/become-host" }}
    >
      <MarketingSection title="From search to return">
        <FeatureGrid items={steps} />
      </MarketingSection>

      <MarketingSection
        title="Review your trip protection"
        description="Review the actual protection terms before payment. Coverage and assistance are not guaranteed by a plan name."
      >
        <div className="grid md:grid-cols-3 gap-4">
          {["Coverage", "Costs", "Assistance"].map((tier) => (
            <div key={tier} className="rounded-2xl border border-border/60 bg-card p-6">
              <Shield className="h-5 w-5 text-primary mb-3" />
              <h3 className="font-semibold">{tier}</h3>
              <p className="text-sm text-muted-foreground mt-1.5">
                {tier === "Coverage" && "Check the applicable insurance terms, eligibility and exclusions."}
                {tier === "Costs" && "Review the price and any deductible disclosed for the trip."}
                {tier === "Assistance" && "Follow the incident and assistance instructions provided with your booking."}
              </p>
            </div>
          ))}
        </div>
      </MarketingSection>

      <FAQSection items={faqs} />
      <FinalCTA />
    </MarketingPage>
  );
}
