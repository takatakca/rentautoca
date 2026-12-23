import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type PrivacyRequest = {
 id:string; auth_user_id:string; request_type:string; status:string; receipt_code:string;
 message:string; handler_note:string|null; created_at:string; updated_at:string; handled_at:string|null;
};
const statuses=["received","in_review","fulfilled","partially_fulfilled","declined"] as const;
const statusNames={fr:{received:"Reçue",in_review:"En examen",fulfilled:"Traitée",partially_fulfilled:"Partiellement traitée",declined:"Refusée"},en:{received:"Received",in_review:"In review",fulfilled:"Fulfilled",partially_fulfilled:"Partially fulfilled",declined:"Declined"},es:{received:"Recibida",in_review:"En revisión",fulfilled:"Resuelta",partially_fulfilled:"Parcialmente resuelta",declined:"Rechazada"}};
const typeNames={fr:{access:"Accès",rectification:"Rectification",deletion:"Suppression",portability:"Portabilité"},en:{access:"Access",rectification:"Correction",deletion:"Deletion",portability:"Portability"},es:{access:"Acceso",rectification:"Rectificación",deletion:"Eliminación",portability:"Portabilidad"}};
const copy={
 fr:{title:"Demandes de confidentialité",reload:"Actualiser",empty:"Aucune demande.",status:"Statut",note:"Note interne du responsable",noteRequired:"Une note du responsable est obligatoire pour un statut final.",save:"Enregistrer",error:"Impossible de charger ou modifier les demandes.",saved:"Mise à jour enregistrée.",owner:"Compte",details:"Détails"},
 en:{title:"Privacy requests",reload:"Refresh",empty:"No requests.",status:"Status",note:"Privacy officer note",noteRequired:"A handler note is required for a final status.",save:"Save",error:"Could not load or update requests.",saved:"Update saved.",owner:"Account",details:"Details"},
 es:{title:"Solicitudes de privacidad",reload:"Actualizar",empty:"No hay solicitudes.",status:"Estado",note:"Nota interna del responsable",noteRequired:"Se requiere una nota del responsable para un estado final.",save:"Guardar",error:"No se pudieron cargar o actualizar las solicitudes.",saved:"Actualización guardada.",owner:"Cuenta",details:"Detalles"}
};
type Language = keyof typeof copy;

export default function AdminPrivacyRequests(){
 const [lang,setLang]=useState<Language>(() => {
  const current=document.documentElement.lang;
  return current==="en"||current==="es"?current:"fr";
 });
 useEffect(()=>{
  const sync=()=>{
   const current=document.documentElement.lang;
   setLang(current==="en"||current==="es"?current:"fr");
  };
  window.addEventListener("rentauto-language-change",sync);
  const observer=new MutationObserver(sync);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  return ()=>{
   window.removeEventListener("rentauto-language-change",sync);
   observer.disconnect();
  };
 },[]);
 const t=copy[lang];
 const [rows,setRows]=useState<PrivacyRequest[]>([]);
 const [notes,setNotes]=useState<Record<string,string>>({});
 const [nextStatus,setNextStatus]=useState<Record<string,string>>({});
 const [loading,setLoading]=useState(false);
 const [saving,setSaving]=useState<string|null>(null);
 const [notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setNotice("");
  try{
   const {data,error}=await supabase.functions.invoke("rentauto-privacy-center",{body:{action:"admin_list_requests"}});
   if(error||!data?.ok)throw new Error("load");
   const items=(data.requests??[]) as PrivacyRequest[];
   setRows(items);
   setNextStatus(Object.fromEntries(items.map(x=>[x.id,x.status])));
   setNotes(Object.fromEntries(items.map(x=>[x.id,x.handler_note??""])));
  }catch{setNotice(t.error);}
  finally{setLoading(false);}
 },[t.error]);
 useEffect(()=>{void load();},[load]);
 const save=async(row:PrivacyRequest)=>{
  setSaving(row.id);setNotice("");
  try{
   const {data,error}=await supabase.functions.invoke("rentauto-privacy-center",{body:{action:"admin_update_request",request_id:row.id,status:nextStatus[row.id]??row.status,handler_note:notes[row.id]??""}});
   if(error||!data?.ok)throw new Error("save");
   await load();setNotice(t.saved);
  }catch{setNotice(t.error);}
  finally{setSaving(null);}
 };
 return <main className="mx-auto w-full max-w-5xl space-y-5 px-4 py-8">
  <header className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">{t.title}</h1><button type="button" onClick={()=>void load()} disabled={loading} className="rounded border px-3 py-2">{t.reload}</button></header>
  {notice&&<p role="status" aria-live="polite">{notice}</p>}
  {loading?<p>…</p>:rows.length===0?<p>{t.empty}</p>:<div className="space-y-4">{rows.map(row=><section key={row.id} className="space-y-3 rounded-lg border p-4">
   <div className="flex flex-wrap items-center justify-between gap-2"><strong>{typeNames[lang][row.request_type as keyof typeof typeNames.fr]??row.request_type} · {row.receipt_code}</strong><span className="text-sm text-muted-foreground">{new Date(row.created_at).toLocaleString()}</span></div>
   <p className="text-sm">{t.owner}: <code>{row.auth_user_id}</code></p>
   {row.message&&<p className="whitespace-pre-wrap text-sm">{t.details}: {row.message}</p>}
   <div className="grid gap-3 sm:grid-cols-2">
    <label className="space-y-1 text-sm"><span>{t.status}</span><select className="w-full rounded border bg-background p-2" value={nextStatus[row.id]??row.status} onChange={e=>setNextStatus(v=>({...v,[row.id]:e.target.value}))}>{statuses.map(status=><option key={status} value={status}>{statusNames[lang][status]}</option>)}</select></label>
    <label className="space-y-1 text-sm"><span>{t.note}</span><textarea className="w-full rounded border bg-background p-2" rows={2} maxLength={4000} value={notes[row.id]??""} onChange={e=>setNotes(v=>({...v,[row.id]:e.target.value}))}/>{["fulfilled","partially_fulfilled","declined"].includes(nextStatus[row.id]??row.status)&&!(notes[row.id]??"").trim()&&<span className="text-xs text-destructive">{t.noteRequired}</span>}</label>
   </div>
   <button type="button" disabled={saving===row.id||(["fulfilled","partially_fulfilled","declined"].includes(nextStatus[row.id]??row.status)&&!(notes[row.id]??"").trim())} onClick={()=>void save(row)} className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50">{saving===row.id?"…":t.save}</button>
  </section>)}</div>}
 </main>;
}
