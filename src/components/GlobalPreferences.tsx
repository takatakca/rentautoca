import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

type Lang = "fr" | "en" | "es";
type Choice = "denied" | "granted";
const languageKey = "rentauto-language";
const consentKey = "rentauto-consent-v1";
function read(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function save(key: string, value: string) { try { localStorage.setItem(key, value); } catch { /* session only */ } }
function initialLanguage(): Lang {
  const value = read(languageKey) ?? navigator.language.slice(0, 2).toLowerCase();
  return value === "en" || value === "es" ? value : "fr";
}
export function optionalConsentAllowed(): boolean { return read(consentKey) === "granted"; }
const copy = {
  fr: { settings: "Confidentialité", prompt: "Autoriser les outils non essentiels ? Ils restent désactivés sans votre accord.", deny: "Refuser / retirer", allow: "Accepter", policy: "Politique de confidentialité" },
  en: { settings: "Privacy settings", prompt: "Allow optional tools? They remain disabled without your agreement.", deny: "Reject / withdraw", allow: "Accept", policy: "Privacy policy" },
  es: { settings: "Privacidad", prompt: "¿Permitir herramientas opcionales? Permanecen desactivadas sin su consentimiento.", deny: "Rechazar / retirar", allow: "Aceptar", policy: "Política de privacidad" },
};
export function GlobalPreferences() {
  const [lang, setLang] = useState<Lang>(initialLanguage);
  const [open, setOpen] = useState(() => !["denied", "granted"].includes(read(consentKey) ?? ""));
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { const sync = () => setOpen(read(consentKey) !== "denied" && read(consentKey) !== "granted"); window.addEventListener("rentauto-consent-change", sync); return () => window.removeEventListener("rentauto-consent-change", sync); }, []);
  const choose = (choice: Choice) => {
    save(consentKey, choice);
    window.dispatchEvent(new Event("rentauto-consent-change"));
    setOpen(false);
  };
  const t = copy[lang];
  return <aside className="border-b bg-background px-3 py-2 text-sm" aria-label={t.settings}>
    <div className="flex flex-wrap items-center justify-end gap-3">
      <select aria-label="Language / Langue / Idioma" value={lang} onChange={e => { const next = e.target.value as Lang; save(languageKey, next); setLang(next); window.dispatchEvent(new Event("rentauto-language-change")); }}>
        <option value="fr">FR</option><option value="en">EN</option><option value="es">ES</option>
      </select>
      <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open}>{t.settings}</button>
    </div>
    {open && <div className="flex flex-wrap items-center gap-3 py-2">
      <p>{t.prompt}</p><button type="button" className="rounded border px-3 py-2" onClick={() => choose("denied")}>{t.deny}</button>
      <button type="button" className="rounded border px-3 py-2" onClick={() => choose("granted")}>{t.allow}</button>
      <Link to="/privacy" className="underline">{t.policy}</Link>
    </div>}
  </aside>;
}
