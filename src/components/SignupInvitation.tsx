import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const key = "rentauto-signup-dismissed-v1";
const known = "rentauto-known-client-v1";
function read(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function mark(key: string) { try { localStorage.setItem(key, "1"); } catch { /* session only */ } }
const labels = {
  fr: ["Bienvenue chez Rentauto", "Créez votre compte pour découvrir nos services.", "S'inscrire", "Fermer"],
  en: ["Welcome to Rentauto", "Create an account to explore our services.", "Sign up", "Close"],
  es: ["Bienvenido a Rentauto", "Crea una cuenta para descubrir nuestros servicios.", "Registrarse", "Cerrar"],
};
export function SignupInvitation() {
  const { user, isLoading } = useAuth();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(() => !!read(key) || !!read(known));
  const [lang, setLang] = useState(() => document.documentElement.lang);
  useEffect(() => {
    const observer = new MutationObserver(() => setLang(document.documentElement.lang));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => observer.disconnect();
  }, []);
  useEffect(() => { if (user) mark(known); }, [user]);
  if (isLoading || user || dismissed || read(known) || pathname !== "/") return null;
  const t = labels[lang === "en" || lang === "es" ? lang : "fr"];
  const close = () => { mark(key); setDismissed(true); };
  return <section aria-label={t[0]} className="mx-auto my-2 max-w-xl rounded-lg border bg-background p-4 text-sm">
    <h2 className="font-semibold">{t[0]}</h2><p>{t[1]}</p>
    <div className="mt-2 flex flex-wrap gap-3"><Link to="/signup" onClick={close} className="underline">{t[2]}</Link><button type="button" onClick={close}>{t[3]}</button></div>
  </section>;
}
