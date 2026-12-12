// Browser-only optional consent. A pending grant is never authorization.
export const CONSENT_KEY = "rentauto-consent-v1";
export const CONSENT_EVENT = "rentauto-consent-change";
const VISITOR_KEY = "rentauto-privacy-visitor-v1";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let blockedInMemory = false;
let visitorInMemory: string | undefined;

export function readConsent(): string | null {
  if (blockedInMemory) return "denied";
  try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
}
export function optionalConsentAllowed(): boolean {
  return readConsent() === "granted";
}
function notify() { window.dispatchEvent(new Event(CONSENT_EVENT)); }
export function denyOptionalConsent(): void {
  blockedInMemory = true;
  try { localStorage.setItem(CONSENT_KEY, "denied"); blockedInMemory = false; }
  catch { /* denial remains effective in this document */ }
  notify();
}
export function beginConsentGrant(): string | null {
  const ticket = "pending:" + crypto.randomUUID();
  try {
    localStorage.setItem(CONSENT_KEY, ticket);
    blockedInMemory = false;
    notify();
    return ticket;
  } catch { denyOptionalConsent(); return null; }
}
export function finishConsentGrant(ticket: string): boolean {
  if (!ticket.startsWith("pending:") || readConsent() !== ticket) return false;
  try { localStorage.setItem(CONSENT_KEY, "granted"); }
  catch { denyOptionalConsent(); return false; }
  notify();
  return true;
}
export function abandonConsentGrant(ticket: string): void {
  if (readConsent() === ticket) denyOptionalConsent();
}
export function subscribeConsent(listener: () => void): () => void {
  const storage = (event: StorageEvent) => {
    if (event.key === CONSENT_KEY || event.key === null) listener();
  };
  window.addEventListener(CONSENT_EVENT, listener);
  window.addEventListener("storage", storage);
  return () => {
    window.removeEventListener(CONSENT_EVENT, listener);
    window.removeEventListener("storage", storage);
  };
}
export function consentVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && UUID.test(existing)) return existing;
    const next = visitorInMemory ?? crypto.randomUUID();
    visitorInMemory = next;
    localStorage.setItem(VISITOR_KEY, next);
    return next;
  } catch { return visitorInMemory ?? (visitorInMemory = crypto.randomUUID()); }
}
