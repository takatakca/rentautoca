import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { denyOptionalConsent, consentVisitorId } from "@/lib/optional-consent";

type RequestType = "access" | "rectification" | "deletion" | "portability";
type RequestStatus = "received" | "in_review" | "fulfilled" | "partially_fulfilled" | "declined";
type Language = "fr" | "en" | "es";
type HistoryState = "loading" | "ready" | "error";
type RequestHistoryItem = {
  id: string;
  request_type: string;
  status: string;
  receipt_code: string;
  created_at: string;
};

const labels: Record<Language, {
  title: string;
  intro: string;
  type: string;
  access: string;
  rectification: string;
  deletion: string;
  portability: string;
  details: string;
  submit: string;
  withdraw: string;
  success: string;
  withdrawn: string;
  login: string;
  error: string;
  historyTitle: string;
  historyLoading: string;
  historyError: string;
  retry: string;
  historyEmpty: string;
}> = {
  fr: {
    title: "Centre de confidentialité",
    intro: "Exercez vos droits sur vos renseignements personnels. Votre demande est enregistrée pour examen par le responsable de la protection des renseignements personnels, Pierre Lévesque.",
    type: "Type de demande",
    access: "Accès",
    rectification: "Rectification",
    deletion: "Suppression",
    portability: "Portabilité",
    details: "Précisions (facultatif)",
    submit: "Envoyer la demande",
    withdraw: "Retirer le consentement aux outils facultatifs",
    success: "Demande reçue. Conservez votre numéro de reçu :",
    withdrawn: "Retrait enregistré par le serveur.",
    login: "Connectez-vous pour envoyer une demande.",
    error: "La demande n'a pas pu être enregistrée. Réessayez plus tard.",
    historyTitle: "Historique des demandes",
    historyLoading: "Chargement de l’historique…",
    historyError: "L’historique des demandes est momentanément indisponible.",
    retry: "Réessayer",
    historyEmpty: "Aucune demande enregistrée",
  },
  en: {
    title: "Privacy centre",
    intro: "Exercise your rights over your personal information. Your request is recorded for review by privacy officer Pierre Lévesque.",
    type: "Request type",
    access: "Access",
    rectification: "Correction",
    deletion: "Deletion",
    portability: "Portability",
    details: "Details (optional)",
    submit: "Submit request",
    withdraw: "Withdraw optional tools consent",
    success: "Request received. Keep your receipt number:",
    withdrawn: "Withdrawal recorded by the server.",
    login: "Sign in to submit a request.",
    error: "The request could not be recorded. Please try again.",
    historyTitle: "Request history",
    historyLoading: "Loading request history…",
    historyError: "Request history is temporarily unavailable.",
    retry: "Retry",
    historyEmpty: "No requests yet",
  },
  es: {
    title: "Centro de privacidad",
    intro: "Ejerza sus derechos sobre sus datos personales. Su solicitud queda registrada para revisión por el responsable de privacidad, Pierre Lévesque.",
    type: "Tipo de solicitud",
    access: "Acceso",
    rectification: "Rectificación",
    deletion: "Eliminación",
    portability: "Portabilidad",
    details: "Detalles (opcional)",
    submit: "Enviar solicitud",
    withdraw: "Retirar el consentimiento para herramientas opcionales",
    success: "Solicitud recibida. Guarde su número de recibo:",
    withdrawn: "Retirada registrada por el servidor.",
    login: "Inicie sesión para enviar una solicitud.",
    error: "No se pudo registrar la solicitud. Inténtelo de nuevo.",
    historyTitle: "Historial de solicitudes",
    historyLoading: "Cargando el historial…",
    historyError: "El historial de solicitudes no está disponible temporalmente.",
    retry: "Reintentar",
    historyEmpty: "No hay solicitudes",
  },
};

const statusLabels: Record<Language, Record<RequestStatus, string>> = {
  fr: {
    received: "Reçue",
    in_review: "En cours d’examen",
    fulfilled: "Traitée",
    partially_fulfilled: "Partiellement traitée",
    declined: "Refusée",
  },
  en: {
    received: "Received",
    in_review: "Under review",
    fulfilled: "Fulfilled",
    partially_fulfilled: "Partially fulfilled",
    declined: "Declined",
  },
  es: {
    received: "Recibida",
    in_review: "En revisión",
    fulfilled: "Completada",
    partially_fulfilled: "Completada parcialmente",
    declined: "Rechazada",
  },
};

export default function PrivacyCenter() {
  const { user, isLoading } = useAuth();
  const account = isLoading ? null : user;
  return <PrivacyCenterView key={account?.id ?? "signed-out"} user={account} isLoading={isLoading} />;
}

