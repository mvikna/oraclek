"use client";

import { useEffect, useMemo, useState } from "react";
import { Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const MOIS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

function joursDansMois(annee: number | null, mois: number | null): number {
  if (!mois) return 31;
  const reference = annee ?? 2000;
  return new Date(Date.UTC(reference, mois, 0)).getUTCDate();
}

function parseIso(iso: string): { jour: string; annee: string; mois: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return { jour: "", annee: "", mois: "" };
  return { jour: String(Number(match[3])), annee: match[1], mois: String(Number(match[2])) };
}

function composer(parts: { jour: string; annee: string; mois: string }): string {
  if (!parts.jour || !parts.annee || !parts.mois) return "";
  return `${parts.annee}-${parts.mois.padStart(2, "0")}-${parts.jour.padStart(2, "0")}`;
}

/* Saisie de la date de naissance séparée en trois listes — Jour, Mois, Année —
   conformément à la pratique oraculaire. La valeur échangée avec le parent
   reste la date ISO (AAAA-MM-JJ) attendue par les moteurs et la validation. */
export function DateNaissanceField({
  value,
  onChange,
  name,
  required = false,
  className,
}: {
  value: string;
  onChange: (iso: string) => void;
  /** Nom d'un champ caché pour la soumission d'un formulaire classique. */
  name?: string;
  required?: boolean;
  className?: string;
}) {
  const [parts, setParts] = useState(() => parseIso(value));

  /* Synchronisation quand la date vient de l'extérieur (fiche client, brouillon). */
  useEffect(() => {
    if (!value) return;
    const parsed = parseIso(value);
    if (composer(parsed) !== value) return;
    if (composer(parts) !== value) setParts(parsed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const years = useMemo(() => {
    const current = new Date().getFullYear();
    return Array.from({ length: current - 1900 + 1 }, (_, index) => current - index);
  }, []);

  function apply(next: { jour: string; annee: string; mois: string }) {
    const anneeNum = next.annee ? Number(next.annee) : null;
    const moisNum = next.mois ? Number(next.mois) : null;
    const maxJour = joursDansMois(anneeNum, moisNum);
    const jourAjuste = next.jour ? String(Math.min(Number(next.jour), maxJour)) : "";
    const parts2 = { ...next, jour: jourAjuste };
    setParts(parts2);
    onChange(composer(parts2));
  }

  const maxJour = joursDansMois(
    parts.annee ? Number(parts.annee) : null,
    parts.mois ? Number(parts.mois) : null,
  );

  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      <Select
        aria-label="Jour de naissance"
        aria-required={required}
        value={parts.jour}
        onChange={(event) => apply({ ...parts, jour: event.target.value })}
      >
        <option value="">Jour</option>
        {Array.from({ length: maxJour }, (_, index) => index + 1).map((jour) => (
          <option key={jour} value={String(jour)}>
            {String(jour).padStart(2, "0")}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Mois de naissance"
        aria-required={required}
        value={parts.mois}
        onChange={(event) => apply({ ...parts, mois: event.target.value })}
      >
        <option value="">Mois</option>
        {MOIS.map((mois, index) => (
          <option key={mois} value={String(index + 1)}>
            {mois}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Année de naissance"
        aria-required={required}
        value={parts.annee}
        onChange={(event) => apply({ ...parts, annee: event.target.value })}
      >
        <option value="">Année</option>
        {years.map((annee) => (
          <option key={annee} value={String(annee)}>
            {annee}
          </option>
        ))}
      </Select>
      {name ? <input type="hidden" name={name} value={value} /> : null}
    </div>
  );
}
