import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { CONSENT_KEY, readConsent, optionalConsentAllowed, denyOptionalConsent, beginConsentGrant, finishConsentGrant, abandonConsentGrant, subscribeConsent } from "@/lib/optional-consent";

beforeEach(() => { localStorage.clear(); denyOptionalConsent(); localStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); });

describe("optional consent fail-closed state", () => {
  it("does not authorize missing or pending consent", () => {
    expect(optionalConsentAllowed()).toBe(false);
    const ticket = beginConsentGrant()!;
    expect(optionalConsentAllowed()).toBe(false);
    expect(finishConsentGrant(ticket)).toBe(true);
    expect(optionalConsentAllowed()).toBe(true);
  });
  it("withdraws immediately without a server or network", () => {
    localStorage.setItem(CONSENT_KEY, "granted");
    denyOptionalConsent();
    expect(readConsent()).toBe("denied");
    expect(optionalConsentAllowed()).toBe(false);
  });
  it("remains denied if persistence fails", () => {
    localStorage.setItem(CONSENT_KEY, "granted");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("storage unavailable"); });
    denyOptionalConsent();
    expect(optionalConsentAllowed()).toBe(false);
  });
  it("rejects a late grant after withdrawal", () => {
    const ticket = beginConsentGrant()!;
    denyOptionalConsent();
    expect(finishConsentGrant(ticket)).toBe(false);
    expect(optionalConsentAllowed()).toBe(false);
  });
  it("does not let a superseded request overwrite a newer ticket", () => {
    const first = beginConsentGrant()!;
    const second = beginConsentGrant()!;
    abandonConsentGrant(first);
    expect(finishConsentGrant(first)).toBe(false);
    expect(finishConsentGrant(second)).toBe(true);
  });
  it("abandons a failed grant", () => {
    const ticket = beginConsentGrant()!;
    abandonConsentGrant(ticket);
    expect(optionalConsentAllowed()).toBe(false);
    expect(finishConsentGrant(ticket)).toBe(false);
  });
  it("observes another tab's withdrawal and ignores unrelated storage keys", () => {
    const ticket = beginConsentGrant()!;
    const listener = vi.fn();
    const unsubscribe = subscribeConsent(listener);
    localStorage.setItem(CONSENT_KEY, "denied");
    window.dispatchEvent(new StorageEvent("storage", { key: CONSENT_KEY, newValue: "denied" }));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(finishConsentGrant(ticket)).toBe(false);
    window.dispatchEvent(new StorageEvent("storage", { key: "unrelated" }));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    window.dispatchEvent(new StorageEvent("storage", { key: CONSENT_KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
