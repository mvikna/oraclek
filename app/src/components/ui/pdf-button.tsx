"use client";

import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { Button } from "./button";

/* Rapport PDF d'une consultation : génère un vrai fichier (rapport complet au
 * format A4) que le praticien télécharge, imprime lui-même ou envoie au
 * client. L'impression du navigateur (window.print) n'est plus utilisée pour
 * les documents destinés au client. Le fichier est nommé par le serveur
 * (code de consultation + nom du client). */
export function PdfButton({
  consultationId,
  label = "Télécharger le PDF",
  variant = "secondary",
  className = "",
  vue = "praticien",
}: {
  consultationId: number;
  label?: string;
  variant?: "primary" | "secondary" | "ghost" | "gold";
  className?: string;
  /** « patient » : rapport destiné au client (sans références ni annexes) ; « praticien » : rapport complet. */
  vue?: "patient" | "praticien";
}) {
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function telecharger() {
    setBusy(true);
    setErreur(null);
    try {
      const reponse = await fetch(`/api/consultations/${consultationId}/pdf${vue === "patient" ? "?vue=patient" : ""}`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
      const blob = await reponse.blob();
      const disposition = reponse.headers.get("Content-Disposition") ?? "";
      const nom =
        disposition.match(/filename="?([^";]+)"?/)?.[1] ?? `consultation-${consultationId}.pdf`;
      const url = URL.createObjectURL(blob);
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = nom;
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setErreur("Le PDF n'a pas pu être généré — réessayez, ou enregistrez la séance et rechargez la page.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <Button type="button" variant={variant} onClick={telecharger} disabled={busy} aria-busy={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
        {busy ? "Génération du PDF…" : label}
      </Button>
      {erreur ? (
        <span role="alert" className="max-w-xs text-xs leading-snug text-[#c2410c]">
          {erreur}
        </span>
      ) : null}
    </span>
  );
}
