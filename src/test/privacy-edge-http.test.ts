// @vitest-environment node
import { readFileSync } from "node:fs";
import { transpile } from "typescript";
import { describe, expect, it, vi } from "vitest";

// Execute the actual Edge entrypoint with only its runtime imports replaced.
// No network, production credentials or production database are used.
const source = readFileSync("supabase/functions/rentauto-privacy-center/index.ts", "utf8");
const executable = transpile(source.replace(/^import .*;\r?$/gm, ""), { target: 7 });
function harness(accepted: boolean | null, error: object | null = null) {
  const rpc = vi.fn(async () => ({ data: accepted, error }));
  const getUser = vi.fn(async () => ({ data: { user: { id: "test-account" } }, error: null }));
  let handler: (request: Request) => Promise<Response>;
  const env: Record<string, string> = { SUPABASE_ANON_KEY: "test-anon", SUPABASE_URL: "https://invalid.test", SUPABASE_SERVICE_ROLE_KEY: "test-service" };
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
    const h = harness(true);
    const res = await h.request(post("{}", { "content-length": "25001" }));
    expect(res.status).toBe(413);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it("returns 413 for actual oversized UTF-8 without declared length", async () => {
    const h = harness(true);
    const res = await h.request(post(JSON.stringify({ padding: "é".repeat(13000) })));
    expect(res.status).toBe(413);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it.each(["record_optional_consent", "withdraw_optional_consent"])("maps quota refusal to 429 for %s", async (action) => {
    const h = harness(false);
    const res = await h.request(post(JSON.stringify({ action, visitor_id: visitor, decision: "granted" }), { authorization: "Bearer test-user" }));
    expect(res.status).toBe(429);
    expect(h.rpc).toHaveBeenCalledTimes(1);
    expect(h.rpc).toHaveBeenCalledWith("record_optional_consent_bounded", expect.objectContaining({ p_visitor_id: visitor, p_decision: action === "withdraw_optional_consent" ? "withdrawn" : "granted" }));
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
  it("distinguishes database failure from quota refusal", async () => {
    const h = harness(null, { code: "test" });
    expect((await h.request(post(JSON.stringify({ action: "record_optional_consent", visitor_id: visitor, decision: "denied" })))).status).toBe(503);
  });
  it("accepts valid consent when the RPC succeeds", async () => {
    const h = harness(true);
    const res = await h.request(post(JSON.stringify({ action: "record_optional_consent", visitor_id: visitor, decision: "denied" })));
    expect(res.status).toBe(201);
    expect((await res.json()).ok).toBe(true);
  });
});
