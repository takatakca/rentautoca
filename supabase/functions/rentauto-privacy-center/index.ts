import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
const headers = { "Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods":"POST, OPTIONS" };
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), { status, headers:{...headers,"Content-Type":"application/json","Cache-Control":"no-store"} });
const MAX_BODY = 25_000;
async function boundedBody(req: Request): Promise<string | null> {
 const declared = req.headers.get("content-length");
 if (declared !== null && Number(declared) > MAX_BODY) return null;
 if (!req.body) return "";
 const reader = req.body.getReader();
 const decoder = new TextDecoder("utf-8", { fatal: true });
 let total = 0, text = "";
 try {
   while (true) {
     const { done, value } = await reader.read();
     if (done) return text + decoder.decode();
     total += value.byteLength;
     if (total > MAX_BODY) { void reader.cancel().catch(() => undefined); return null; }
     text += decoder.decode(value, { stream: true });
   }
 } finally { reader.releaseLock(); }
}
const TYPES = new Set(["access","rectification","deletion","portability"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
Deno.serve(async (req: Request) => {
 if(req.method==="OPTIONS") return new Response(null,{headers});
 if(req.method!=="POST") return json({error:"Method not allowed"},405);
 const allowedApiKeys = new Set<string>();
 const legacyAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
 const localPublishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
 if(legacyAnonKey) allowedApiKeys.add(legacyAnonKey);
 if(localPublishableKey) allowedApiKeys.add(localPublishableKey);
 const namedPublishableKeys = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
 if(namedPublishableKeys) {
   try {
     const parsed: unknown = JSON.parse(namedPublishableKeys);
     if(parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
       for(const value of Object.values(parsed as Record<string,unknown>)) {
         if(typeof value === "string" && value.length > 0) allowedApiKeys.add(value);
       }
     }
   } catch {
     // Keep any valid legacy or single-key fallback; never log key material.
   }
 }
 const apiKey=req.headers.get("apikey");
 if(!apiKey||!allowedApiKeys.has(apiKey)) return json({error:"Unauthorized"},401);
 const auth=req.headers.get("Authorization");
 const token=auth?.startsWith("Bearer ")?auth.slice(7):"";
 const url=Deno.env.get("SUPABASE_URL"), key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key) return json({error:"Service unavailable"},503);
 const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 let user:{id:string}|null=null;
 // supabase-js may mirror a public API key into Authorization for anonymous calls.
 // Only a non-public bearer token is treated as a user session JWT.
 if(token&&!allowedApiKeys.has(token)) {
   const {data:{user:authenticatedUser},error:authError}=await admin.auth.getUser(token);
   if(authError||!authenticatedUser) return json({error:"Authentication required"},401);
   user={id:authenticatedUser.id};
 }
 let body:Record<string,unknown>;
 try {
   const raw=await boundedBody(req);
   if(raw===null) return json({error:"Request too large"},413);
   const parsed:unknown=JSON.parse(raw);
   if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)) return json({error:"Invalid JSON"},400);
   body=parsed as Record<string,unknown>;
 } catch { return json({error:"Invalid JSON"},400); }
 const action=body.action;
 if(action==="optional_consent_revision") {
   const visitorId=String(body.visitor_id??"");
   if(!UUID.test(visitorId)) return json({error:"Invalid visitor identifier"},400);
   const {data:revision,error}=await admin.schema("rentauto").rpc("optional_consent_revision",{p_visitor_id:visitorId,p_auth_user_id:user?.id??null});
   if(error||typeof revision!=="string"||!/^\d{1,19}$/.test(revision)) return json({error:"Revision unavailable"},503);
   return json({ok:true,revision});
 }
 if(action==="record_optional_consent") {
   const visitorId=String(body.visitor_id??"");
   const decision=String(body.decision??"");
   if(!UUID.test(visitorId)||!["granted","denied","withdrawn"].includes(decision)||(decision==="granted"&&(typeof body.expected_revision!=="string"||!/^\d{1,19}$/.test(body.expected_revision)))) return json({error:"Invalid consent record"},400);
   const purposes=["optional_analytics","optional_marketing","optional_personalization"];
   const {data:accepted,error}=await admin.schema("rentauto").rpc("record_optional_consent_ordered",{p_visitor_id:visitorId,p_auth_user_id:user?.id??null,p_decision:decision,p_source:"global-preferences",p_expected_revision:decision==="granted"?body.expected_revision:null});
   if(error) { console.error("[rentauto-privacy-center] consent write failed",error.code); return json({error:"Could not record consent"},503); }
   if(accepted==="limited") return json({error:"Consent write limit reached; retry later"},429);
   if(accepted==="stale") return json({error:"Consent changed; review and try again"},409);
   if(accepted!=="accepted") return json({error:"Unexpected consent result"},503);
   const {data:revision} = await admin.schema("rentauto").rpc("optional_consent_revision",{p_visitor_id:visitorId,p_auth_user_id:user?.id??null});
   return json({ok:true,decision,purposes,visitor_id:visitorId,captured_at:new Date().toISOString(),revision:typeof revision==="string"?revision:null},201);
 }
 if(!user) return json({error:"Authentication required"},401);
 if(action==="admin_list_requests" || action==="admin_update_request") {
   const {data:role,error:roleError}=await admin.schema("rentauto").from("account_roles").select("role").eq("auth_user_id",user.id).eq("role","admin").maybeSingle();
   if(roleError||!role) return json({error:"Administrator access required"},403);
   if(action==="admin_list_requests") {
     const {data,error}=await admin.schema("rentauto").from("privacy_requests").select("id,auth_user_id,request_type,status,receipt_code,message,handler_note,created_at,updated_at,handled_at").order("created_at",{ascending:false}).limit(200);
     if(error) return json({error:"Could not load privacy requests"},503);
     return json({ok:true,requests:data??[]});
   }
   const requestId=String(body.request_id??"");
   const status=String(body.status??"");
   const note=typeof body.handler_note==="string"?body.handler_note.trim():"";
   if(!/^[0-9a-f-]{36}$/i.test(requestId)||!["received","in_review","fulfilled","partially_fulfilled","declined"].includes(status)||note.length>4000) return json({error:"Invalid update"},400);
   if(["fulfilled","partially_fulfilled","declined"].includes(status)&&!note) return json({error:"A handler note is required for a final status"},400);
   const {error}=await admin.schema("rentauto").rpc("admin_update_privacy_request",{p_request_id:requestId,p_status:status,p_handler_note:note,p_actor_user_id:user.id});
   if(error) { console.error("[rentauto-privacy-center] admin update failed",error.code); return json({error:"Could not update request"},503); }
   return json({ok:true});
 }
 if(action==="list_requests") {
   const {data,error}=await admin.schema("rentauto").from("privacy_requests").select("id,request_type,status,receipt_code,created_at,updated_at").eq("auth_user_id",user.id).order("created_at",{ascending:false}).limit(50);
   if(error) return json({error:"Could not load request history"},503);
   return json({ok:true,requests:data??[]});
 }
 if(action==="withdraw_optional_consent") {
   const visitorId=String(body.visitor_id??"");
   if(!UUID.test(visitorId)) return json({error:"Invalid visitor identifier"},400);
   const purposes=["optional_analytics","optional_marketing","optional_personalization"];
   const {data:accepted,error}=await admin.schema("rentauto").rpc("record_optional_consent_ordered",{p_visitor_id:visitorId,p_auth_user_id:user.id,p_decision:"withdrawn",p_source:"privacy-center",p_expected_revision:null});
   if(error) { console.error("[rentauto-privacy-center] withdrawal write failed",error.code); return json({error:"Could not record withdrawal"},503); }
   if(accepted==="limited") return json({error:"Consent write limit reached; retry later"},429);
   if(accepted==="stale") return json({error:"Consent changed; review and try again"},409);
   if(accepted!=="accepted") return json({error:"Unexpected consent result"},503);
   const {data:revision} = await admin.schema("rentauto").rpc("optional_consent_revision",{p_visitor_id:visitorId,p_auth_user_id:user.id});
   return json({ok:true,decision:"withdrawn",purposes,visitor_id:visitorId,captured_at:new Date().toISOString(),revision:typeof revision==="string"?revision:null});
 }
 if(action==="submit_request") {
   const requestType=String(body.request_type??"");
   const message=typeof body.message==="string"?body.message.trim():"";
   if(!TYPES.has(requestType)||message.length>4000) return json({error:"Invalid request"},400);
   const receipt="RA-"+crypto.randomUUID().replaceAll("-","").slice(0,16).toUpperCase();
   const {data,error}=await admin.schema("rentauto").from("privacy_requests").insert({auth_user_id:user.id,request_type:requestType,message,receipt_code:receipt}).select("id,receipt_code,request_type,status,created_at").single();
   if(error||!data) { console.error("[rentauto-privacy-center] request write failed",error?.code??"unknown"); return json({error:"Could not submit request"},503); }
   return json({ok:true,request:data,acknowledgement:"Your request has been received. The privacy officer will review it."},201);
 }
 return json({error:"Unsupported action"},400);
});
