"use client";

/* Glossaire en onglets : groupes de lettres (A–C, D–K, M–R, S–Z) et « Tous »,
 * avec recherche ; chaque onglet tient sans défilement. */

import { useMemo, useState } from "react";
import type { EntreeGlossaire } from "@/lib/glossaire";

const GROUPES: { key: string; label: string; test: (initiale: string) => boolean }[] = [
  { key: "A–C", label: "A – C", test: (i) => i >= "A" && i <= "C" },
  { key: "D–K", label: "D – K", test: (i) => i >= "D" && i <= "K" },
  { key: "M–R", label: "M – R", test: (i) => i >= "M" && i <= "R" },
  { key: "S–Z", label: "S – Z", test: (i) => i >= "S" && i <= "Z" },
];

function normale(texte: string): string {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function GlossaireClient({ entrees }: { entrees: EntreeGlossaire[] }) {
  const [groupe, setGroupe] = useState("A–C");
  const [recherche, setRecherche] = useState("");
  const visibles = useMemo(() => {
    const filtre = normale(recherche.trim());
    if (filtre) return entrees.filter((entree) => normale(`${entree.terme} ${entree.definition}`).includes(filtre));
    const actif = GROUPES.find((item) => item.key === groupe) ?? GROUPES[0];
    return entrees.filter((entree) => actif.test(normale(entree.terme).charAt(0).toUpperCase()));
  }, [entrees, groupe, recherche]);
  const compte = (cle: string) => {
    const item = GROUPES.find((g) => g.key === cle)!;
    return entrees.filter((entree) => item.test(normale(entree.terme).charAt(0).toUpperCase())).length;
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-1.5">
        <div className="flex flex-wrap gap-1.5">
          {GROUPES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setGroupe(item.key);
                setRecherche("");
              }}
              aria-pressed={groupe === item.key && !recherche}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                groupe === item.key && !recherche ? "bg-[#1e1b4b] text-white shadow-sm" : "text-[#1e1b4b] hover:bg-white"
              }`}
            >
              {item.label}
              <span className={`rounded-full px-1.5 text-[10px] ${groupe === item.key && !recherche ? "bg-white/20 text-white" : "bg-[#eef2ff] text-[#1e3a8a]"}`}>
                {compte(item.key)}
              </span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={recherche}
          onChange={(evenement) => setRecherche(evenement.target.value)}
          placeholder="Rechercher un terme…"
          aria-label="Rechercher un terme du glossaire"
          className="rounded-lg border border-[#d6d3c9] bg-white px-2.5 py-1 text-xs text-[#1e1b4b] outline-none focus:border-[#c9a227]"
        />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#e7e2d8] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#fbfaf6] text-[10px] uppercase tracking-wide text-[#6b7280]">
            <tr>
              <th className="px-4 py-2">Terme</th>
              <th className="px-4 py-2">Définition</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((entree) => (
              <tr key={entree.terme} className="border-t border-[#eee9df] align-top">
                <td className="px-4 py-2 font-semibold text-[#1e1b4b]">{entree.terme}</td>
                <td className="px-4 py-2 text-[#374151]">{entree.definition}</td>
              </tr>
            ))}
            {!visibles.length ? (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-center text-sm text-[#6b7280]">Aucun terme ne correspond.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
