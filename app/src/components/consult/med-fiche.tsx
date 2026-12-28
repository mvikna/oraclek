"use client";

/* Fiche de prescription Médicométrie — composants partagés par la lecture
 * rendue (ConsultationResult), l'aperçu avant envoi (medicometrie-form) et
 * la fiche de consultation archivée. Un même rendu partout : éléments retenus
 * avec rôle, quantité et raison, fiche-matière professionnelle dépliable par
 * élément (identification de la matière, description complète, principes
 * connus, usage traditionnel africain, surveillance clinique), mode de
 * composition pas à pas et mode de prise explicite.
 * Destinataires : Prêtres Guérisseurs Komians, Oracles Tradipraticiens
 * Professionnels et praticiens de la médecine holistique africaine.
 * Les types et la logique de sérialisation vivent dans
 * src/lib/med-fiche-data.ts (partagés avec le PDF et l'archive). */

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  monographieDeElement,
  type MedFicheElementJson,
  type MedFicheJson,
  type MedMonographieJson,
} from "@/lib/med-fiche-data";

export type {
  MedFicheElementJson,
  MedFicheJson,
  MedMonographieJson,
  MedPriseJson,
} from "@/lib/med-fiche-data";

/* Couleur du badge de rôle d'un élément du remède. */
const ROLE_CLASSES: Record<string, string> = {
  "Principe actif": "bg-[#1e3a8a] text-[#f5e9c8]",
  "Co-actif": "bg-[#0f766e] text-[#ecfdf5]",
  "Véhicule": "bg-[#6b7280] text-white",
  "Conservateur": "bg-[#a87926] text-white",
  "Adjuvant": "bg-[#5b21b6] text-[#f5f3ff]",
  "Correctif": "bg-[#9a3412] text-[#fff7ed]",
};

/* Mention professionnelle portée par chaque fiche de prescription. */
export const MED_FICHE_PUBLIC =
  "Fiche professionnelle — établie à l'usage des Prêtres Guérisseurs Komians, des Oracles Tradipraticiens Professionnels et des praticiens de la médecine holistique africaine.";

/** Un bloc de la fiche-matière : titre en capitales, texte courant. */
function FicheSection({
  titre,
  children,
  note,
  ton,
  large = false,
}: {
  titre: string;
  children: React.ReactNode;
  note?: string;
  ton?: "alerte" | "or" | "afrique";
  large?: boolean;
}) {
  const fond =
    ton === "alerte"
      ? "bg-[#fdf1e7] text-[#9a3412]"
      : ton === "or"
        ? "bg-[#fbf6e9] text-[#8a6d1f]"
        : ton === "afrique"
          ? "bg-[#f0f7f2] text-[#2f5d3a]"
          : "bg-[#fbfaf6] text-[#374151]";
  return (
    <div className={`rounded-md px-2.5 py-2 ${fond} ${large ? "sm:col-span-2" : ""}`}>
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-80">
        {titre}
        {note ? <span className="ml-1 normal-case tracking-normal font-semibold opacity-70">— {note}</span> : null}
      </p>
      <div className="mt-1 text-[13px] leading-relaxed">{children}</div>
    </div>
  );
}

/** Fiche-matière professionnelle complète d'un élément retenu : la largeur
 * entière du remède, en deux colonnes — identification, description,
 * principes connus, propriétés, préparation, conservation, surveillance,
 * précautions, usage traditionnel africain et marque pharaonique. */