// Keep drafts, history, and receipts scoped to the account that opened them.
function PrivacyCenterView({ user, isLoading }: Pick<ReturnType<typeof useAuth>, "user" | "isLoading">) {
  const [lang, setLang] = useState<Language>(() => {
    const current = document.documentElement.lang;
    return current === "en" || current === "es" ? current : "fr";
  });
  useEffect(() => {
    const sync = () => {
      const current = document.documentElement.lang;
      setLang(current === "en" || current === "es" ? current : "fr");
    };
    window.addEventListener("rentauto-language-change", sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => {
      window.removeEventListener("rentauto-language-change", sync);
      observer.disconnect();
    };
  }, []);

  const t = labels[lang];
  const [kind, setKind] = useState<RequestType>("access");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [receipt, setReceipt] = useState("");
  const [history, setHistory] = useState<RequestHistoryItem[]>([]);
  const [historyState, setHistoryState] = useState<HistoryState>("loading");

  const refreshHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      setHistoryState("ready");
      return;
    }
    setHistoryState("loading");
    try {
      const { data, error } = await supabase.functions.invoke("rentauto-privacy-center", {
        body: { action: "list_requests" },
      });
      if (error || !data?.ok) {
        setHistoryState("error");
        return;
      }
      setHistory(data.requests ?? []);
      setHistoryState("ready");
    } catch {
      setHistoryState("error");
    }
  }, [user]);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  const submit = async () => {
    if (!user || busy) return;
    setBusy(true);
    setNotice("");
    setReceipt("");
    try {
      const { data, error } = await supabase.functions.invoke("rentauto-privacy-center", {
        body: { action: "submit_request", request_type: kind, message },
      });
      const receiptCode = data?.request?.receipt_code;
      if (error || !data?.ok || typeof receiptCode !== "string" || !receiptCode) {
        setNotice(t.error);
      } else {
        setReceipt(receiptCode);
        setNotice(t.success);
        setMessage("");
        await refreshHistory();
      }
    } catch {
      setNotice(t.error);
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async () => {
    if (!user || busy) return;
    denyOptionalConsent();
    setBusy(true);
    setNotice("");
    try {
      const { data, error } = await supabase.functions.invoke("rentauto-privacy-center", {
        body: { action: "withdraw_optional_consent", visitor_id: consentVisitorId() },
      });
      if (error || !data?.ok) {
        setNotice(t.error);
      } else {
        setNotice(t.withdrawn);
      }
    } catch {
      setNotice(t.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="privacy-center-title" className="mx-auto w-full max-w-2xl space-y-5 px-4 py-8">
      <header>
        <h1 id="privacy-center-title" className="text-2xl font-semibold">{t.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.intro}</p>
      </header>
      {isLoading ? (
        <p role="status">…</p>
      ) : !user ? (
        <p role="status">{t.login}</p>
      ) : (
        <>
          <section className="space-y-3 rounded-lg border p-4">
            <label className="block text-sm font-medium" htmlFor="privacy-request-type">{t.type}</label>
            <select
              id="privacy-request-type"
              className="w-full rounded border bg-background p-2"
              value={kind}
              onChange={event => setKind(event.target.value as RequestType)}
            >
              <option value="access">{t.access}</option>
              <option value="rectification">{t.rectification}</option>
              <option value="deletion">{t.deletion}</option>
              <option value="portability">{t.portability}</option>
            </select>
            <label className="block text-sm font-medium" htmlFor="privacy-request-message">{t.details}</label>
            <textarea
              id="privacy-request-message"
              maxLength={4000}
              rows={4}
              className="w-full rounded border bg-background p-2"
              value={message}
              onChange={event => setMessage(event.target.value)}
            />
            <button
              type="button"
              disabled={busy}
              onClick={submit}
              className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              {t.submit}
            </button>
          </section>
          <section className="rounded-lg border p-4">
            <button
              type="button"
              disabled={busy}
              onClick={withdraw}
              className="rounded border px-4 py-2 disabled:opacity-50"
            >
              {t.withdraw}
            </button>
          </section>
        </>
      )}
      {notice && <p role="status" aria-live="polite" className="text-sm">{notice} {receipt && <strong>{receipt}</strong>}</p>}
      {user && (
        <section className="space-y-2 rounded-lg border p-4" aria-labelledby="privacy-history-title">
          <h2 id="privacy-history-title" className="font-semibold">{t.historyTitle}</h2>
          {historyState === "loading" ? (
            <p role="status" className="text-sm text-muted-foreground">{t.historyLoading}</p>
          ) : historyState === "error" ? (
            <div>
              <p role="alert" className="text-sm text-destructive">{t.historyError}</p>
              <button type="button" disabled={busy} onClick={() => void refreshHistory()} className="mt-2 rounded border px-3 py-2 disabled:opacity-50">
                {t.retry}
              </button>
            </div>
          ) : history.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.historyEmpty}</p>
          ) : (
            <ul className="space-y-2">
              {history.map(item => {
                const requestType = t[item.request_type as RequestType] ?? item.request_type;
                const status = statusLabels[lang][item.status as RequestStatus] ?? item.status;
                return (
                  <li key={item.id} className="border-t py-2 text-sm">
                    <strong>{requestType}</strong> · {status} · {item.receipt_code}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </section>
  );
}
