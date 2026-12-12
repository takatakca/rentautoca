import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type Lang = "fr" | "en" | "es";
type Choice = "denied" | "granted";
const languageKey = "rentauto-language";
const consentKey = "rentauto-consent-v1";
const visitorKey = "rentauto-privacy-visitor-v1";
function read(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function save(key: string, value: string) { try { localStorage.setItem(key, value); } catch { /* session only */ } }
function consentVisitorId(): string {
  const current = read(visitorKey);
  if (current && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(current)) return current;
  const next = crypto.randomUUID();
  save(visitorKey, next);
  return next;
}
function initialLanguage(): Lang {
  const value = read(languageKey) ?? navigator.language.slice(0, 2).toLowerCase();
  return value === "en" || value === "es" ? value : "fr";
}
export function optionalConsentAllowed(): boolean { return read(consentKey) === "granted"; }
const copy = {
  fr: { settings: "Confidentialité", prompt: "Autoriser les outils non essentiels ? Ils restent désactivés sans votre accord.", deny: "Refuser / retirer", allow: "Accepter", policy: "Politique de confidentialité", saveError: "Votre choix de confidentialité n’a pas pu être enregistré de façon sécurisée. Réessayez." },
  en: { settings: "Privacy settings", prompt: "Allow optional tools? They remain disabled without your agreement.", deny: "Reject / withdraw", allow: "Accept", policy: "Privacy policy", saveError: "Your privacy choice could not be saved securely. Please try again." },
  es: { settings: "Privacidad", prompt: "¿Permitir herramientas opcionales? Permanecen desactivadas sin su consentimiento.", deny: "Rechazar / retirar", allow: "Aceptar", policy: "Política de privacidad", saveError: "No se pudo guardar su elección de privacidad de forma segura. Inténtelo de nuevo." },
};
export function GlobalPreferences() {
  const [lang, setLang] = useState<Lang>(initialLanguage);
  const [open, setOpen] = useState(() => !["denied", "granted"].includes(read(consentKey) ?? ""));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { const sync = () => setOpen(read(consentKey) !== "denied" && read(consentKey) !== "granted"); window.addEventListener("rentauto-consent-change", sync); return () => window.removeEventListener("rentauto-consent-change", sync); }, []);
  const t = copy[lang];
  const choose = async (choice: Choice) => {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const { data, error } = await supabase.functions.invoke("rentauto-privacy-center", {
        body: { action: "record_optional_consent", visitor_id: consentVisitorId(), decision: choice === "granted" ? "granted" : read(consentKey) === "granted" ? "withdrawn" : "denied" },
      });
      if (error || !data?.ok) throw new Error("consent-write-failed");
      save(consentKey, choice);
      window.dispatchEvent(new Event("rentauto-consent-change"));
      setOpen(false);
    } catch {
      setNotice(t.saveError);
    } finally {
      setBusy(false);
    }
  };
  return <aside className="border-b bg-background px-3 py-2 text-sm" aria-label={t.settings}>
    <div className="flex flex-wrap items-center justify-end gap-3">
      <select aria-label="Language / Langue / Idioma" value={lang} onChange={e => { const next = e.target.value as Lang; save(languageKey, next); setLang(next); window.dispatchEvent(new Event("rentauto-language-change")); }}>
        <option value="fr">FR</option><option value="en">EN</option><option value="es">ES</option>
      </select>
      <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open}>{t.settings}</button>
    </div>
    {open && <div className="flex flex-wrap items-center gap-3 py-2">
      <p>{t.prompt}</p><button type="button" disabled={busy} className="rounded border px-3 py-2 disabled:opacity-50" onClick={() => void choose("denied")}>{t.deny}</button>
      <button type="button" disabled={busy} className="rounded border px-3 py-2 disabled:opacity-50" onClick={() => void choose("granted")}>{t.allow}</button>
      <Link to="/privacy" className="underline">{t.policy}</Link>
      {busy && <span aria-live="polite">…</span>}
      {notice && <p role="alert" className="w-full text-destructive">{notice}</p>}
    </div>}
  </aside>;
}