export function FicheMatiere({ mono }: { mono: MedMonographieJson }) {
  const pro = mono.pro;
  return (
    <div className="mt-1.5 overflow-hidden rounded-lg border border-[#c9a227]/60 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fbf6e9] px-3 py-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a6d1f]">
            Fiche-matière professionnelle
          </p>
          <p className="text-base font-semibold text-[#1e1b4b]">
            {mono.nom}
            {mono.kemit ? (
              <span className="ml-1.5 text-sm font-normal italic text-[#6b7280]">{mono.kemit}</span>
            ) : null}
            {mono.latin ? (
              <span className="ml-1.5 text-sm font-normal italic text-[#6b7280]">— {mono.latin}</span>
            ) : null}
          </p>
        </div>
        {mono.pharaonique ? (
          <span className="rounded-full bg-[#1e3a8a] px-2.5 py-0.5 text-[10px] font-semibold text-[#f5e9c8]">
            Marque pharaonique
          </span>
        ) : null}
      </div>
      <div className="grid gap-2.5 px-3 py-3 sm:grid-cols-2">
        {mono.nature ? (
          <FicheSection titre="Nature de la matière">{mono.nature}</FicheSection>
        ) : null}
        {pro?.identification ? (
          <FicheSection titre="Identification de la matière">{pro.identification}</FicheSection>
        ) : null}
        {mono.description ? (
          <FicheSection titre="Description complète" large>
            {mono.description}
          </FicheSection>
        ) : null}
        {mono.proprietes?.length ? (
          <FicheSection titre="Propriétés">
            <ul className="space-y-0.5">
              {mono.proprietes.map((propriete) => (
                <li key={propriete}>— {propriete}</li>
              ))}
            </ul>
          </FicheSection>
        ) : null}
        {pro?.principesActifs?.length ? (
          <FicheSection titre="Principes connus">
            <ul className="space-y-0.5">
              {pro.principesActifs.map((principe) => (
                <li key={principe}>— {principe}</li>
              ))}
            </ul>
          </FicheSection>
        ) : null}
        {mono.roleTypique ? (
          <FicheSection titre="Rôle dans les remèdes">{mono.roleTypique}</FicheSection>
        ) : null}
        {mono.preparation ? (
          <FicheSection titre="Préparation de l'ingrédient">{mono.preparation}</FicheSection>
        ) : null}
        {mono.conservation ? (
          <FicheSection titre="Conservation">{mono.conservation}</FicheSection>
        ) : null}
        {pro?.surveillance ? (
          <FicheSection titre="Surveillance clinique" ton="alerte">
            {pro.surveillance}
          </FicheSection>
        ) : null}
        {mono.precautions ? (
          <FicheSection titre="Précautions" ton="alerte">
            {mono.precautions}
          </FicheSection>
        ) : null}
        {pro?.usageAfricain ? (
          <FicheSection titre="Usage traditionnel africain" ton="afrique" large note="hors marque pharaonique">
            {pro.usageAfricain}
          </FicheSection>
        ) : null}
        {mono.pharaonique && mono.attestation ? (
          <FicheSection titre="Marque pharaonique" ton="or" large>
            {mono.attestation}
          </FicheSection>
        ) : null}
      </div>
    </div>
  );
}

/* Fiche d'un élément retenu dans la prescription : rôle, quantité, raison —
 * et, à l'ouverture, la fiche-matière professionnelle complète. */
