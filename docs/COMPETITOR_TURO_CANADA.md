# Turo Canada — competitor snapshot (2026-12-08)

This is a public-product comparison, not an insurance/legal equivalence assessment. Turo policies can change; verify current terms before adopting any pricing, protection or cancellation design.

## Turo's current Canadian offer

- **Guest protection:** Turo offers Premier, Standard and Minimum protection choices at booking. Its Canada insurance page describes $2,000,000 CAD third-party liability coverage and 24/7 roadside assistance. Coverage, exclusions and availability depend on the selected plan and trip. If a guest has personal auto insurance, Turo says it is primary for specified liability/property claims, with the selected protection plan applying to remaining costs. [Turo Canada insurance & protection](https://turo.com/ca/en/car-rental/canada/insurance) and [guest protection plans](https://turo.com/ca/en/car-rental/canada/guest-protection).
- **Host protection and evidence:** Turo describes three Canadian host earnings/protection profiles. Hosts must document vehicle condition at check-in and checkout, verify the guest's licence where requested, and report damage within 24 hours. Turo's host guidance specifies at least 15 exterior and 8 interior photos as a pre-trip evidence checklist. [Turo Canada host vehicle protection](https://turo.com/ca/en/car-rental/canada/how-turo-works/vehicle-protection) and [host first-trip guide](https://turo.com/ca/en/car-rental/canada/hosting-your-first-trip).
- **Cancellation:** The Canada policy was revised November 21, 2026. Guest free cancellation is generally available up to 24 hours before the scheduled start, subject to the stated conditions. Host cancellation fees are listed as CA$25 when more than 24 hours before start and CA$50 within 24 hours; host no-show fees are listed at CA$150. Exceptions and trip-specific rules apply. [Turo cancellation policy](https://turo.com/ca/en/policies/cancellation).
- **Roadside support:** Turo describes 24/7 assistance for Canadian trips and notes that some service or towing fees can be charged depending on circumstances. [Turo Canada roadside assistance for guests](https://help.turo.com/en_us/roadside-assistance-canada-guests-B1y0uqv0a).

## RENTAUTO position and gaps

Existing RENTAUTO code includes vehicle onboarding, driver/host verification, booking holds and overlap guards, Stripe Connect flows, trip transitions, check-in/check-out evidence, GPS session authorization, incident reporting, reviews, settlement/refund ledgers and trilingual legal pages. Those code paths are not proof of a live marketplace.

A read-only production aggregate on 2026-12-08 returned zero Rentauto accounts, host roles, cars, active cars, approved drivers/hosts, payout-ready Connect accounts, tracking devices, Stripe webhook events, paid/completed trips, reviews, incidents, disputes and projected orders. Therefore RENTAUTO has not yet demonstrated the real host/guest rental loop.

Specific competitive gaps / acceptance work:
1. **Photo evidence depth:** the current LC1 runbook asks for four pickup and four return photos. Turo's public host guidance calls for a larger, structured evidence set (15 exterior + 8 interior). Decide with operations/insurer whether RENTAUTO should raise its required photo count and add viewpoint completeness checks before launch.
2. **Insurance and roadside:** RENTAUTO must publish only coverage, liability, deductibles, exclusions and roadside terms confirmed by its own insurer and counsel. Do not imply Turo-equivalent protection.
3. **Cancellation parity:** compare RENTAUTO's saved cancellation rules and host/guest no-show handling against current Canadian law, insurer terms and marketplace policy. Do not copy Turo fees without legal and operational approval.
4. **Consent-first tracking:** preserve RENTAUTO's explicit per-trip GPS authorization, expiry, withdrawal and access boundaries. Do not introduce hidden tracking or Bluetooth tags.
5. **Operational proof:** complete LC1 with a real consenting host, vehicle and guest, verified SMS/identity, Stripe test-mode failure/replay/refund scenarios, authorized live payment/refund procedure, active GPS and completed return/review/settlement.

## Launch decision

Turo provides a mature Canadian benchmark for protection choices, evidence collection, cancellations and roadside support. RENTAUTO's potential differentiator is a trilingual, consent-first experience and a transparent data boundary, but the empty live marketplace means the product is **not launch-certified**. Do not mark 100% or send a completion notice until LC1 and production gates are actually satisfied.
