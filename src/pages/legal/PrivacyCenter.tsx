import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type RequestType = "access" | "rectification" | "deletion" | "portability";
const VISITOR_KEY = "rentauto-privacy-visitor-v1";
const VISITOR_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function consentVisitorId(): string {
 try {
  const current = localStorage.getItem(VISITOR_KEY);
  if (current && VISITOR_UUID.test(current)) return current;
  const next = crypto.randomUUID();
  localStorage.setItem(VISITOR_KEY, next);
  return next;
 } catch { return crypto.randomUUID(); }
}
const labels = {
 fr: { title:"Centre de confidentialité", intro:"Exercez vos droits sur vos renseignements personnels. Votre demande est transmise au responsable, Pierre Lévesque.", type:"Type de demande", access:"Accès", rectification:"Rectification", deletion:"Suppression", portability:"Portabilité", details:"Précisions (facultatif)", submit:"Envoyer la demande", withdraw:"Retirer le consentement aux outils facultatifs", success:"Demande reçue. Conservez votre numéro de reçu :", withdrawn:"Retrait enregistré par le serveur.", login:"Connectez-vous pour envoyer une demande.", error:"La demande n'a pas pu être enregistrée. Réessayez plus tard." },
 en: { title:"Privacy centre", intro:"Exercise your rights over your personal information. Your request is sent to privacy officer Pierre Lévesque.", type:"Request type", access:"Access", rectification:"Correction", deletion:"Deletion", portability:"Portability", details:"Details (optional)", submit:"Submit request", withdraw:"Withdraw optional tools consent", success:"Request received. Keep your receipt number:", withdrawn:"Withdrawal recorded by the server.", login:"Sign in to submit a request.", error:"The request could not be recorded. Please try again." },
 es: { title:"Centro de privacidad", intro:"Ejerza sus derechos sobre sus datos personales. Su solicitud se envía al responsable de privacidad, Pierre Lévesque.", type:"Tipo de solicitud", access:"Acceso", rectification:"Rectificación", deletion:"Eliminación", portability:"Portabilidad", details:"Detalles (opcional)", submit:"Enviar solicitud", withdraw:"Retirar el consentimiento para herramientas opcionales", success:"Solicitud recibida. Guarde su número de recibo:", withdrawn:"Retirada registrada por el servidor.", login:"Inicie sesión para enviar una solicitud.", error:"No se pudo registrar la solicitud. Inténtelo más tarde." }
};
export default function PrivacyCenter() {
 const { user, isLoading } = useAuth();
 const [lang,setLang]=useState<keyof typeof labels>(() => (document.documentElement.lang === "en" || document.documentElement.lang === "es" ? document.documentElement.lang : "fr") as keyof typeof labels);
 useEffect(() => { const sync=()=>setLang((document.documentElement.lang === "en" || document.documentElement.lang === "es" ? document.documentElement.lang : "fr") as keyof typeof labels); window.addEventListener("rentauto-language-change",sync); const observer=new MutationObserver(sync); observer.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]}); return ()=>{window.removeEventListener("rentauto-language-change",sync);observer.disconnect();}; }, []);
 const t=labels[lang];
 const [kind,setKind]=useState<RequestType>("access");
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("");
 const [receipt,setReceipt]=useState("");
 const [history,setHistory]=useState<Array<{id:string;request_type:string;status:string;receipt_code:string;created_at:string}>>([]);
 const refreshHistory=async()=>{
  if(!user)return;
  const {data,error}=await supabase.functions.invoke("rentauto-privacy-center",{body:{action:"list_requests"}});
  if(!error&&data?.ok)setHistory(data.requests??[]);
 };
 useEffect(()=>{ void refreshHistory(); },[user]);
 const submit=async()=>{
  if(!user||busy)return;
  setBusy(true);setNotice("");setReceipt("");
  try {
   const {data,error}=await supabase.functions.invoke("rentauto-privacy-center",{body:{action:"submit_request",request_type:kind,message}});
   if(error||!data?.ok){setNotice(t.error);}else{setReceipt(data.request.receipt_code);setNotice(t.success);setMessage("");await refreshHistory();}
  } catch { setNotice(t.error); }
  finally { setBusy(false); }
 };
 const withdraw=async()=>{
  if(!user||busy)return;
  setBusy(true);setNotice("");
  try {
   const {data,error}=await supabase.functions.invoke("rentauto-privacy-center",{body:{action:"withdraw_optional_consent",visitor_id:consentVisitorId()}});
   if(error||!data?.ok){setNotice(t.error);}else{try{localStorage.setItem("rentauto-consent-v1","denied");}catch{/* session-only fallback */}window.dispatchEvent(new Event("rentauto-consent-change"));setNotice(t.withdrawn);}
  } catch { setNotice(t.error); }
  finally { setBusy(false); }
 };
 return <main className="mx-auto w-full max-w-2xl space-y-5 px-4 py-8">
  <header><h1 className="text-2xl font-semibold">{t.title}</h1><p className="mt-2 text-sm text-muted-foreground">{t.intro}</p></header>
  {isLoading?<p>…</p>:!user?<p role="status">{t.login}</p>:<>
   <section className="space-y-3 rounded-lg border p-4">
    <label className="block text-sm font-medium" htmlFor="privacy-request-type">{t.type}</label>
    <select id="privacy-request-type" className="w-full rounded border bg-background p-2" value={kind} onChange={e=>setKind(e.target.value as RequestType)}>
     <option value="access">{t.access}</option><option value="rectification">{t.rectification}</option><option value="deletion">{t.deletion}</option><option value="portability">{t.portability}</option>
    </select>
    <label className="block text-sm font-medium" htmlFor="privacy-request-message">{t.details}</label>
    <textarea id="privacy-request-message" maxLength={4000} rows={4} className="w-full rounded border bg-background p-2" value={message} onChange={e=>setMessage(e.target.value)}/>
    <button type="button" disabled={busy} onClick={submit} className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50">{t.submit}</button>
   </section>
   <section className="rounded-lg border p-4"><button type="button" disabled={busy} onClick={withdraw} className="rounded border px-4 py-2 disabled:opacity-50">{t.withdraw}</button></section>
  </>}
  {notice&&<p role="status" aria-live="polite" className="text-sm">{notice} {receipt&&<strong>{receipt}</strong>}</p>}
  {user&&<section className="space-y-2 rounded-lg border p-4"><h2 className="font-semibold">{lang==="fr"?"Historique des demandes":lang==="es"?"Historial de solicitudes":"Request history"}</h2>{history.length===0?<p className="text-sm text-muted-foreground">{lang==="fr"?"Aucune demande enregistrée":lang==="es"?"No hay solicitudes":"No requests yet"}</p>:history.map(item=><div key={item.id} className="border-t py-2 text-sm"><strong>{item.request_type}</strong> · {item.status} · {item.receipt_code}</div>)}</section>}
 </main>;
}
