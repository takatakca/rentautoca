/**
 * Public marketing and vehicle-detail routes may be indexed.
 * Account, booking, payment, host/admin, privacy-request and draft legal screens
 * are excluded. The noindex directive is SEO hygiene, NOT access control;
 * auth and RLS must continue to protect private data.
 */
const PRIVATE_SECTIONS = [
  "/admin",
  "/checkout",
  "/dashboard",
  "/favorites",
  "/host",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/messages",
  "/more",
  "/profile",
  "/trips",
  "/become-host",
  "/privacy-center",
] as const;

// LegalLayout marks these pages "Draft for review"; do not invite search engines
// to index unapproved legal terms or help/refund commitments.
const DRAFT_LEGAL_SECTIONS = [
  "/privacy",
  "/terms",
  "/insurance",
  "/cancellation-policy",
  "/help",
] as const;

function matchesSection(pathname: string, sections: readonly string[]): boolean {
  return sections.some(
    (section) => pathname === section || pathname.startsWith(`${section}/`),
  );
}

export function shouldNoIndex(pathname: string, matchedKnownRoute: boolean): boolean {
  if (!matchedKnownRoute) return true;

  const normalized = (pathname === "/" ? "/" : pathname.replace(/\/+$/, "")).toLowerCase();

  // Saved concierge threads can contain personal travel and booking details.
  if (normalized.startsWith("/concierge/")) return true;

  return matchesSection(normalized, PRIVATE_SECTIONS) ||
    matchesSection(normalized, DRAFT_LEGAL_SECTIONS);
}
