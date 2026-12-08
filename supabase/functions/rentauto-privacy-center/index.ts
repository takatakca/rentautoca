import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
const headers = { "Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods":"POST, OPTIONS" };
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), { status, headers:{...headers,"Content-Type":"application/json","Cache-Control":"no-store"} });
const TYPES = new Set(["access","rectification","deletion","portability"]);
Deno.serve(async (req: Request) => {
 if(req.method==="OPTIONS") return new Response(null,{headers});
 if(req.method!=="POST") return json({error:"Method not allowed"},405);
 const auth=req.headers.get("Authorization");
 if(!auth?.startsWith("Bearer ")) return json({error:"Authentication required"},401);
 const url=Deno.env.get("SUPABASE_URL"), key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key) return json({error:"Service unavailable"},503);
 const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error:authError}=await admin.auth.getUser(auth.slice(7));
 if(authError||!user) return json({error:"Authentication required"},401);
 let body:Record<string,unknown>;
 try { body=await req.json(); } catch { return json({error:"Invalid JSON"},400); }
 const action=body.action;
 if(action==="list_requests") {
   const {data,error}=await admin.schema("rentauto").from("privacy_requests").select("id,request_type,status,receipt_code,created_at,updated_at").eq("auth_user_id",user.id).order("created_at",{ascending:false}).limit(50);
   if(error) return json({error:"Could not load request history"},503);
   return json({ok:true,requests:data??[]});
 }
 if(action==="withdraw_optional_consent") {
   const purpose=body.purpose;
   if(!["optional_analytics","optional_marketing","optional_personalization"].includes(String(purpose))) return json({error:"Invalid purpose"},400);
   const {error}=await admin.schema("rentauto").from("privacy_consent_events").insert({auth_user_id:user.id,purpose,decision:"withdrawn",source:"privacy-center"});
   if(error) { console.error("[rentauto-privacy-center] withdrawal write failed",error.code); return json({error:"Could not record withdrawal"},503); }
   return json({ok:true,decision:"withdrawn",purpose,captured_at:new Date().toISOString()});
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
