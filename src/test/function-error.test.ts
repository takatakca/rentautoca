import { describe, expect, it } from "vitest";
import { decodeFunctionError } from "@/lib/function-error";

describe("FunctionsHttpError decoder", () => {
  it("preserves structured body status/code/message", async () => {
    const decoded = await decodeFunctionError({
      name: "FunctionsHttpError",
      message: "generic SDK message",
      context: new Response(JSON.stringify({ code: "PAYMENT_NOT_CONFIGURED", error: "Payment provider is not configured" }), { status: 503 }),
    });
    expect(decoded.status).toBe(503);
    expect(decoded.code).toBe("PAYMENT_NOT_CONFIGURED");
    expect(decoded.message).toBe("Payment provider is not configured");
  });

  it.each([400,401,403,409,503])("decodes HTTP %s", async (status) => {
    const decoded = await decodeFunctionError({
      name: "FunctionsHttpError",
      message: "generic",
      context: new Response(JSON.stringify({ code: `E_${status}`, message: `status-${status}` }), { status }),
    });
    expect(decoded.status).toBe(status);
    expect(decoded.code).toBe(`E_${status}`);
    expect(decoded.message).toBe(`status-${status}`);
  });

  it("falls back when the response body is not JSON", async () => {
    const decoded = await decodeFunctionError({
      name: "FunctionsHttpError",
      message: "Edge fallback",
      context: new Response("not-json", { status: 500 }),
    });
    expect(decoded.status).toBe(500);
    expect(decoded.message).toBe("Edge fallback");
  });
});
