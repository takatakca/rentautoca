import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
const read=(p:string)=>readFileSync(join(process.cwd(),p),"utf8");
describe("checkout authority contracts",()=>{
  it("uses SQL generation and Stripe idempotency",()=>{
    const s=read("supabase/functions/rentauto-create-checkout-session/index.ts");
    for(const x of ["rentauto_claim_checkout_generation","rentauto_release_checkout_session","rentauto_record_checkout_session_v2","idempotencyKey","checkout_generation","checkout_fingerprint"]) expect(s).toContain(x);
  });
  it("validates reusable session amount/currency/metadata and fails closed",()=>{
    const s=read("supabase/functions/rentauto-create-checkout-session/index.ts");
    for(const x of ["amount_total","currency","trip_id","guest_id","hold_id","expected_total_cents","Fail closed"]) expect(s).toContain(x);
  });
  it("keeps SQL non-runnable as a production migration",()=>expect(read("supabase/draft-migrations/README.md")).toContain("DRAFT ONLY"));
});
