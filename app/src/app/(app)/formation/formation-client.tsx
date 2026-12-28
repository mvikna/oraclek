"use client";

/* Module Formation en onglets : « Parcours » (trois niveaux, ateliers par
 * public, charte de conseil) puis un onglet par activité ; dans chaque
 * activité, deux sous-onglets (jalons / exercices) et un navigateur
 * d'exercices un par un — aucune page à faire défiler. La couverture du livre
 * de l'activité (lien Lulu) accompagne chaque onglet. */

import { useState, useTransition } from "react";
import { Check, ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import {
  ATELIERS,
  CHARTE_CONSEIL,
  NIVEAUX,
  type ActiviteFormation,
} from "@/lib/formation-data";
import { livrePourActivite, type Livre } from "@/lib/livres";
import { toggleExerciceAction } from "./actions";

function Onglets<T extends string>({
  valeur,
  auChangement,
  elements,
  compact = false,
}: {
  valeur: T;
  auChangement: (valeur: T) => void;
  elements: { key: T; label: string; badge?: string }[];
  compact?: boolean;
}) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${compact ? "" : "rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-1.5"}`}>
      {elements.map((element) => (
        <button
          key={element.key}
          type="button"
          onClick={() => auChangement(element.key)}
          aria-pressed={valeur === element.key}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 ${compact ? "py-1" : "py-1.5"} text-xs font-semibold transition ${
            valeur === element.key
              ? "bg-[#1e1b4b] text-white shadow-sm"
              : "text-[#1e1b4b] hover:bg-white"
          }`}
        >
          {element.label}
          {element.badge ? (
            <span className={`rounded-full px-1.5 text-[10px] ${valeur === element.key ? "bg-white/20 text-white" : "bg-[#eef2ff] text-[#1e3a8a]"}`}>
              {element.badge}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

export function FormationClient({
  activites,
  progression,
  total,
  livres,
}: {
  activites: ActiviteFormation[];
  progression: Record<number, string>;
  total: number;
  livres: Livre[];
}) {
  const [onglet, setOnglet] = useState<string>("parcours");
  const [sousParcours, setSousParcours] = useState<"niveaux" | "ateliers" | "charte">("niveaux");
  const [sousActivite, setSousActivite] = useState<"jalons" | "exercices">("jalons");
  const [position, setPosition] = useState(0);
  const [corrige, setCorrige] = useState(false);
  const [enCours, startTransition] = useTransition();
  const reussis = Object.keys(progression).length;
  const active = activites.find((activite) => activite.key === onglet);
  const livre = active ? livrePourActivite(active.key) : null;
  const exercices = active?.exercices ?? [];
  const exercice = exercices[Math.min(position, Math.max(0, exercices.length - 1))];
  const faitsActivite = exercices.filter((exerciceItem) => progression[exerciceItem.numero]).length;

  function choisirOnglet(cle: string) {
    setOnglet(cle);
    setPosition(0);
    setCorrige(false);
    setSousActivite(cle === "parcours" ? sousActivite : "jalons");
  }

  function marquer(numero: number, reussi: boolean) {
    startTransition(async () => {
      await toggleExerciceAction(numero, !reussi);
    });
  }

  return (
    <section className="space-y-3 rounded-2xl border border-[#e7e2d8] bg-white p-4">
      <Onglets
        valeur={onglet}
        auChangement={choisirOnglet}
        elements={[
          { key: "parcours", label: "Parcours", badge: `${reussis}/${total}` },
          ...activites.map((activite) => ({
            key: activite.key,
            label: activite.label,
            badge: `${activite.exercices.filter((item) => progression[item.numero]).length}/${activite.exercices.length}`,
          })),
        ]}
      />

      {onglet === "parcours" ? (
        <div className="space-y-3">
          <Onglets compact valeur={sousParcours} auChangement={setSousParcours} elements={[
            { key: "niveaux", label: "Les trois niveaux" },
            { key: "ateliers", label: "Ateliers par public" },
            { key: "charte", label: "Charte de conseil" },
          ]} />
          {sousParcours === "niveaux" ? (
            <div className="grid gap-3 md:grid-cols-3">
              {NIVEAUX.map((niveau, index) => (
                <div key={niveau.key} className="rounded-xl border border-[#eee9df] bg-[#fbfaf6] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a87926]">Niveau {index + 1}</p>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-[#1e1b4b]">{niveau.label}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6b7280]">{niveau.description}</p>
                </div>
              ))}
            </div>
          ) : null}
          {sousParcours === "ateliers" ? (
            <div className="overflow-x-auto rounded-xl border border-[#eee9df]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#fbfaf6] text-[10px] uppercase tracking-wide text-[#6b7280]">
                  <tr>
                    <th className="px-3 py-2">Public</th>
                    <th className="px-3 py-2">Atelier</th>
                    <th className="px-3 py-2">Objectif</th>
                  </tr>
                </thead>
                <tbody>
                  {ATELIERS.map((atelier) => (
                    <tr key={atelier.public} className="border-t border-[#eee9df]">
                      <td className="px-3 py-1.5 font-semibold text-[#1e1b4b]">{atelier.public}</td>
                      <td className="px-3 py-1.5 text-[#374151]">{atelier.atelier}</td>
                      <td className="px-3 py-1.5 text-[#374151]">{atelier.objectif}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {sousParcours === "charte" ? (
            <ol className="space-y-1.5 rounded-xl border border-[#c9a227]/40 bg-[#fffaf0] p-3 text-sm text-[#374151]">
              {CHARTE_CONSEIL.map((article, index) => (
                <li key={article}>
                  <span className="font-semibold text-[#8a6d1f]">{index + 1}.</span> {article}
                </li>
              ))}
            </ol>
          ) : null}
          <p className="text-[11px] text-[#6b7280]">
            Les quatre volumes de la Collection Kamitométrie sont accessibles depuis la couverture cliquable des cartes des domaines et depuis chaque onglet d&apos;activité ci-dessous.
          </p>
        </div>
      ) : active ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#eee9df] bg-[#fbfaf6] p-3">
            {livre ? (
              <a href={livre.lulu} target="_blank" rel="noopener noreferrer" className="relative z-10 shrink-0" title={`Acheter « ${livre.titre} » sur Lulu`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={livre.couverture} alt={`Couverture — ${livre.titre}`} width={54} height={77} className="h-[77px] w-[54px] rounded object-cover shadow ring-1 ring-[#d6d3c9]" draggable={false} />
              </a>
            ) : null}
            <div className="min-w-0 flex-1">
              <h3 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                {active.label}
                <span className="ml-2 text-xs font-normal text-[#6b7280]">{active.chapitres} du manuel</span>
              </h3>
              <p className="text-xs text-[#6b7280]">
                {faitsActivite} / {exercices.length} exercice{exercices.length > 1 ? "s" : ""} réussi{exercices.length > 1 ? "s" : ""}
                {livre ? (
                  <>
                    {" "}— approfondir avec{" "}
                    <a href={livre.lulu} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1e3a8a] underline">
                      {livre.titre}
                    </a>{" "}
                    <span aria-hidden>↗</span>
                  </>
                ) : null}
              </p>
            </div>
            <Onglets compact valeur={sousActivite} auChangement={setSousActivite} elements={[
              { key: "jalons", label: "Jalons" },
              { key: "exercices", label: "Exercices corrigés", badge: `${exercices.length}` },
            ]} />
          </div>

          {sousActivite === "jalons" ? (
            <div className="grid gap-3 md:grid-cols-3">
              {active.jalons.length ? (
                active.jalons.map((jalon, index) => (
                  <div key={index} className="rounded-xl border border-[#eee9df] bg-[#fbfaf6] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a87926]">Apprenti</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#374151]">{jalon.apprenti}</p>
                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">Praticien</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#374151]">{jalon.praticien}</p>
                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1e3a8a]">Maître formateur</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#374151]">{jalon.maitre}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#6b7280]">Aucun jalon consigné pour cette activité.</p>
              )}
            </div>
          ) : exercice ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {exercices.map((item, index) => {
                  const reussi = Boolean(progression[item.numero]);
                  return (
                    <button
                      key={item.numero}
                      type="button"
                      onClick={() => {
                        setPosition(index);
                        setCorrige(false);
                      }}
                      aria-pressed={index === position}
                      title={`Exercice ${item.numero} — chapitre ${item.chapitre}`}
                      className={`grid h-8 min-w-8 place-items-center rounded-lg border px-1.5 text-[11px] font-semibold ${
                        index === position
                          ? "border-[#1e1b4b] bg-[#1e1b4b] text-white"
                          : reussi
                            ? "border-[#2f5d3a] bg-[#f2faf4] text-[#2f5d3a]"
                            : "border-[#d6d3c9] bg-white text-[#374151] hover:bg-[#f5f2e9]"
                      }`}
                    >
                      {reussi && index !== position ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : item.numero}
                    </button>
                  );
                })}
              </div>
              <div className={`rounded-xl border p-4 ${progression[exercice.numero] ? "border-[#9fc7a8] bg-[#f2faf4]" : "border-[#e7e2d8] bg-white"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1e1b4b]">
                    Exercice {exercice.numero}
                    <span className="ml-2 text-[11px] font-normal text-[#6b7280]">chapitre {exercice.chapitre}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCorrige((courant) => !courant)}
                      className="flex items-center gap-1 rounded-full border border-[#c9a227]/50 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#8a6d1f] hover:bg-[#fbf6e9]"
                    >
                      {corrige ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      {corrige ? "Cacher le corrigé" : "Voir le corrigé"}
                    </button>
                    <form action={() => marquer(exercice.numero, Boolean(progression[exercice.numero]))}>
                      <button
                        type="submit"
                        disabled={enCours}
                        aria-pressed={Boolean(progression[exercice.numero])}
                        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          progression[exercice.numero]
                            ? "bg-[#2f5d3a] text-white"
                            : "border border-[#d6d3c9] bg-white text-[#374151] hover:bg-[#f5f2e9]"
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                        {progression[exercice.numero] ? "Réussi" : "Marquer comme réussi"}
                      </button>
                    </form>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#374151]">{exercice.enonce}</p>
                {corrige ? (
                  <p className="mt-2 rounded-md bg-[#fbf6e9] px-2.5 py-2 text-sm leading-relaxed text-[#1e1b4b]">
                    <span className="font-semibold text-[#8a6d1f]">Corrigé — </span>
                    {exercice.correction}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={position === 0}
                  onClick={() => {
                    setPosition((courant) => Math.max(0, courant - 1));
                    setCorrige(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#d6d3c9] bg-white px-2.5 py-1 text-xs font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Précédent
                </button>
                <span className="text-xs text-[#6b7280]">
                  Exercice {position + 1} / {exercices.length}
                </span>
                <button
                  type="button"
                  disabled={position >= exercices.length - 1}
                  onClick={() => {
                    setPosition((courant) => Math.min(exercices.length - 1, courant + 1));
                    setCorrige(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#d6d3c9] bg-white px-2.5 py-1 text-xs font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9] disabled:opacity-40"
                >
                  Suivant <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#6b7280]">Aucun exercice consigné pour cette activité.</p>
          )}
        </div>
      ) : null}
    </section>
  );
}
