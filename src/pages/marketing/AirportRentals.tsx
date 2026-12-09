import { Plane, Clock, MapPin, Luggage } from "lucide-react";
import {
  MarketingPage, MarketingSection, FeatureGrid, FAQSection, FinalCTA,
} from "@/components/marketing/MarketingPage";

const items = [
  { icon: <Plane className="h-5 w-5" />, title: "YUL & YQB pickup", body: "Search for airport pickup at YUL or YQB. Confirm the host's permitted meeting location before booking." },
  { icon: <Clock className="h-5 w-5" />, title: "Late flight friendly", body: "Confirm after-hours availability and any late-arrival arrangements with the host." },
  { icon: <Luggage className="h-5 w-5" />, title: "No counter lines", body: "Follow the agreed pickup instructions and complete the required identity and vehicle checks." },
  { icon: <MapPin className="h-5 w-5" />, title: "Drop where you land", body: "Confirm the agreed return location and any applicable fees before payment." },
];

const faqs = [
  { q: "Is there an airport fee?", a: "Some hosts add a small airport delivery fee that's clearly displayed on the listing before you book." },
  { q: "What if my flight is delayed?", a: "Contact your host through the app and confirm revised pickup arrangements; review the applicable trip terms." },
  { q: "Can I return after midnight?", a: "Yes, if the host has enabled late returns. Check the listing's pickup and return windows." },
];

export default function AirportRentals() {
  return (
    <MarketingPage
      eyebrow="Airport rentals"
      title="Land in Quebec, drive away in minutes."
      subtitle="Skip the rental car shuttle. Book directly from local hosts at Montréal–Trudeau (YUL), Québec City (YQB) and more."
      primaryCta={{ label: "Browse airport cars", to: "/explore?category=Airports" }}
      secondaryCta={{ label: "How it works", to: "/how-it-works" }}
    >
      <MarketingSection title="Why book airport rentals on Rentauto">
        <FeatureGrid items={items} />
      </MarketingSection>
      <FAQSection items={faqs} />
      <FinalCTA
        title="Find a car at your airport"
        body="Search by airport code or city to see hosts offering pickup at YUL, YQB and beyond."
        primary={{ label: "Search airport cars", to: "/explore?category=Airports" }}
        secondary={{ label: "Monthly rentals", to: "/monthly-car-rentals" }}
      />
    </MarketingPage>
  );
}
