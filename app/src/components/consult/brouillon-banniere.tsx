"use client";

/* Bandeau de brouillon : prévient que les saisies de la dernière session ont
 * été reprises et permet de repartir à zéro. */

import { effacerBrouillon, useBrouillonActif } from "@/lib/brouillons";

export function BrouillonBanniere({ form }: { form: string }) {
  const actif = useBrouillonActif(form);
  if (!actif) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c9a227]/40 bg-[#fffaf0] px-3 py-2 text-xs text-[#1e1b4b]">
      <span>
        Brouillon repris — vos saisies de la dernière fois ont été restaurées. Elles
        s&apos;effacent dès que la consultation est rendue.
      </span>
      <button
        type="button"
        onClick={() => {
          effacerBrouillon(form);
          window.location.reload();
        }}
        className="font-semibold text-[#9a3412] hover:underline"
      >
        Tout effacer et repartir à zéro
      </button>
    </div>
  );
}
