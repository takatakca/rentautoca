import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PrivacyCenter from "@/pages/legal/PrivacyCenter";
import AdminPrivacyRequests from "@/pages/AdminPrivacyRequests";

const { invoke, useAuth } = vi.hoisted(() => ({
  invoke: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke } },
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth }));

type HistoryItem = {
  id: string;
  request_type: string;
  status: string;
  receipt_code: string;
  created_at: string;
};

const historyItem: HistoryItem = {
  id: "request-1",
  request_type: "access",
  status: "in_review",
  receipt_code: "RA-0123456789ABCDEF",
  created_at: "2026-12-14T12:00:00.000Z",
};

const listReply = (requests: HistoryItem[] = []) => ({
  data: { ok: true, requests },
  error: null,
});

let root: Root;
let host: HTMLDivElement;

function button(label: string) {
  return Array.from(host.querySelectorAll("button")).find(item => item.textContent === label);
}

async function mount(node: ReactNode = <PrivacyCenter />) {
  await act(async () => {
    root.render(node);
  });
  await act(async () => {
    await Promise.resolve();
  });
}

beforeEach(() => {
  document.documentElement.lang = "fr";
  localStorage.clear();
  localStorage.setItem("rentauto-privacy-visitor-v1", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
  invoke.mockReset();
  useAuth.mockReturnValue({ user: { id: "test-user" }, isLoading: false });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  host.remove();
  localStorage.clear();
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: false });
});

describe("PrivacyCenter", () => {
  it.each([
    ["fr", "Accès", "En cours d’examen"],
    ["en", "Access", "Under review"],
    ["es", "Acceso", "En revisión"],
  ])("localizes request type and status in %s", async (language, requestType, status) => {
    document.documentElement.lang = language;
    invoke.mockResolvedValue(listReply([historyItem]));

    await mount();

    expect(host.textContent).toContain(requestType);
    expect(host.textContent).toContain(status);
    expect(host.textContent).not.toContain("in_review");
  });

  it("keeps a late history response and draft out of a different account's view", async () => {
    let resolveFirst!: (reply: ReturnType<typeof listReply>) => void;
    const firstHistory = new Promise<ReturnType<typeof listReply>>(resolve => {
      resolveFirst = resolve;
    });
    const secondItem = { ...historyItem, id: "request-2", receipt_code: "RA-SECOND-ACCOUNT" };
    invoke.mockReturnValueOnce(firstHistory).mockResolvedValueOnce(listReply([secondItem]));

    await mount();
    const draft = host.querySelector("textarea")!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(
        draft, "Synthetic unfinished draft",
      );
      draft.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(draft.value).toBe("Synthetic unfinished draft");

    useAuth.mockReturnValue({ user: { id: "second-test-user" }, isLoading: false });
    await mount();
    expect(host.querySelector("textarea")?.value).toBe("");
    expect(host.textContent).toContain(secondItem.receipt_code);

    await act(async () => {
      resolveFirst(listReply([historyItem]));
      await firstHistory;
    });
    expect(host.textContent).toContain(secondItem.receipt_code);
    expect(host.textContent).not.toContain(historyItem.receipt_code);
  });

  it("shows a history error instead of falsely reporting an empty history", async () => {
    document.documentElement.lang = "en";
    invoke.mockResolvedValue({ data: null, error: new Error("offline") });

    await mount();

    expect(host.textContent).toContain("Request history is temporarily unavailable.");
    expect(host.textContent).not.toContain("No requests yet");
    expect(button("Retry")).toBeTruthy();
  });

  it("disables the withdrawal action while its server request is pending", async () => {
    let resolveWithdrawal!: (value: { data: { ok: boolean }; error: null }) => void;
    const pending = new Promise<{ data: { ok: boolean }; error: null }>(resolve => {
      resolveWithdrawal = resolve;
    });
    invoke.mockImplementation((_name: string, options: { body: { action: string } }) => {
      if (options.body.action === "list_requests") return Promise.resolve(listReply());
      return pending;
    });

    await mount();

    const withdrawButton = button("Retirer le consentement aux outils facultatifs");
    expect(withdrawButton).toBeTruthy();
    await act(async () => {
      withdrawButton?.click();
    });
    expect(withdrawButton?.disabled).toBe(true);

    await act(async () => {
      resolveWithdrawal({ data: { ok: true }, error: null });
      await pending;
    });
    expect(withdrawButton?.disabled).toBe(false);
  });
  it("updates the admin queue language without remounting", async () => {
    document.documentElement.lang = "fr";
    invoke.mockResolvedValue({ data: { ok: true, requests: [] }, error: null });

    await mount(<AdminPrivacyRequests />);
    expect(host.textContent).toContain("Demandes de confidentialité");

    await act(async () => {
      document.documentElement.lang = "en";
      window.dispatchEvent(new Event("rentauto-language-change"));
      await Promise.resolve();
    });

    expect(host.textContent).toContain("Privacy requests");
    expect(host.textContent).not.toContain("Demandes de confidentialité");
  });

});
