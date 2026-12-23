import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { readConsent, denyOptionalConsent, beginConsentGrant, finishConsentGrant, abandonConsentGrant, subscribeConsent, consentVisitorId } from "@/lib/optional-consent";
export { optionalConsentAllowed } from "@/lib/optional-consent";

type Lang = "fr" | "en" | "es";
type Choice = "denied" | "granted";
const languageKey = "rentauto-language";
function read(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function save(key: string, value: string) { try { localStorage.setItem(key, value); } catch { /* session only */ } }
function initialLanguage(): Lang {
  const value = read(languageKey) ?? navigator.language.slice(0, 2).toLowerCase();
  return value === "en" || value === "es" ? value : "fr";
}
async function readServerConsentRevision(visitorId: string): Promise<string | null> {
  try {
    const { data, error } = await supabase.functions.invoke("rentauto-privacy-center", {
      body: { action: "optional_consent_revision", visitor_id: visitorId },
    });
    if (error || !data?.ok || typeof data.revision !== "string" || !/^\d{1,19}$/.test(data.revision)) return null;
    return data.revision;
  } catch { return null; }
}
const copy = {
  fr: { settings: "Confidentialité", prompt: "Autoriser les outils non essentiels ? Ils restent désactivés sans votre accord.", deny: "Refuser / retirer", allow: "Accepter", policy: "Politique de confidentialité", saveError: "Votre choix de confidentialité n’a pas pu être enregistré de façon sécurisée. Réessayez.", saving: "Enregistrement du choix de confidentialité…" },
  en: { settings: "Privacy settings", prompt: "Allow optional tools? They remain disabled without your agreement.", deny: "Reject / withdraw", allow: "Accept", policy: "Privacy policy", saveError: "Your privacy choice could not be saved securely. Please try again.", saving: "Saving privacy choice…" },
  es: { settings: "Privacidad", prompt: "¿Permitir herramientas opcionales? Permanecen desactivadas sin su consentimiento.", deny: "Rechazar / retirar", allow: "Aceptar", policy: "Política de privacidad", saveError: "No se pudo guardar su elección de privacidad de forma segura. Inténtelo de nuevo.", saving: "Guardando la elección de privacidad…" },
};
export function GlobalPreferences() {
  const [lang, setLang] = useState<Lang>(initialLanguage);
  const [visitorId] = useState(() => consentVisitorId());
  const [consentRevision, setConsentRevision] = useState<string | null>(null);
  const [open, setOpen] = useState(() => !["denied", "granted"].includes(readConsent() ?? ""));
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(0);
  const [notice, setNotice] = useState("");
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const revision = await readServerConsentRevision(visitorId);
      if (active) setConsentRevision(revision);
    };
    void refresh();
    const unsubscribe = subscribeConsent(() => {
      setOpen(!["denied", "granted"].includes(readConsent() ?? ""));
      void refresh();
    });
    return () => { active = false; unsubscribe(); };
  }, [visitorId]);
  const t = copy[lang];
  const choose = async (choice: Choice) => {
    if (choice === "granted" && (busy || consentRevision === null)) return;
    const previous = readConsent();
    const decision = choice === "granted" ? "granted" : previous === "granted" || previous?.startsWith("pending:") ? "withdrawn" : "denied";
    if (choice === "denied") denyOptionalConsent();
    setNotice("");
    inFlight.current += 1;
    setBusy(true);
    let ticket: string | null = null;
    try {
      // Use the revision observed before the click, never refresh an old intent.
      const expectedRevision = choice === "granted" ? consentRevision : null;
      ticket = choice === "granted" ? beginConsentGrant() : null;
      if (choice === "granted" && !ticket) throw new Error("consent-storage-unavailable");
      const { data, error } = await supabase.functions.invoke("rentauto-privacy-center", {
        body: { action: "record_optional_consent", visitor_id: visitorId, decision, expected_revision: expectedRevision },
      });
      if (error || !data?.ok) throw new Error("consent-write-failed");
      if (typeof data.revision === "string" && /^\d{1,19}$/.test(data.revision)) setConsentRevision(data.revision);
      else setConsentRevision(await readServerConsentRevision(visitorId));
      if (ticket && !finishConsentGrant(ticket)) return;
      setOpen(false);
    } catch {
      if (ticket) abandonConsentGrant(ticket);
      // Keep the local denial in force after any stale response or network failure.
      setOpen(true);
      setNotice(t.saveError);
      setConsentRevision(await readServerConsentRevision(visitorId));
    } finally {
      inFlight.current = Math.max(0, inFlight.current - 1);
      setBusy(inFlight.current > 0);
    }
  };
  return <aside className="border-b bg-background px-3 py-2 text-sm" aria-label={t.settings}>
    <div className="flex flex-wrap items-center justify-end gap-3">
      <select className="min-h-11 rounded border border-input bg-background px-2 text-foreground" aria-label="Language / Langue / Idioma" value={lang} onChange={e => { const next = e.target.value as Lang; save(languageKey, next); setLang(next); window.dispatchEvent(new Event("rentauto-language-change")); }}>
        <option value="fr">FR</option><option value="en">EN</option><option value="es">ES</option>
      </select>
      <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-controls="rentauto-privacy-choices">{t.settings}</button>
    </div>
    {open && <div id="rentauto-privacy-choices" aria-busy={busy} className="flex flex-wrap items-center gap-3 py-2">
      <p>{t.prompt}</p><button type="button" className="rounded border px-3 py-2" onClick={() => void choose("denied")}>{t.deny}</button>
      <button type="button" disabled={busy || consentRevision === null} className="rounded border px-3 py-2 disabled:opacity-50" onClick={() => void choose("granted")}>{t.allow}</button>
      <Link to="/privacy" className="underline">{t.policy}</Link>
      {busy && <span role="status" aria-live="polite" className="sr-only">{t.saving}</span>}
      {notice && <p role="alert" className="w-full text-destructive">{notice}</p>}
    </div>}
  </aside>;
}
