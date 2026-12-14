// @vitest-environment node
import { readFileSync } from "node:fs";
import { transpile } from "typescript";
import { describe, expect, it, vi } from "vitest";

const source = readFileSync("supabase/functions/rentauto-privacy-center/index.ts", "utf8");
const executable = transpile(source.replace(/^import .*;\r?$/gm, ""), { target: 7 });
function harness(orderedResult: string | null, error: object | null = null, revision = "0", revisionError: object | null = null) {
  const rpc = vi.fn(async (name: string) => name === "optional_consent_revision"
    ? ({ data: revision, error: revisionError })
    : ({ data: orderedResult, error }));
  const getUser = vi.fn(async () => ({ data: { user: { id: "test-account" } }, error: null }));
  let handler: (request: Request) => Promise<Response>;
  const env: Record<string, string> = {
    SUPABASE_ANON_KEY: "test-anon",
    SUPABASE_PUBLISHABLE_KEY: "test-publishable-local",
    SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({ default: "test-publishable", alternate: "test-publishable-alt" }),
    SUPABASE_URL: "https://invalid.test",
    SUPABASE_SERVICE_ROLE_KEY: "test-service",
  };
  const runtime = { env: { get: (key: string) => env[key] }, serve: (fn: typeof handler) => { handler = fn; } };
  const createClient = () => ({ auth: { getUser }, schema: () => ({ rpc }) });
  new Function("Deno", "createClient", executable)(runtime, createClient);
  return { request: (req: Request) => handler(req), rpc };
}
const visitor = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
function post(body: string, headers: Record<string,string> = {}) {
  return new Request("https://invalid.test/privacy", { method: "POST", headers: { apikey: "test-anon", ...headers }, body });
}
describe("privacy Edge HTTP integration (mock database)", () => {
  it("returns 413 for oversized declared length before RPC", async () => {
    const h = harness("accepted");
    const res = await h.request(post("{}", { "content-length": "25001" }));
    expect(res.status).toBe(413);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it("returns 413 for actual oversized UTF-8 without declared length", async () => {
    const h = harness("accepted");
    const res = await h.request(post(JSON.stringify({ padding: "é".repeat(13000) })));
    expect(res.status).toBe(413);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it("returns the current server revision to anonymous visitors", async () => {
    const h = harness("accepted",null,"12");
    const res = await h.request(post(JSON.stringify({action:"optional_consent_revision",visitor_id:visitor})));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ok:true,revision:"12"});
    expect(h.rpc).toHaveBeenCalledWith("optional_consent_revision",expect.objectContaining({p_visitor_id:visitor,p_auth_user_id:null}));
  });
  it("rejects a grant without its expected server revision", async () => {
    const h = harness("accepted");
    const res = await h.request(post(JSON.stringify({action:"record_optional_consent",visitor_id:visitor,decision:"granted"})));
    expect(res.status).toBe(400);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it("records a grant against the exact server revision", async () => {
    const h = harness("accepted",null,"15");
    const res = await h.request(post(JSON.stringify({action:"record_optional_consent",visitor_id:visitor,decision:"granted",expected_revision:"12"})));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ok:true,revision:"15"});
    expect(h.rpc).toHaveBeenNthCalledWith(1,"record_optional_consent_ordered",expect.objectContaining({p_visitor_id:visitor,p_decision:"granted",p_expected_revision:"12"}));
    expect(h.rpc).toHaveBeenNthCalledWith(2,"optional_consent_revision",expect.objectContaining({p_visitor_id:visitor}));
  });
  it("returns 409 when a grant revision is stale", async () => {
    const h = harness("stale");
    const res = await h.request(post(JSON.stringify({action:"record_optional_consent",visitor_id:visitor,decision:"granted",expected_revision:"12"})));
    expect(res.status).toBe(409);
  });
  it.each(["denied","withdrawn"] as const)("maps refusal budget to 429 for %s", async decision => {
    const h = harness("limited");
    const res = await h.request(post(JSON.stringify({action:"record_optional_consent",visitor_id:visitor,decision})));
    expect(res.status).toBe(429);
    expect(h.rpc).toHaveBeenCalledWith("record_optional_consent_ordered",expect.objectContaining({p_visitor_id:visitor,p_decision:decision,p_expected_revision:null}));
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
  it("distinguishes database failure from quota refusal", async () => {
    const h = harness(null,{code:"test"});
    const res = await h.request(post(JSON.stringify({action:"record_optional_consent",visitor_id:visitor,decision:"denied"})));
    expect(res.status).toBe(503);
  });
  it("accepts an explicit refusal without a prior revision", async () => {
    const h = harness("accepted",null,"21");
    const res = await h.request(post(JSON.stringify({action:"record_optional_consent",visitor_id:visitor,decision:"denied"})));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ok:true,revision:"21"});
  });
  it("accepts the named publishable key and its SDK bearer mirror for anonymous visitors", async () => {
    const h = harness("accepted", null, "12");
    const res = await h.request(post(
      JSON.stringify({ action: "optional_consent_revision", visitor_id: visitor }),
      { apikey: "test-publishable", authorization: "Bearer test-publishable" },
    ));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, revision: "12" });
    expect(h.rpc).toHaveBeenCalledWith("optional_consent_revision", expect.objectContaining({
      p_visitor_id: visitor,
      p_auth_user_id: null,
    }));
  });
  it("accepts the local single-key publishable fallback", async () => {
    const h = harness("accepted", null, "13");
    const res = await h.request(post(
      JSON.stringify({ action: "optional_consent_revision", visitor_id: visitor }),
      { apikey: "test-publishable-local", authorization: "Bearer test-publishable-local" },
    ));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, revision: "13" });
  });
  it("rejects an unconfigured public API key before database access", async () => {
    const h = harness("accepted");
    const res = await h.request(post(
      JSON.stringify({ action: "optional_consent_revision", visitor_id: visitor }),
      { apikey: "test-unconfigured-key" },
    ));
    expect(res.status).toBe(401);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it("validates a real user JWT when the publishable API key is present", async () => {
    const h = harness("accepted", null, "14");
    const res = await h.request(post(
      JSON.stringify({ action: "record_optional_consent", visitor_id: visitor, decision: "denied" }),
      { apikey: "test-publishable", authorization: "Bearer test-user-session-jwt" },
    ));
    expect(res.status).toBe(201);
    expect(h.rpc).toHaveBeenCalledWith("record_optional_consent_ordered", expect.objectContaining({
      p_visitor_id: visitor,
      p_auth_user_id: "test-account",
      p_decision: "denied",
    }));
  });

});
