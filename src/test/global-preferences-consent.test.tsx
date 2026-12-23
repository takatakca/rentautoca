import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GlobalPreferences } from "@/components/GlobalPreferences";
import { denyOptionalConsent, optionalConsentAllowed, readConsent } from "@/lib/optional-consent";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke } } }));

type Reply = { data: { ok: boolean; revision: string }; error: null };
const success = (revision: string): Reply => ({ data: { ok: true, revision }, error: null });
function deferred() {
  let resolve!: (reply: Reply) => void;
  const promise = new Promise<Reply>(r => { resolve = r; });
  return { promise, resolve };
}
let root: Root;
let host: HTMLDivElement;
const button = (label: string) => Array.from(host.querySelectorAll("button")).find(b => b.textContent === label)!;
const click = async (label: string) => { await act(async () => { button(label).click(); }); };
async function mount() {
  await act(async () => { root.render(<MemoryRouter><GlobalPreferences /></MemoryRouter>); });
}
beforeEach(() => {
  localStorage.clear();
  denyOptionalConsent();
  localStorage.clear();
  localStorage.setItem("rentauto-language", "en");
  invoke.mockReset();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});
afterEach(async () => {
  await act(async () => { root.unmount(); });
  host.remove();
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: false });
});
describe("GlobalPreferences consent ordering", () => {
  it("never grants while the initial revision is pending, even after withdrawal and late retrieval", async () => {
    const initial = deferred();
    invoke.mockImplementation((_name, { body }) => body.action === "optional_consent_revision" ? initial.promise : Promise.resolve(success("12")));
    await mount();
    expect(button("Accept").disabled).toBe(true);
    await click("Accept");
    await click("Reject / withdraw");
    await act(async () => { initial.resolve(success("10")); });
    expect(optionalConsentAllowed()).toBe(false);
    expect(invoke.mock.calls.filter(([, args]) => args.body.decision === "granted")).toHaveLength(0);
  });
  it("sends the pre-click revision without awaiting another lookup and ignores a late grant after withdrawal", async () => {
    const laterRevision = deferred();
    const grant = deferred();
    let reads = 0;
    invoke.mockImplementation((_name, { body }) => {
      if (body.action === "optional_consent_revision") return ++reads === 1 ? Promise.resolve(success("10")) : laterRevision.promise;
      return body.decision === "granted" ? grant.promise : Promise.resolve(success("12"));
    });
    await mount();
    expect(button("Accept").disabled).toBe(false);
    await click("Accept");
    expect(invoke.mock.calls.filter(([, args]) => args.body.decision === "granted")).toHaveLength(1);
    expect(invoke).toHaveBeenCalledWith("rentauto-privacy-center", { body: expect.objectContaining({ decision: "granted", expected_revision: "10" }) });
    expect(readConsent()).toMatch(/^pending:/);
    await click("Reject / withdraw");
    await act(async () => { laterRevision.resolve(success("12")); grant.resolve(success("11")); });
    expect(readConsent()).toBe("denied");
    expect(optionalConsentAllowed()).toBe(false);
  });
});
