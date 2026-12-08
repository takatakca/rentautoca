import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function GpsAuthorizationCard({ tripId }: { tripId: string }) {
  const [granted, setGranted] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const lang = document.documentElement.lang;
  const t = lang === "es" ? ["Ubicación GPS", "Permitir ubicación durante el alquiler", "Retirar autorización", "No se pudo confirmar el estado."] : lang === "en" ? ["GPS location", "Allow location during rental", "Withdraw permission", "Could not confirm status."] : ["Localisation GPS", "Autoriser la localisation pendant la location", "Retirer l’autorisation", "Impossible de confirmer le statut."];
  async function change(value?: boolean) {
    setBusy(true); setError(false);
    try {
      const { data, error } = await supabase.functions.invoke("rentauto-trip-transition", { body: { action: "gps_authorization", trip_id: tripId, payload: value === undefined ? {} : { granted: value } } });
      if (error || typeof data?.granted !== "boolean") throw new Error("GPS authorization failed");
      setGranted(data.granted);
    } catch { setError(true); setGranted(null); }
    finally { setBusy(false); }
  }
  useEffect(() => { void change(); }, [tripId]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="rounded-lg border p-4 space-y-2"><h2 className="font-semibold">{t[0]}</h2>
    {error && <p role="alert">{t[3]}</p>}
    <button type="button" disabled={busy || granted === null} onClick={() => void change(true)} className="border rounded p-2 mr-2">{t[1]}</button>
    <button type="button" disabled={busy} onClick={() => void change(false)} className="border rounded p-2">{t[2]}</button>
  </section>;
}