export function FicheElementRow({ element }: { element: MedFicheElementJson }) {
  const [ouvert, setOuvert] = useState(false);
  const mono = element.monographie ? monographieDeElement(element) : null;
  return (
    <div>
      <div className="rounded-lg border border-[#e7e2d8] bg-[#fbfaf6] px-2 py-1.5">
        <div className="flex flex-wrap items-center gap-2">
          {element.picto ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={element.picto}
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 rounded-full bg-white object-contain ring-1 ring-[#e7e2d8]"
              draggable={false}
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8eefb] text-xs font-bold text-[#1e3a8a]">
              {element.nom.charAt(0)}
            </span>
          )}
          <p className="text-xs font-semibold text-[#1e1b4b]">
            {element.nom}
            {element.kemit ? (
              <span className="font-normal italic text-[#6b7280]"> ({element.kemit})</span>
            ) : null}
          </p>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              ROLE_CLASSES[element.role] ?? "bg-[#6b7280] text-white"
            }`}
          >
            {element.role}
          </span>
          {element.quantite ? (
            <span className="rounded-full border border-[#e0d6bd] bg-[#fbf6e9] px-1.5 py-0.5 text-[10px] font-semibold text-[#8a6d1f]">
              {element.quantite}
            </span>
          ) : null}
          {mono ? (
            <button
              type="button"
              onClick={() => setOuvert((courant) => !courant)}
              className="ml-auto flex items-center gap-1 rounded-full border border-[#c9a227]/50 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#8a6d1f] hover:bg-[#fbf6e9]"
            >
              {ouvert ? (
                <>
                  <ChevronUp className="h-3 w-3" /> Replier la fiche
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" /> Fiche complète
                </>
              )}
            </button>
          ) : null}
        </div>
        <p className="mt-1 text-[11px] leading-snug text-[#6b7280]">{element.note}</p>
      </div>
      {ouvert && mono ? <FicheMatiere mono={mono} /> : null}
    </div>
  );
}

/** Carte complète d'une fiche de prescription : éléments retenus (chacun avec
 * sa fiche-matière), mode de composition pas à pas, mode de prise explicite,
 * précautions. Un même rendu pour la lecture, l'aperçu et l'archive. */
export function MedFicheBlock({ fiche }: { fiche: MedFicheJson }) {
  return (
    <div className="rounded-lg border border-[#d6d3c9] bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#1e1b4b]">
          {fiche.code} — {fiche.indication}
        </p>
        <span className="text-xs text-[#6b7280]">{fiche.source}</span>
      </div>
      <p className="mt-1 text-[11px] italic leading-snug text-[#8a6d1f]">{MED_FICHE_PUBLIC}</p>
      {fiche.elements?.length ? (
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a6d1f]">
            Composition du remède — éléments retenus, chacun avec sa fiche
          </p>
          <div className="mt-1.5 space-y-1.5">
            {fiche.elements.map((el, index) => (
              <div key={`${fiche.code}-${el.key}-${index}`}>
                {el.groupe &&
                (index === 0 || fiche.elements![index - 1].groupe !== el.groupe) ? (
                  <p className="mb-1 mt-1.5 text-[11px] font-bold text-[#2f5d3a]">
                    {el.groupe}
                  </p>
                ) : null}
                <FicheElementRow element={el} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-1 text-sm text-[#374151]">{fiche.composition}</p>
      )}
      {fiche.modeComposition?.length ? (
        <div className="mt-2.5 rounded-md bg-[#fbf6e9] px-2.5 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a6d1f]">
            Mode de composition — pas à pas
          </p>
          <ol className="mt-1 space-y-0.5">
            {fiche.modeComposition.map((pas, index) => (
              <li key={index} className="text-xs leading-snug text-[#374151]">
                <span className="font-semibold text-[#1e1b4b]">{index + 1}. </span>
                {pas}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="mt-1.5 text-xs text-[#6b7280]">{fiche.preparation}</p>
      )}
      {fiche.modePrise ? (
        <div className="mt-2.5 grid gap-x-4 gap-y-1 rounded-md border border-[#9fc7a8]/50 bg-[#f2faf4] px-2.5 py-2 sm:grid-cols-2">
          <p className="text-xs text-[#1f2937]">
            <span className="font-semibold text-[#2f5d3a]">Voie : </span>
            {fiche.modePrise.voie}
          </p>
          <p className="text-xs text-[#1f2937]">
            <span className="font-semibold text-[#2f5d3a]">Dose par prise : </span>
            {fiche.modePrise.dose}
          </p>
          <p className="text-xs text-[#1f2937]">
            <span className="font-semibold text-[#2f5d3a]">Fréquence : </span>
            {fiche.modePrise.frequence}
          </p>
          {fiche.modePrise.moment ? (
            <p className="text-xs text-[#1f2937]">
              <span className="font-semibold text-[#2f5d3a]">Moment : </span>
              {fiche.modePrise.moment}
            </p>
          ) : null}
          <p className="text-xs text-[#1f2937]">
            <span className="font-semibold text-[#2f5d3a]">Durée : </span>
            {fiche.modePrise.duree}
          </p>
          {fiche.modePrise.remarque ? (
            <p className="text-xs leading-relaxed text-[#1f2937] sm:col-span-2">
              <span className="font-semibold text-[#2f5d3a]">Remarque : </span>
              {fiche.modePrise.remarque}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="mt-1.5 text-xs text-[#6b7280]">
          {fiche.administration} Durée : {fiche.duree}
        </p>
      )}
      {fiche.precautions ? (
        <p className="mt-1 rounded-md bg-[#fdf1e7] px-2 py-1 text-xs leading-relaxed text-[#9a3412]">
          Précautions : {fiche.precautions}
        </p>
      ) : null}
    </div>
  );
}
