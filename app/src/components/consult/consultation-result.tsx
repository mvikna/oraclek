"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, FileText, Save, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { PdfButton } from "@/components/ui/pdf-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { saveConsultationAction } from "@/app/(app)/consult/[group]/actions";
import type { Analysis, ConsultationInput } from "@/lib/consultation";
import type { DreamMotif } from "@/lib/engines/oniromancie";
import { DreamMotifCard } from "@/components/consult/config-visuals";
import {
  AutoConsultationMention,
  AutoConsultationPrescriptionMention,
} from "@/components/auto-consultation/auto-consultation-mention";
import {
  MedFicheBlock,
  type MedFicheJson,
} from "@/components/consult/med-fiche";
import { ACTIVITE_PICTOS, DECANS, MOON_PICTOS, momentNaissancePlain, statutNaissancePlain, statutTitrePlain, type Rituel } from "@/lib/engines/stellometrie";
import type { RiteStep } from "@/lib/engines/onirometrie";
import { statusLabel } from "@/lib/utils";
import { systemLabel } from "@/lib/constants";

const LABELS: Record<string, string> = {
  codeDroite: "Code binaire droite",
  codeGauche: "Code binaire gauche",
  signature: "Signature",
  identifiantStructurel: "Identifiant structurel",
  categorie: "Catégorie",
  nombreSignatures: "Nombre de signatures possibles",
  nomTraditionnel: "Nom traditionnel",
  categorieTraditionnelle: "Catégorie traditionnelle",
  composants: "Composants traditionnels",
  conventionLecture: "Convention de lecture",
  system: "Système",
  openCount: "Cauris ouverts",
  closedCount: "Cauris fermés",
  name: "Nom du résultat",
  sourceForm: "Forme source",
  dateGregorienne: "Date de naissance (grégorienne)",
  jourDuCycle: "Jour du cycle (1-365)",
  moisEgyptien: "Mois égyptien",
  decada: "Décade",
  positionCivile: "Position civile",
  cleReferentiel: "Clé de référentiel",
  jourEpagomene: "Jour épagomène",
  convention: "Convention",
  favorables: "Motifs favorables",
  defavorables: "Motifs défavorables",
  volume: "Volume",
  masse: "Masse",
  seked: "Seked",
  angle: "Angle de face",
  conversion: "Conversion",
  stabilite: "Stabilité",
  luminosite: "Luminosité",
  base: "Base",
  hauteur: "Hauteur",
  top: "Sommet",
  longueur: "Longueur",
  largeur: "Largeur",
  epaisseur: "Épaisseur",
  pente: "Pente relevée",
  assise: "Assise (tiers central)",
};

const VISUAL_KEYS = [
  "motifs",
  "status",
  "note",
  "sourceProfile",
  "statutNomenclature",
  "classe",
  "symbols",
  "decan",
  "triade",
  "phase",
  "indiceJour",
  "statut",
  "orientation",
  "indice",
  "favorables",
  "defavorables",
  "neutres",
  "verdictGlobal",
  "fiches",
  "cases",
  "general",
  "saison",
  "posologie",
  "affections",
  "rites",
  "usage",
];

/* Pas de prescription rituelle ou physique iconographié (Onirométrie,
   Médicométrie, Archimétrie) — chaque pas porte son image-icône. */
type RiteStepJson = RiteStep;

/* Résumé oniroscopique réutilisé par les quatre objectifs de l'Onirométrie :
   ce qu'est le songe et son orientation — en mots, sans indice ni comptage
   technique (les nombres restent calculés dans la structure du résultat). */
type OniroClasseJson = { label: string; origine: string; statut: string; traitement: string; lisible?: string };

const ORIENTATION_CLAIRE: Record<string, string> = {
  "entièrement favorable": "très favorable",
  "favorable modérée": "plutôt favorable",
  neutre: "ni favorable ni défavorable",
  "défavorable modérée": "plutôt défavorable",
  "entièrement défavorable": "très défavorable",
  "aucun symbole sélectionné": "à compléter — aucun symbole coché",
};

function orientationDite(orientation: string): string {
  return ORIENTATION_CLAIRE[orientation] ?? orientation;
}

/* Rang des verdicts Médicométrie : le cas le plus sévère conduit le rite,
   comme dans la prescription. */
const RANG_VERDICT: Record<string, number> = { A1: 0, A2: 1, A3: 2 };

/* Carte résultat commune aux quatre services, calquée sur celle de la
   Stellométrie : carte ivoire à filet d'or, picto 56 px, libellé or en
   majuscules et phrase complète en gras. */
function ResultCard({
  picto,
  label,
  phrase,
  children,
}: {
  picto?: string | null;
  label: string;
  phrase?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#c9a227]/40 bg-[#fffaf0] p-3">
      <div className="flex items-center gap-3">
        {picto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={picto}
            alt=""
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
            draggable={false}
          />
        ) : null}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#a87926]">{label}</p>
          {phrase ? <p className="mt-1 text-sm font-semibold text-[#1e1b4b]">{phrase}</p> : null}
        </div>
      </div>
      {children}
    </div>
  );
}

function OniroSummary({
  classe,
  orientation,
}: {
  classe: OniroClasseJson;
  orientation: string;
}) {
  const dite = orientationDite(orientation);
  /* Picto de l'orientation : le visage du verdict, comme pour la Stellométrie. */
  const pictoOrientation = dite.startsWith("à compléter")
    ? "/img/pictos/sys_oniromancie.png"
    : dite.includes("favorable") && !dite.includes("défavorable")
      ? "/img/pictos/stello_verdict_favorable.png"
      : dite.includes("défavorable") && !dite.includes("favorable")
        ? "/img/pictos/stello_verdict_defavorable.png"
        : "/img/pictos/reve_balance.png";
  return (
    <div className="space-y-3">
      <ResultCard
        picto="/img/pictos/sys_oniromancie.png"
        label="Votre songe"
        phrase={classe.lisible ?? `${classe.origine} — ${classe.statut}.`}
      />
      <ResultCard
        picto={pictoOrientation}
        label="Orientation"
        phrase={
          dite.startsWith("à compléter") ? (
            dite
          ) : (
            <>
              Dans l&apos;ensemble, votre songe est <strong>{dite}</strong>.
            </>
          )
        }
      />
    </div>
  );
}

/* Table des symboles cochés — partagée par les quatre objectifs de l'Onirométrie :
   chaque image avec ce qu'elle dit au client et ce qu'il y a à faire. */
type SymboleJson = {
  no: number;
  label: string;
  family: string;
  force: string;
  sens?: string;
  geste?: string;
  polarity: number;
  action: string;
  picto?: string;
};

function SymbolesTable({
  symbols,
  autoConsultation = false,
}: {
  symbols: SymboleJson[];
  autoConsultation?: boolean;
}) {
  if (!symbols.length) return null;
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#a87926]">
        Les images de votre songe
      </p>
      <div className="overflow-x-auto rounded-xl border border-[#e7e2d8]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#fbfaf6] text-[10px] uppercase tracking-wide text-[#6b7280]">
            <tr>
              <th className="px-3 py-2">Image</th>
              <th className="px-3 py-2">Ce qu&apos;elle dit pour vous</th>
              {!autoConsultation ? <th className="px-3 py-2">Ce qu&apos;il y a à faire</th> : null}
            </tr>
          </thead>
          <tbody>
            {symbols.map((symbol) => (
              <tr key={symbol.no} className="border-t border-[#eee9df] align-top">
                <td className="px-3 py-2 font-medium text-[#1e1b4b]">
                  {symbol.picto ? (
                    <span className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={symbol.picto}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                        draggable={false}
                      />
                      {symbol.label}
                    </span>
                  ) : (
                    symbol.label
                  )}
                </td>
                <td className="px-3 py-2 text-[#374151]">{symbol.sens ?? symbol.force}</td>
                {!autoConsultation ? (
                  <td className="px-3 py-2 text-[#374151]">{symbol.geste ?? (symbol.polarity > 0 ? "À entretenir." : symbol.polarity < 0 ? "À corriger." : "À remercier.")}</td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* Prescription rituelle, pas à pas : chaque pas porte son image-icône. */
function RitesCard({ titre, pas }: { titre: string; pas: RiteStepJson[] }) {
  if (!pas.length) return null;
  return (
    <ResultCard label={titre}>
      <div className="mt-3 space-y-2.5">
        {pas.map((etape, index) => (
          <div key={`${etape.label}-${index}`} className="flex items-start gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={etape.picto}
              alt=""
              width={30}
              height={30}
              className="mt-0.5 h-[30px] w-[30px] shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
              draggable={false}
            />
            <p className="text-xs leading-relaxed text-[#374151]">
              <span className="font-semibold text-[#1e1b4b]">
                {index + 1}. {etape.label}.{" "}
              </span>
              {etape.texte}
            </p>
          </div>
        ))}
      </div>
    </ResultCard>
  );
}

/* Carte d'un jour pesé au calendrier (Onirométrie, Archimétrie) : décan,
   lune, statut du jour — au format des cartes de la Stellométrie. */
function JourCard({
  titre,
  jour,
}: {
  titre: string;
  jour: { dateIso: string; decanNom: string; picto: string; statut: string; lune?: string; note: string };
}) {
  return (
    <ResultCard
      picto={jour.picto}
      label={titre}
      phrase={
        <span className="capitalize">
          {new Intl.DateTimeFormat("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(`${jour.dateIso}T12:00:00Z`))}
        </span>
      }
    >
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#6b7280]">
        {jour.lune ? (
          <span className="inline-flex items-center gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lunePictoDeLabel(jour.lune)}
              alt=""
              width={18}
              height={18}
              className="h-[18px] w-[18px] rounded-full bg-white object-contain"
              draggable={false}
            />
            {jour.lune}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/img/pictos/jour_${jour.statut === "faste" ? "faste" : jour.statut === "funeste" ? "funeste" : "nevralgique"}.png`}
            alt=""
            width={18}
            height={18}
            className="h-[18px] w-[18px] rounded-full bg-white object-contain"
            draggable={false}
          />
          {statutTitrePlain(jour.statut)}
        </span>
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[#374151]">{jour.note}</p>
    </ResultCard>
  );
}


/* ————— Types du rendu Médicométrie (cas, examens adaptés, verdict, fiches) —————
 * Le type de la fiche (MedFicheJson, avec ses éléments et monographies) vient
 * du composant partagé med-fiche.tsx. */
type MedCaseJson = {
  key: string;
  label: string;
  kemit: string;
  domainLabel: string;
  picto: string;
  source: string;
  description: string;
  examen: { label: string; kemit: string; poids: string }[];
  gravite: { label: string; poids: string }[];
  score: string;
  dScore: string;
  verdict: { key: string; label: string; formule: string; seuil: string; conduite: string; picto: string };
  incertain: boolean;
  fiches: MedFicheJson[];
  variantes: string[];
  geste: string;
  amulette: { label: string; matiere: string; fonction: string; picto: string } | null;
  incantation: string;
};
type MedicoJson = {
  cases: MedCaseJson[];
  general: { label: string; kemit: string }[];
  saison: { label: string; note: string; picto: string } | null;
  posologie: { label: string; note: string } | null;
  motif: string;
  affections: string[];
  verdictGlobal: { key: string; label: string; formule: string; seuil: string; conduite: string; picto: string };
  fiches: MedFicheJson[];
  pharmacopee?: PhPlanteJson[];
  pharmacopeeSource?: string;
  alertesPosologie?: string[];
};
type PhPlanteJson = {
  key: string;
  nom: string;
  latin: string;
  origine: string;
  partie: string;
  niveau: string;
  actions: string;
  indications: string;
  usage: string;
  pratique: string;
  precautions: string;
  retenir: string;
  pharaonique: boolean;
  attestation: string;
  fichesPharaoniques: string[];
  recette: string;
};

/* Couleur du badge de rôle d'un élément du remède : voir ROLE_CLASSES dans
 * med-fiche.tsx (composant partagé de la prescription). */

function formatValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(" · ");
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

/* ————— Périodes de vie (Papyrus de Tanis) et rite gardien (Stellométrie) ————— */
type PeriodeVieJson = {
  index: number;
  ageDebut: number;
  ageFin: number;
  decanNo: number;
  decanNom: string;
  entite: string;
  influenceTexte: string;
  vieTexte: string;
  triadePlain: string;
  picto: string;
  triadeNom: string;
  triadeDomaine: string;
  actuelle: boolean;
};

const DEROULEMENT_LABELS: Record<string, string> = {
  bon: "S'est déroulé comme espéré",
  contrarie: "S'est déroulé contrarié ou a mal tourné",
  mixte: "S'est déroulé en partie bien, en partie non",
  inconnu: "Lecture à froid, déroulement non dit",
};

function lunePictoDeLabel(lune: string): string {
  if (lune.includes("croissante")) return MOON_PICTOS.croissant;
  if (lune.includes("premier quartier")) return MOON_PICTOS["premier quartier"];
  if (lune.includes("pleine")) return MOON_PICTOS["pleine lune"];
  return MOON_PICTOS.déclin;
}

/** Icône ronde à côté d'un libellé du rite. */
function RituelItem({ picto, label, texte }: { picto: string; label: string; texte: string }) {
  return (
    <div className="flex items-start gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={picto}
        alt=""
        width={30}
        height={30}
        className="mt-0.5 h-[30px] w-[30px] shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
        draggable={false}
      />
      <p className="text-xs leading-relaxed text-[#374151]">
        <span className="font-semibold text-[#1e1b4b]">{label} : </span>
        {texte}
      </p>
    </div>
  );
}

/** Prescription rituelle complète de la Stellométrie : offrande, encens,
    moment, gestes, couleur, amulette et parole efficace — tout avec icônes. */
function RituelCard({
  rituel,
  titre,
  nom,
  formule,
  sansSource,
}: {
  rituel: Rituel;
  titre?: string;
  /** Nom du rite affiché à la place du titre savant (sans l'entité). */
  nom?: string;
  /** Parole du rite dite simplement (sans nom d'entité). */
  formule?: string;
  sansSource?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#c9a227]/40 bg-[#fffaf0] p-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={rituel.picto}
          alt=""
          width={48}
          height={48}
          className="h-12 w-12 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
          draggable={false}
        />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#a87926]">
            {titre ?? "Prescription rituelle — le rite de l'entité gardienne"}
          </p>
          <p className="text-sm font-semibold text-[#1e1b4b]">{nom ?? rituel.titre}</p>
        </div>
      </div>
      {sansSource ? null : <p className="mt-1 text-xs italic text-[#6b7280]">{rituel.domaine}.</p>}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <RituelItem picto="/img/pictos/rit_offrande.png" label="Offrande" texte={rituel.offrande} />
        <RituelItem picto="/img/pictos/rit_encens.png" label="Encens" texte={rituel.encens} />
        <RituelItem picto="/img/pictos/rit_lampe.png" label="Moment" texte={rituel.moment} />
        <RituelItem picto="/img/pictos/rit_natte.png" label="Gestes" texte={rituel.gestes} />
        <RituelItem picto="/img/pictos/rit_couleur.png" label="Couleur" texte={rituel.couleur} />
        <div className="flex items-start gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rituel.amulette.picto}
            alt=""
            width={30}
            height={30}
            className="mt-0.5 h-[30px] w-[30px] shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
            draggable={false}
          />
          <p className="text-xs leading-relaxed text-[#374151]">
            <span className="font-semibold text-[#1e1b4b]">Amulette : </span>
            {rituel.amulette.label} ({rituel.amulette.matiere}) : {rituel.amulette.fonction}.
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#c9a227]/30 bg-white p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/pictos/rit_incantation.png"
          alt=""
          width={30}
          height={30}
          className="mt-0.5 h-[30px] w-[30px] shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
          draggable={false}
        />
        <p className="text-xs italic leading-relaxed text-[#374151]">{formule ?? rituel.incantation}</p>
      </div>
      {sansSource ? null : <p className="mt-2 text-[10px] text-[#6b7280]">Source : {rituel.source}</p>}
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  label,
  hint,
  tone,
}: {
  icon: typeof Search;
  label: string;
  hint: string;
  tone: "blue" | "green" | "amber" | "slate";
}) {
  const tones = {
    blue: "bg-[#e8eefb] text-[#1e3a8a]",
    green: "bg-[#e8f5ee] text-[#166534]",
    amber: "bg-[#fff7e6] text-[#92400e]",
    slate: "bg-[#f3f4f6] text-[#374151]",
  };
  return (
    <div className="flex items-start gap-3 border-b border-[#eee9df] pb-3">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h3 className="font-serif text-lg font-semibold leading-tight text-[#1e1b4b]">{label}</h3>
        <p className="mt-0.5 text-xs text-[#6b7280]">{hint}</p>
      </div>
    </div>
  );
}

const EVENEMENT_LABELS: Record<string, string> = {
  aucun: "Aucun événement particulier",
  favorable: "Conjonction favorable observée",
  defavorable: "Éclipse ou conjonction défavorable",
};

export function ConsultationResult({
  analysis,
  consultationId,
  clientName,
  input,
  onBack,
  autoConsultation = false,
}: {
  analysis: Analysis;
  consultationId: number;
  clientName: string;
  input: ConsultationInput;
  onBack: () => void;
  autoConsultation?: boolean;
}) {
  /* Le conseil d'action et les trois autres usages de la Stellométrie possèdent
     leurs propres blocs : le détail brut reste masqué. */
  const entries = Object.entries(analysis.result ?? {}).filter(
    ([key]) => !VISUAL_KEYS.includes(key) && !analysis.result?.usage,
  );
  const isEngineKind = ["stellometrie", "onirometrie", "medicometrie", "archimetrie"].includes(
    analysis.kind,
  );

  const motifs = Array.isArray(analysis.result?.motifs)
    ? (analysis.result?.motifs as DreamMotif[])
    : null;

  const oniro =
    analysis.kind === "onirometrie" && analysis.result && !analysis.result.usage
      ? (analysis.result as {
          classe: { label: string; origine: string; statut: string; traitement: string };
          symbols: { no: number; label: string; family: string; force: string; polarity: number; action: string; picto?: string }[];
          orientation: string;
          indice: number;
          favorables: number;
          defavorables: number;
          neutres: number;
          rites?: RiteStepJson[];
        })
      : null;

  /* Deuxième objectif de l'Onirométrie : la relecture d'un songe ancien. */
  const oniroAncien =
    analysis.kind === "onirometrie" && analysis.result && analysis.result.usage === "ancien"
      ? (analysis.result as {
          dateSonge: string;
          suites: string;
          suitesLabel: string;
          cielNuit: { decanNom: string; entite: string; picto: string; statut: string; note: string } | null;
          classe: OniroClasseJson;
          orientation: string;
          indice: number;
          favorables: number;
          defavorables: number;
          neutres: number;
          symbols: SymboleJson[];
          verdict: { key: string; label: string; picto: string; phrase: string };
          rites: RiteStepJson[];
        })
      : null;

  /* Troisième objectif : le songe présage d'une action projetée. */
  const oniroAction =
    analysis.kind === "onirometrie" && analysis.result && analysis.result.usage === "action"
      ? (analysis.result as {
          activite: { key: string; label: string };
          dateDebut: string;
          dateFin: string;
          classe: OniroClasseJson;
          orientation: string;
          indice: number;
          favorables: number;
          defavorables: number;
          neutres: number;
          symbols: SymboleJson[];
          verdict: "aller" | "conditionne" | "differe";
          verdictLabel: string;
          verdictPicto: string;
          jours: { dateIso: string; decanNom: string; picto: string; statut: string; lune: string; note: string }[];
          jourRecommande: { dateIso: string; decanNom: string; picto: string; statut: string; lune: string; note: string } | null;
          rites: RiteStepJson[];
        })
      : null;

  /* Quatrième objectif : la question posée au songe par incubation. */
  const oniroDemande =
    analysis.kind === "onirometrie" && analysis.result && analysis.result.usage === "question"
      ? (analysis.result as {
          theme: { key: string; label: string; picto: string; note: string };
          question: string;
          classe: OniroClasseJson;
          orientation: string;
          indice: number;
          favorables: number;
          defavorables: number;
          neutres: number;
          symbols: SymboleJson[];
          verdict: "favorable" | "conditionne" | "defavorable" | "attente";
          verdictLabel: string;
          verdictPicto: string;
          reponse: string;
          jourRetour: { dateIso: string; decanNom: string; picto: string; statut: string; note: string } | null;
          rites: RiteStepJson[];
        })
      : null;

  /* Les symboles cochés, quel que soit l'objectif de l'Onirométrie. */
  const symbolesLus =
    oniro?.symbols ?? oniroAncien?.symbols ?? oniroAction?.symbols ?? oniroDemande?.symbols ?? null;
  /* Premier usage de la Stellométrie : le chemin de vie (décan, triade, lune,
     statut, périodes de vie et rite gardien). */
  const stello =
    analysis.kind === "stellometrie" && analysis.result && analysis.result.decan
      ? (analysis.result as {
          decan: { no: number; nom: string; entite: string; periode: string; influence: number; influenceTexte: string; plain: string; picto: string };
          triade: { k: number; nom: string; domaine: string; plain: string } | null;
          phase: { age: number; zone: string; IL: number };
          statut: string;
          epagomeneNaissance: string | null;
          age: number | null;
          periodes: PeriodeVieJson[];
          periodeActuelle: PeriodeVieJson | null;
          periodeNote: string;
          rituel: Rituel;
        })
      : null;

  /* Picto de la saison de naissance : le premier décan de la triade. */
  const saisonPicto = stello
    ? stello.triade
      ? (DECANS[(stello.triade.k - 1) * 3]?.picto ?? stello.decan.picto)
      : stello.decan.picto
    : null;

  /* Second usage de la Stellométrie : le conseil d'action. */
  const conseil =
    analysis.kind === "stellometrie" && analysis.result && analysis.result.usage === "conseil"
      ? (analysis.result as {
          activite: { key: string; label: string };
          dateConsultation: string;
          dateDebut: string;
          dateFin: string;
          decanNaissance: { no: number; nom: string; entite: string; influenceTexte: string; plain: string; picto: string } | null;
          epagomeneNaissance: string | null;
          triadeNaissance: { nom: string; domaine: string } | null;
          statutConsultation: { decanNom: string; decanPicto: string | null; statut: string; note: string };
          verdict: "favorable" | "conditionne" | "defavorable";
          verdictLabel: string;
          verdictPicto: string;
          jours: {
            dateIso: string;
            decanNom: string;
            decanNo: number | null;
            entite: string;
            influenceTexte: string;
            picto: string;
            statut: string;
            lune: string;
            note: string;
          }[];
          jourRecommande: {
            dateIso: string;
            decanNom: string;
            entite: string;
            picto: string;
            statut: string;
            lune: string;
            note: string;
          } | null;
          joursSecondaires: { dateIso: string; statut: string }[];
          reportePorteur: boolean;
          jourReporte: {
            dateIso: string;
            decanNom: string;
            entite: string;
            picto: string;
            statut: string;
            note: string;
          } | null;
          rituel: Rituel | null;
        })
      : null;

  /* Troisième usage : la consultation sur un événement passé. */
  const evenement =
    analysis.kind === "stellometrie" && analysis.result && analysis.result.usage === "evenement"
      ? (analysis.result as {
          dateEvenement: string;
          dateFin: string;
          activite: { key: string; label: string; picto: string } | null;
          deroulement: string;
          decanJour: { no: number; nom: string; entite: string; influenceTexte: string; plain: string; picto: string } | null;
          epagomeneJour: string | null;
          triadeJour: { nom: string; domaine: string } | null;
          lune: string;
          lunePicto: string;
          statut: string;
          statutPicto: string;
          affinite: number;
          affinitePhrase: string;
          verdict: "porte" | "contrarie" | "partage";
          verdictLabel: string;
          verdictPicto: string;
          rituel: Rituel;
          jourRetour: {
            dateIso: string;
            decanNom: string;
            entite: string;
            picto: string;
            statut: string;
            lune: string;
            note: string;
          } | null;
        })
      : null;

  /* Quatrième usage : la consultation divinatoire générale. */
  const demande =
    analysis.kind === "stellometrie" && analysis.result && analysis.result.usage === "question"
      ? (analysis.result as {
          theme: { key: string; label: string; picto: string };
          question: string;
          dateConsultation: string;
          decanNaissance: { no: number; nom: string; entite: string; influenceTexte: string; plain: string; picto: string } | null;
          epagomeneNaissance: string | null;
          decanJour: { no: number; nom: string; entite: string; influenceTexte: string; plain: string; picto: string } | null;
          epagomeneJour: string | null;
          triadeJour: { nom: string; domaine: string } | null;
          lune: string;
          lunePicto: string;
          statut: string;
          statutPicto: string;
          affinite: number;
          affinitePhrase: string;
          verdict: "favorable" | "conditionne" | "defavorable";
          verdictLabel: string;
          verdictPicto: string;
          reponse: string;
          rituel: Rituel;
          jourRetour: {
            dateIso: string;
            decanNom: string;
            entite: string;
            picto: string;
            statut: string;
            lune: string;
            note: string;
          } | null;
        })
      : null;

  /* Rite gardien des trois autres usages de la Stellométrie (le chemin de vie
     affiche le sien dans sa section, pour éviter le doublon). */
  const rituelStelloAutre =
    (conseil?.rituel ?? evenement?.rituel ?? demande?.rituel) as Rituel | null;

  const formatLong = (iso: string) =>
    new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${iso}T12:00:00Z`));

  const medico =
    analysis.kind === "medicometrie" && analysis.result && analysis.result.verdictGlobal
      ? (analysis.result as MedicoJson)
      : null;

  /* Deuxième objectif de la Médicométrie : la relecture d'une maladie révolue
     (la lecture classique est embarquée : cas, verdicts et fiches se relisent). */
  const medPasse =
    analysis.kind === "medicometrie" && analysis.result && analysis.result.usage === "passe"
      ? (analysis.result as MedicoJson & {
          dateDebut: string;
          dateFin: string;
          suites: string;
          suitesLabel: string;
          verdictPasse: { key: string; label: string; picto: string; phrase: string };
          rites: RiteStepJson[];
          rituel: Rituel | null;
        })
      : null;

  /* Troisième objectif : la consultation de prévention — aucun diagnostic. */
  const medPrevention =
    analysis.kind === "medicometrie" && analysis.result && analysis.result.usage === "prevention"
      ? (analysis.result as {
          saison: { label: string; note: string; picto: string };
          risques: { label: string; texte: string; picto: string }[];
          mesures: { label: string; texte: string; picto: string }[];
          amulette: { label: string; matiere: string; fonction: string; picto: string };
          rites: RiteStepJson[];
          rituel: Rituel | null;
        })
      : null;

  /* Quatrième objectif : le suivi d'un traitement. */
  const medSuivi =
    analysis.kind === "medicometrie" && analysis.result && analysis.result.usage === "suivi"
      ? (analysis.result as MedicoJson & {
          conforme: string;
          conformeLabel: string;
          effets: string;
          effetsLabel: string;
          verdictSuivi: { key: string; label: string; picto: string; phrase: string };
          rites: RiteStepJson[];
          rituel: Rituel | null;
        })
      : null;

  /* Les trois nouveaux objectifs de l'Archimétrie (le conseil de construction
     conserve son rendu générique). */
  const archiCalendrier =
    analysis.kind === "archimetrie" && analysis.result && analysis.result.usage === "calendrier"
      ? (analysis.result as {
          travaux: { key: string; label: string; note: string; saisonIdeale: string; saisonLabel: string };
          dateDebut: string;
          dateFin: string;
          saisonVisee: { key: string; label: string; note: string; picto: string };
          verdict: "favorable" | "conditionne" | "defavorable";
          verdictLabel: string;
          verdictPicto: string;
          jours: { dateIso: string; decanNom: string; picto: string; statut: string; saisonLabel: string; note: string }[];
          jourRecommande: { dateIso: string; decanNom: string; picto: string; statut: string; saisonLabel: string; note: string } | null;
          jourReporte: { dateIso: string; decanNom: string; picto: string; statut: string; saisonLabel: string; note: string } | null;
          rites: RiteStepJson[];
          rituel: Rituel | null;
        })
      : null;

  const archiExistant =
    analysis.kind === "archimetrie" && analysis.result && analysis.result.usage === "existant"
      ? (analysis.result as {
          type: { key: string; label: string; picto: string };
          materiau: { key: string; label: string; picto: string; sigma: string };
          values: Record<string, string>;
          verdict: "stable" | "a_verifier" | "renversement";
          verdictLabel: string;
          verdictPicto: string;
          mesures: { label: string; texte: string; picto: string }[];
          rites: RiteStepJson[];
          rituel: Rituel | null;
        })
      : null;

  /* Le conseil de construction : le client décrit, le système trace — les
     cotes arrivent en mètres avec la mesure du cordeau entre parenthèses. */
  const archiConstruction =
    analysis.kind === "archimetrie" && analysis.result && analysis.result.usage === "construction"
      ? (analysis.result as {
          type: { key: string; label: string; picto: string };
          intention: { key: string; label: string; note: string };
          materiau: { key: string; label: string; picto: string; sigma: string; usage: string };
          lumiere: { key: string; label: string; note: string } | null;
          cotes: { key: string; label: string; moderne: string; pharaonique: string }[];
          volume: { moderne: string; pharaonique: string } | null;
          masse: string | null;
          pente: string | null;
          assise: string | null;
          eclairement: string | null;
        })
      : null;

  const archiFondation =
    analysis.kind === "archimetrie" && analysis.result && analysis.result.usage === "fondation"
      ? (analysis.result as {
          type: { key: string; label: string; picto: string };
          materiau: { key: string; label: string; picto: string };
          dateRite: string | null;
          jourRite: { dateIso: string; decanNom: string; picto: string; statut: string; saisonLabel: string; note: string } | null;
          etapes: { picto: string; label: string; texte: string }[];
          rituel: Rituel | null;
        })
      : null;

  /* Prescription et rites : volet rituel des objectifs Médicométrie et
     Archimétrie — le pas à pas, puis le rite gardien. */
  const medRites = medPasse?.rites ?? medPrevention?.rites ?? medSuivi?.rites ?? [];
  const archiRites = archiCalendrier?.rites ?? archiExistant?.rites ?? [];
  const ritesPrescrits = medRites.length ? medRites : archiRites;
  const riteGardien =
    (medPasse?.rituel ??
      medPrevention?.rituel ??
      medSuivi?.rituel ??
      archiCalendrier?.rituel ??
      archiExistant?.rituel ??
      archiFondation?.rituel) as Rituel | null;
  /* Le cas le plus sévère conduit le rite, comme dans la prescription. */
  const medDirecteur = medico
    ? ([...medico.cases]
        .filter((cas) => !cas.incertain)
        .sort(
          (a, b) => (RANG_VERDICT[b.verdict.key] ?? 0) - (RANG_VERDICT[a.verdict.key] ?? 0),
        )[0] ??
      medico.cases[0] ??
      null)
    : null;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a87926]">
            Résultat de l&apos;analyse
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#1e1b4b]">
            {analysis.title}
          </h1>
          <p className="mt-2 text-sm text-[#6b7280]">
            {systemLabel(input.system)} · {clientName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" /> Retour au formulaire
          </Button>
          <Link
            href={autoConsultation ? "/auto-consultation" : "/consult"}
            className={buttonVariants("secondary")}
          >
            {autoConsultation ? "Nouvelle Auto-Consultation" : "Nouvelle consultation"}
          </Link>
        </div>
      </div>

      {autoConsultation ? <AutoConsultationMention /> : null}

      <Card>
        <CardHeader>
          <CardTitle>{analysis.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* ————— SIGNES OBSERVÉS ————— */}
          {analysis.kind === "oniromancie" || isEngineKind ? (
          <section className="space-y-4">
            <SectionTitle
              icon={Eye}
              label="Signes observés"
              hint="Ce qui a été relevé, posé tel quel : les signes avant la lecture."
              tone="slate"
            />

            {motifs ? (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#a87926]">
                  Motifs identifiés dans le récit
                </p>
                <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {motifs.map((motif) => (
                    <DreamMotifCard key={motif.key} motif={motif} />
                  ))}
                </div>
              </div>
            ) : null}

            {/* Les quatre objectifs de l'Onirométrie partagent la table des symboles. */}
            {symbolesLus ? <SymbolesTable symbols={symbolesLus} autoConsultation={autoConsultation} /> : null}

            {conseil ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Activité visée</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {ACTIVITE_PICTOS[conseil.activite.key] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ACTIVITE_PICTOS[conseil.activite.key]}
                        alt=""
                        width={30}
                        height={30}
                        className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                        draggable={false}
                      />
                    ) : null}
                    {conseil.activite.label}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Date(s) visée(s)</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {conseil.dateDebut === conseil.dateFin
                      ? formatLong(conseil.dateDebut)
                      : `du ${formatLong(conseil.dateDebut)} au ${formatLong(conseil.dateFin)}`}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Date de la consultation</dt>
                  <dd className="font-medium text-[#1e1b4b]">{formatLong(conseil.dateConsultation)}</dd>
                </div>
                <div className="flex flex-col gap-0.5 sm:col-span-2">
                  <dt className="text-xs font-medium text-[#6b7280]">Ce que votre naissance porte</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {conseil.decanNaissance
                      ? conseil.decanNaissance.plain
                      : "Un jour à part, hors des trente-six temps de l'année."}
                  </dd>
                </div>
              </dl>
            ) : null}

            {evenement ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5 sm:col-span-2">
                  <dt className="text-xs font-medium text-[#6b7280]">Nature de l&apos;événement consulté</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {evenement.activite ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={evenement.activite.picto}
                          alt=""
                          width={30}
                          height={30}
                          className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                          draggable={false}
                        />
                        {evenement.activite.label}
                      </>
                    ) : (
                      "Sans préciser la nature"
                    )}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Date de l&apos;événement</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {evenement.dateEvenement === evenement.dateFin
                      ? formatLong(evenement.dateEvenement)
                      : `du ${formatLong(evenement.dateEvenement)} au ${formatLong(evenement.dateFin)}`}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Déroulement</dt>
                  <dd className="font-medium text-[#1e1b4b]">{DEROULEMENT_LABELS[evenement.deroulement] ?? "—"}</dd>
                </div>
              </dl>
            ) : null}

            {demande ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5 sm:col-span-2">
                  <dt className="text-xs font-medium text-[#6b7280]">Question posée à l&apos;oracle</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={demande.theme.picto}
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                      draggable={false}
                    />
                    {demande.theme.label}
                    {demande.question ? ` — « ${demande.question} »` : ""}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Date de la consultation</dt>
                  <dd className="font-medium text-[#1e1b4b]">{formatLong(demande.dateConsultation)}</dd>
                </div>
                <div className="flex flex-col gap-0.5 sm:col-span-2">
                  <dt className="text-xs font-medium text-[#6b7280]">Ce que votre naissance porte</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {demande.decanNaissance
                      ? demande.decanNaissance.plain
                      : "Un jour à part, hors des trente-six temps de l'année."}
                  </dd>
                </div>
              </dl>
            ) : null}

            {/* Objectifs de l'Onirométrie : songe ancien, présage, question */}
            {oniroAncien ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Date du songe ancien</dt>
                  <dd className="font-medium text-[#1e1b4b]">{formatLong(oniroAncien.dateSonge)}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Suites</dt>
                  <dd className="font-medium text-[#1e1b4b]">{oniroAncien.suitesLabel}</dd>
                </div>
              </dl>
            ) : null}

            {oniroAction ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Action visée</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {ACTIVITE_PICTOS[oniroAction.activite.key] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ACTIVITE_PICTOS[oniroAction.activite.key]}
                        alt=""
                        width={30}
                        height={30}
                        className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                        draggable={false}
                      />
                    ) : null}
                    {oniroAction.activite.label}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Date(s) visée(s)</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {oniroAction.dateDebut === oniroAction.dateFin
                      ? formatLong(oniroAction.dateDebut)
                      : `du ${formatLong(oniroAction.dateDebut)} au ${formatLong(oniroAction.dateFin)}`}
                  </dd>
                </div>
              </dl>
            ) : null}

            {oniroDemande ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5 sm:col-span-2">
                  <dt className="text-xs font-medium text-[#6b7280]">Question posée au songe</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={oniroDemande.theme.picto}
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                      draggable={false}
                    />
                    {oniroDemande.theme.label}
                    {oniroDemande.question ? ` — « ${oniroDemande.question} »` : ""}
                  </dd>
                </div>
              </dl>
            ) : null}

            {/* Objectifs de la Médicométrie : maladie révolue, prévention, suivi */}
            {medPasse ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Période de la maladie</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {medPasse.dateDebut === medPasse.dateFin
                      ? formatLong(medPasse.dateDebut)
                      : `du ${formatLong(medPasse.dateDebut)} au ${formatLong(medPasse.dateFin)}`}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Suites</dt>
                  <dd className="font-medium text-[#1e1b4b]">{medPasse.suitesLabel}</dd>
                </div>
              </dl>
            ) : null}

            {medSuivi ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Conduite tenue</dt>
                  <dd className="font-medium text-[#1e1b4b]">{medSuivi.conformeLabel}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Effets</dt>
                  <dd className="font-medium text-[#1e1b4b]">{medSuivi.effetsLabel}</dd>
                </div>
              </dl>
            ) : null}

            {medPrevention ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Saison</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={medPrevention.saison.picto}
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                      draggable={false}
                    />
                    {medPrevention.saison.label}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Cadre de la consultation</dt>
                  <dd className="font-medium text-[#1e1b4b]">Prévention — aucun signe examiné, aucun diagnostic posé</dd>
                </div>
              </dl>
            ) : null}

            {/* Objectifs de l'Archimétrie : construction, calendrier, édifice debout, fondation */}
            {archiConstruction ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Édifice projeté</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={archiConstruction.type.picto}
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                      draggable={false}
                    />
                    {archiConstruction.type.label} — {archiConstruction.intention.label}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Matériau</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={archiConstruction.materiau.picto}
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                      draggable={false}
                    />
                    {archiConstruction.materiau.label}
                  </dd>
                </div>
                {archiConstruction.lumiere ? (
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-xs font-medium text-[#6b7280]">Lumière demandée</dt>
                    <dd className="font-medium text-[#1e1b4b]">{archiConstruction.lumiere.label}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            {archiCalendrier ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Travaux visés</dt>
                  <dd className="font-medium text-[#1e1b4b]">{archiCalendrier.travaux.label}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Date(s) visée(s)</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {archiCalendrier.dateDebut === archiCalendrier.dateFin
                      ? formatLong(archiCalendrier.dateDebut)
                      : `du ${formatLong(archiCalendrier.dateDebut)} au ${formatLong(archiCalendrier.dateFin)}`}
                  </dd>
                </div>
              </dl>
            ) : null}

            {archiExistant ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Édifice examiné</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={archiExistant.type.picto}
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                      draggable={false}
                    />
                    {archiExistant.type.label}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Matériau</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={archiExistant.materiau.picto}
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                      draggable={false}
                    />
                    {archiExistant.materiau.label}
                  </dd>
                </div>
              </dl>
            ) : null}

            {archiFondation && !autoConsultation ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Édifice à fonder</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#1e1b4b]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={archiFondation.type.picto}
                      alt=""
                      width={30}
                      height={30}
                      className="h-[30px] w-[30px] rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                      draggable={false}
                    />
                    {archiFondation.type.label} en {archiFondation.materiau.label}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Jour du rite</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {archiFondation.dateRite ? formatLong(archiFondation.dateRite) : "À choisir faste au calendrier"}
                  </dd>
                </div>
              </dl>
            ) : null}

            {stello ? (
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Date de naissance</dt>
                  <dd className="font-medium text-[#1e1b4b]">{input.birthDate || "—"}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Méthode d&apos;observation</dt>
                  <dd className="font-medium text-[#1e1b4b]">{input.observationDetail || "—"}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-medium text-[#6b7280]">Événement céleste</dt>
                  <dd className="font-medium text-[#1e1b4b]">
                    {EVENEMENT_LABELS[input.celestialEvent ?? "aucun"] ?? "—"}
                  </dd>
                </div>
              </dl>
            ) : null}

            {medico ? (
              <div className="space-y-4">
                {medico.motif ? (
                  <p className="text-sm leading-relaxed text-[#374151]">
                    <span className="font-semibold text-[#1e1b4b]">Motif : </span>
                    {medico.motif}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  {medico.saison ? (
                  <span className="flex items-center gap-1.5 rounded-full border border-[#c9a227]/40 bg-[#fffaf0] py-1 pl-1.5 pr-3 text-xs text-[#8a6d1f]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={medico.saison.picto}
                      alt=""
                      width={22}
                      height={22}
                      className="h-[22px] w-[22px] rounded-full bg-white object-cover"
                      draggable={false}
                    />
                    Saison : {medico.saison.label}
                  </span>
                ) : null}
                  {!autoConsultation && medico.posologie ? (
                    <span className="rounded-full border border-[#0f766e]/30 bg-[#ecfdf5] px-3 py-1 text-xs text-[#0f766e]">
                      Posologie : {medico.posologie.label}
                    </span>
                  ) : null}
                </div>
                {!autoConsultation && medico.alertesPosologie?.length ? (
                  <div className="mt-3 rounded-xl border border-[#e5a58a] bg-[#fdf1e7] p-3 text-sm leading-relaxed text-[#9a3412]">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#9a3412]">
                      Précaution {medico.posologie?.label.split(" — ")[0].toLowerCase() ?? "de posologie"}
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {medico.alertesPosologie.map((alerte) => (
                        <li key={alerte}>— {alerte}</li>
                      ))}
                    </ul>
                    <p className="mt-1.5 text-xs text-[#9a3412]">
                      Ne prenez pas ces éléments sans l&apos;avis de votre praticien.
                    </p>
                  </div>
                ) : null}
                {medico.cases.map((cas) => (
                  <div
                    key={cas.key}
                    className="rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cas.picto}
                        alt=""
                        width={36}
                        height={36}
                        className="h-9 w-9 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                        draggable={false}
                      />
                      <p className="text-sm font-semibold text-[#1e1b4b]">{cas.label}</p>
                    </div>
                    {cas.examen.length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {cas.examen.map((item, index) => (
                          <span
                            key={`${cas.key}-ex-${index}`}
                            className="rounded-full border border-[#0f766e]/30 bg-[#ecfdf5] px-2.5 py-1 text-xs text-[#0f766e]"
                          >
                            {item.label}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-[#92400e]">
                        Aucun signe n&apos;a été relevé pour ce cas. Le verdict est indécidable : reprenez l&apos;examen.
                      </p>
                    )}
                    {cas.gravite.length ? (
                      <div className="mt-2 rounded-lg border border-[#e5a58a] bg-[#fdf1e7] p-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9a3412]">
                          Signes de gravité
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {cas.gravite.map((item, index) => (
                            <span
                              key={`${cas.key}-gr-${index}`}
                              className="rounded-full bg-white px-2.5 py-1 text-xs text-[#9a3412] ring-1 ring-[#e5a58a]"
                            >
                              {item.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
                {medico.general.length ? (
                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#a87926]">
                      Examen général
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {medico.general.map((item, index) => (
                        <span
                          key={`gen-${index}`}
                          className="rounded-full border border-[#c9a227]/40 bg-[#fffaf0] px-2.5 py-1 text-xs text-[#8a6d1f]"
                        >
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
          ) : null}

          {/* ————— DIAGNOSTIC ————— */}
          <section className="space-y-4">
            <SectionTitle
              icon={Search}
              label="Diagnostic"
              hint={
                medico
                  ? "Ce que l'examen identifie : l'affection, le signe, le verdict."
                  : "Ce que l'examen identifie, dit simplement."
              }
              tone="blue"
            />

            {oniro ? (
              <OniroSummary classe={oniro.classe} orientation={oniro.orientation} />
            ) : null}

            {/* Objectif 2 de l'Onirométrie : la nuit du songe et le verdict de la relecture */}
            {oniroAncien ? (
              <div className="space-y-3">
                <OniroSummary classe={oniroAncien.classe} orientation={oniroAncien.orientation} />
                {oniroAncien.cielNuit ? (
                  <ResultCard
                    picto={oniroAncien.cielNuit.picto}
                    label="Le ciel de la nuit du songe"
                    phrase={`Ciel de cette nuit : ${statutTitrePlain(oniroAncien.cielNuit.statut).toLowerCase()}.`}
                  >
                    <p className="mt-2 text-xs leading-relaxed text-[#374151]">{oniroAncien.cielNuit.note}</p>
                  </ResultCard>
                ) : null}
                <ResultCard
                  picto={oniroAncien.verdict.picto}
                  label="Verdict de la relecture"
                  phrase={oniroAncien.verdict.label}
                >
                  <p className="mt-2 text-xs leading-relaxed text-[#374151]">{oniroAncien.verdict.phrase}</p>
                </ResultCard>
              </div>
            ) : null}

            {/* Objectif 3 : le présage — verdict, jour recommandé, jours pesés */}
            {oniroAction ? (
              <div className="space-y-3">
                <OniroSummary classe={oniroAction.classe} orientation={oniroAction.orientation} />
                <ResultCard
                  picto={oniroAction.verdictPicto}
                  label={`Verdict du présage pour ${oniroAction.activite.label.toLowerCase()}`}
                  phrase={oniroAction.verdictLabel}
                />
                {oniroAction.jourRecommande ? (
                  <JourCard titre="Jour recommandé pour l'acte" jour={oniroAction.jourRecommande} />
                ) : null}
                {oniroAction.jours.length > 1 && oniroAction.jours.length <= 14 ? (
                  <div className="overflow-hidden rounded-xl border border-[#e7e2d8]">
                    <table className="w-full text-sm">
                      <thead className="bg-[#fbfaf6] text-left text-xs uppercase tracking-wide text-[#6b7280]">
                        <tr>
                          <th className="px-3 py-2">Jour visé</th>
                          <th className="px-3 py-2">Décan du jour</th>
                          <th className="px-3 py-2">Statut</th>
                        </tr>
                      </thead>
                      <tbody>
                        {oniroAction.jours.map((jour) => (
                          <tr key={jour.dateIso} className="border-t border-[#eee9df]">
                            <td className="px-3 py-2 capitalize text-[#1f2937]">{formatLong(jour.dateIso)}</td>
                            <td className="px-3 py-2">
                              <span className="flex items-center gap-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={jour.picto}
                                  alt=""
                                  width={28}
                                  height={28}
                                  className="h-7 w-7 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                                  draggable={false}
                                />
                                <span className="font-medium text-[#1e1b4b]">{statutTitrePlain(jour.statut)}</span>
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <span className="inline-flex items-center gap-1 text-xs text-[#374151]">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={`/img/pictos/jour_${jour.statut === "faste" ? "faste" : jour.statut === "funeste" ? "funeste" : "nevralgique"}.png`}
                                  alt=""
                                  width={18}
                                  height={18}
                                  className="h-[18px] w-[18px] rounded-full bg-white object-contain"
                                  draggable={false}
                                />
                                {statutTitrePlain(jour.statut)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Objectif 4 : la réponse au songe et le jour de retour */}
            {oniroDemande ? (
              <div className="space-y-3">
                <OniroSummary classe={oniroDemande.classe} orientation={oniroDemande.orientation} />
                <ResultCard
                  picto={oniroDemande.verdictPicto}
                  label="Réponse du songe"
                  phrase={oniroDemande.verdictLabel}
                >
                  <p className="mt-2 text-xs leading-relaxed text-[#374151]">
                    {autoConsultation
                      ? (oniroDemande.reponse ?? "").replace(
                          / (Remerciez d'abord|Traitez les difficultés signalées|Faites l'annulation)[\s\S]*$/,
                          "",
                        )
                      : oniroDemande.reponse}
                  </p>
                </ResultCard>
                {oniroDemande.jourRetour ? (
                  <JourCard titre="Jour où reposer la question" jour={oniroDemande.jourRetour} />
                ) : null}
              </div>
            ) : null}

            {/* Le rite prescrit, quel que soit l'objectif de l'Onirométrie —
                même dispositif que la Stellométrie (les images du songe se
                lisent dans « Signes observés »). */}
            {!autoConsultation && (oniro || oniroAncien || oniroAction || oniroDemande) ? (
              <div className="space-y-4">
                <RitesCard
                  titre="La prescription rituelle — le rite, pas à pas"
                  pas={
                    oniro?.rites ??
                    oniroAncien?.rites ??
                    oniroAction?.rites ??
                    oniroDemande?.rites ??
                    []
                  }
                />
              </div>
            ) : null}

            {/* Objectif 2 de la Médicométrie : le verdict de la relecture */}
            {medPasse ? (
              <ResultCard
                picto={medPasse.verdictPasse.picto}
                label="Verdict de la relecture"
                phrase={medPasse.verdictPasse.label}
              >
                <p className="mt-2 text-xs leading-relaxed text-[#374151]">{medPasse.verdictPasse.phrase}</p>
              </ResultCard>
            ) : null}

            {/* Objectif 4 : le verdict du suivi */}
            {medSuivi ? (
              <ResultCard
                picto={medSuivi.verdictSuivi.picto}
                label="Verdict du suivi"
                phrase={medSuivi.verdictSuivi.label}
              >
                <p className="mt-2 text-xs leading-relaxed text-[#374151]">{medSuivi.verdictSuivi.phrase}</p>
              </ResultCard>
            ) : null}

            {/* Objectif 3 : la prévention — risques, mesures et amulette de saison */}
            {medPrevention ? (
              <div className="space-y-3">
                <ResultCard label="Risques de la saison">
                  <div className="mt-2 space-y-2">
                    {medPrevention.risques.map((risque) => (
                      <div key={risque.label} className="flex items-start gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={risque.picto}
                          alt=""
                          width={30}
                          height={30}
                          className="mt-0.5 h-[30px] w-[30px] shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                          draggable={false}
                        />
                        <p className="text-xs leading-relaxed text-[#374151]">
                          <span className="font-semibold text-[#1e1b4b]">{risque.label}. </span>
                          {risque.texte}
                        </p>
                      </div>
                    ))}
                  </div>
                </ResultCard>
                {!autoConsultation ? (
                <ResultCard label="Mesures préventives de la saison">
                  <div className="mt-2 space-y-2">
                    {medPrevention.mesures.map((mesure) => (
                      <div key={mesure.label} className="flex items-start gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={mesure.picto}
                          alt=""
                          width={30}
                          height={30}
                          className="mt-0.5 h-[30px] w-[30px] shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                          draggable={false}
                        />
                        <p className="text-xs leading-relaxed text-[#374151]">
                          <span className="font-semibold text-[#1e1b4b]">{mesure.label}. </span>
                          {mesure.texte}
                        </p>
                      </div>
                    ))}
                  </div>
                </ResultCard>
                ) : null}
                {!autoConsultation ? (
                <ResultCard
                  picto={medPrevention.amulette.picto}
                  label="Amulette de la saison"
                  phrase={`${medPrevention.amulette.label} (${medPrevention.amulette.matiere}) : ${medPrevention.amulette.fonction}.`}
                />
                ) : null}
              </div>
            ) : null}

            {/* Objectif 1 de l'Archimétrie : les cotes de l'édifice — le client
                décrit, le système trace ; moderne d'abord, cordeau entre
                parenthèses. */}
            {archiConstruction ? (
              <div className="space-y-3">
                <ResultCard
                  picto={archiConstruction.type.picto}
                  label="Cotes de l'édifice — conformes à votre intention"
                  phrase={
                    <>
                      Votre intention : <strong>{archiConstruction.intention.label}</strong>.{" "}
                      {archiConstruction.intention.note}.
                    </>
                  }
                >
                  <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    {archiConstruction.cotes.map((cote) => (
                      <div key={cote.key} className="flex flex-col gap-0.5 rounded-lg bg-white px-3 py-2 ring-1 ring-[#e7e2d8]">
                        <dt className="text-xs font-medium text-[#6b7280]">{cote.label}</dt>
                        <dd className="font-semibold text-[#1e1b4b]">
                          {cote.moderne}{" "}
                          <span className="font-normal text-[#6b7280]">({cote.pharaonique})</span>
                        </dd>
                      </div>
                    ))}
                    {archiConstruction.volume ? (
                      <div className="flex flex-col gap-0.5 rounded-lg bg-white px-3 py-2 ring-1 ring-[#e7e2d8]">
                        <dt className="text-xs font-medium text-[#6b7280]">Volume</dt>
                        <dd className="font-semibold text-[#1e1b4b]">
                          {archiConstruction.volume.moderne}{" "}
                          <span className="font-normal text-[#6b7280]">
                            ({archiConstruction.volume.pharaonique})
                          </span>
                        </dd>
                      </div>
                    ) : null}
                    {archiConstruction.masse ? (
                      <div className="flex flex-col gap-0.5 rounded-lg bg-white px-3 py-2 ring-1 ring-[#e7e2d8]">
                        <dt className="text-xs font-medium text-[#6b7280]">
                          Masse ({archiConstruction.materiau.label})
                        </dt>
                        <dd className="font-semibold text-[#1e1b4b]">{archiConstruction.masse}</dd>
                      </div>
                    ) : null}
                    {archiConstruction.pente ? (
                      <div className="flex flex-col gap-0.5 rounded-lg bg-white px-3 py-2 ring-1 ring-[#e7e2d8]">
                        <dt className="text-xs font-medium text-[#6b7280]">Pente de la face</dt>
                        <dd className="font-semibold text-[#1e1b4b]">
                          {archiConstruction.pente.split(" (")[0]}{" "}
                          <span className="font-normal text-[#6b7280]">
                            ({(archiConstruction.pente.split(" (")[1] ?? "").replace(/\)\s*$/, "")})
                          </span>
                        </dd>
                      </div>
                    ) : null}
                    {archiConstruction.eclairement ? (
                      <div className="flex flex-col gap-0.5 rounded-lg bg-white px-3 py-2 ring-1 ring-[#e7e2d8] sm:col-span-2">
                        <dt className="text-xs font-medium text-[#6b7280]">
                          Lumière de la salle — {archiConstruction.lumiere?.label}
                        </dt>
                        <dd className="text-sm text-[#1f2937]">{archiConstruction.eclairement}</dd>
                      </div>
                    ) : null}
                  </dl>
                  <p className="mt-3 rounded-lg bg-white px-3 py-2 text-sm text-[#1f2937] ring-1 ring-[#e7e2d8]">
                    <span className="font-semibold text-[#1e1b4b]">Assise : </span>
                    {archiConstruction.assise}
                  </p>
                </ResultCard>
                <p className="rounded-md bg-[#fdf1e7] px-2 py-1 text-[11px] leading-relaxed text-[#9a3412]">
                  Cotes tracées par le système d&apos;après vos indications, selon le canon de
                  l&apos;Archimétrie ; faites-les confirmer sur site avant toute décision de chantier.
                </p>
              </div>
            ) : null}

            {/* Objectif 2 de l'Archimétrie : le calendrier des travaux */}
            {archiCalendrier ? (
              <div className="space-y-3">
                <ResultCard
                  picto={archiCalendrier.verdictPicto}
                  label="Verdict du calendrier"
                  phrase={archiCalendrier.verdictLabel}
                />
                <ResultCard
                  picto={archiCalendrier.saisonVisee.picto}
                  label="Saison des dates choisies"
                  phrase={`${archiCalendrier.saisonVisee.label}. ${archiCalendrier.saisonVisee.note}`}
                >
                  <p className="mt-2 text-xs leading-relaxed text-[#374151]">
                    Saison qui porte ces travaux : {archiCalendrier.travaux.saisonLabel}. {archiCalendrier.travaux.note}
                  </p>
                </ResultCard>
                {archiCalendrier.jourRecommande ? (
                  <JourCard
                    titre={archiCalendrier.verdict === "favorable" ? "Jalon recommandé de la plage" : "Jour le plus porteur de la plage"}
                    jour={archiCalendrier.jourRecommande}
                  />
                ) : null}
                {archiCalendrier.jourReporte ? (
                  <JourCard titre="Premier jour porteur après votre plage — reportez-y l'ouverture" jour={archiCalendrier.jourReporte} />
                ) : null}
                {archiCalendrier.jours.length > 1 && archiCalendrier.jours.length <= 14 ? (
                  <div className="overflow-hidden rounded-xl border border-[#e7e2d8]">
                    <table className="w-full text-sm">
                      <thead className="bg-[#fbfaf6] text-left text-xs uppercase tracking-wide text-[#6b7280]">
                        <tr>
                          <th className="px-3 py-2">Jour visé</th>
                          <th className="px-3 py-2">Décan du jour</th>
                          <th className="px-3 py-2">Statut</th>
                          <th className="px-3 py-2">Saison</th>
                        </tr>
                      </thead>
                      <tbody>
                        {archiCalendrier.jours.map((jour) => (
                          <tr key={jour.dateIso} className="border-t border-[#eee9df]">
                            <td className="px-3 py-2 capitalize text-[#1f2937]">{formatLong(jour.dateIso)}</td>
                            <td className="px-3 py-2">
                              <span className="flex items-center gap-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={jour.picto}
                                  alt=""
                                  width={28}
                                  height={28}
                                  className="h-7 w-7 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                                  draggable={false}
                                />
                                <span className="font-medium text-[#1e1b4b]">{jour.decanNom}</span>
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <span className="inline-flex items-center gap-1 text-xs text-[#374151]">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={`/img/pictos/jour_${jour.statut === "faste" ? "faste" : jour.statut === "funeste" ? "funeste" : "nevralgique"}.png`}
                                  alt=""
                                  width={18}
                                  height={18}
                                  className="h-[18px] w-[18px] rounded-full bg-white object-contain"
                                  draggable={false}
                                />
                                jour {jour.statut}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-xs text-[#374151]">{jour.saisonLabel}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Objectif 3 : l'édifice debout — verdict du tiers central et entretien */}
            {archiExistant ? (
              <div className="space-y-3">
                <ResultCard
                  picto={archiExistant.verdictPicto}
                  label="Verdict de l'édifice debout"
                  phrase={archiExistant.verdictLabel}
                />
                {Object.keys(archiExistant.values).length ? (
                  <>
                    <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                      {Object.entries(archiExistant.values).map(([key, value]) => (
                        <div key={key} className="flex flex-col gap-0.5">
                          <dt className="text-xs font-medium text-[#6b7280]">{LABELS[key] ?? key}</dt>
                          <dd className="font-medium text-[#1e1b4b]">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="rounded-md bg-[#fdf1e7] px-2 py-1 text-[11px] leading-relaxed text-[#9a3412]">
                      Examen fondé sur les mesures relevées et l'état observé ; l'architecte responsable confirme sur site avant toute décision.
                    </p>
                  </>
                ) : null}
                {!autoConsultation ? (
                <ResultCard label="Entretien de l'édifice — les vérifications qui parlent">
                  <div className="mt-2 space-y-2">
                    {archiExistant.mesures.map((mesure) => (
                      <div key={mesure.label} className="flex items-start gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={mesure.picto}
                          alt=""
                          width={30}
                          height={30}
                          className="mt-0.5 h-[30px] w-[30px] shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                          draggable={false}
                        />
                        <p className="text-xs leading-relaxed text-[#374151]">
                          <span className="font-semibold text-[#1e1b4b]">{mesure.label}. </span>
                          {mesure.texte}
                        </p>
                      </div>
                    ))}
                  </div>
                </ResultCard>
                ) : null}
              </div>
            ) : null}

            {/* Objectif 4 : le rite de fondation — le jour et les étapes réglées */}
            {archiFondation && !autoConsultation ? (
              <div className="space-y-3">
                {archiFondation.jourRite ? (
                  <JourCard
                    titre={
                      archiFondation.jourRite.statut === "funeste"
                        ? "Jour choisi — défavorable : le rite ne s'ouvre pas ce jour-là"
                        : "Jour choisi pour le rite"
                    }
                    jour={archiFondation.jourRite}
                  />
                ) : null}
                <RitesCard
                  titre="La conduite réglée du chantier sacré — pas à pas"
                  pas={archiFondation.etapes}
                />
              </div>
            ) : null}

            {conseil ? (
              <div className="space-y-4">
                {/* Verdict clair, sans ambiguïté */}
                <ResultCard
                  picto={conseil.verdictPicto}
                  label={`Verdict pour ${conseil.activite.label.toLowerCase()}`}
                  phrase={conseil.verdictLabel}
                >
                  <p className="mt-2 text-xs leading-relaxed text-[#374151]">
                    {conseil.dateDebut === conseil.dateFin
                      ? `Action visée le ${formatLong(conseil.dateDebut)}`
                      : `Plage visée : du ${formatLong(conseil.dateDebut)} au ${formatLong(conseil.dateFin)}`}
                  </p>
                </ResultCard>

                {/* Jour recommandé */}
                {conseil.jourRecommande ? (
                  <JourCard
                    titre={
                      conseil.verdict === "defavorable"
                        ? "Jour le moins défavorable de votre plage"
                        : "Jour recommandé"
                    }
                    jour={conseil.jourRecommande}
                  />
                ) : null}

                {/* Jour de report quand le ciel s'oppose ou que l'acte doit être définitif */}
                {conseil.jourReporte && conseil.verdict !== "favorable" ? (
                  <JourCard
                    titre={
                      conseil.verdict === "defavorable"
                        ? conseil.reportePorteur
                          ? "Premier jour vraiment porteur : reportez-y l'action"
                          : "Jour le moins défavorable après votre plage"
                        : "Si l'acte doit être définitif, gardez-le pour ce jour"
                    }
                    jour={conseil.jourReporte}
                  />
                ) : null}

                {/* Situation le jour de la consultation */}
                <ResultCard
                  picto={conseil.statutConsultation.decanPicto}
                  label={`Ciel du jour de la consultation (${formatLong(conseil.dateConsultation)})`}
                  phrase={`${statutTitrePlain(conseil.statutConsultation.statut)}. ${conseil.statutConsultation.note}`}
                />

                {/* Jours visés détaillés (plages courtes seulement) */}
                {conseil.jours.length > 1 && conseil.jours.length <= 14 ? (
                  <div className="overflow-hidden rounded-xl border border-[#e7e2d8]">
                    <table className="w-full text-sm">
                      <thead className="bg-[#fbfaf6] text-left text-xs uppercase tracking-wide text-[#6b7280]">
                        <tr>
                          <th className="px-3 py-2">Jour visé</th>
                          <th className="px-3 py-2">Ce que dit le ciel</th>
                        </tr>
                      </thead>
                      <tbody>
                        {conseil.jours.map((jour) => (
                          <tr
                            key={jour.dateIso}
                            className={`border-t border-[#eee9df] ${
                              jour.dateIso === conseil.jourRecommande?.dateIso ? "bg-[#fffaf0]" : ""
                            }`}
                          >
                            <td className="whitespace-nowrap px-3 py-2 font-medium capitalize text-[#1e1b4b]">
                              {formatLong(jour.dateIso)}
                            </td>
                            <td className="px-3 py-2 text-[#374151]">{jour.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}

                {/* Autres jours favorables d'une plage */}
                {conseil.joursSecondaires.length ? (
                  <p className="text-sm text-[#374151]">
                    Autres jours favorables de la plage :{" "}
                    <span className="font-medium">
                      {conseil.joursSecondaires.map((jour) => formatLong(jour.dateIso)).join(", ")}
                    </span>
                    .
                  </p>
                ) : null}
              </div>
            ) : null}

            {evenement ? (
              <div className="space-y-4">
                {/* Verdict du ciel sur l'événement révolu */}
                <ResultCard
                  picto={evenement.verdictPicto}
                  label="Ce que le ciel disait de cet événement"
                  phrase={evenement.verdictLabel}
                />

                {/* Ciel du jour de l'événement */}
                {evenement.decanJour ? (
                  <ResultCard
                    picto={evenement.decanJour.picto}
                    label={`Ciel du jour de l'événement — ${statutTitrePlain(evenement.statut)}`}
                    phrase={evenement.decanJour.plain}
                  >
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#6b7280]">
                      <span className="inline-flex items-center gap-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={evenement.lunePicto}
                          alt=""
                          width={18}
                          height={18}
                          className="h-[18px] w-[18px] rounded-full bg-white object-contain"
                          draggable={false}
                        />
                        {evenement.lune}
                      </span>
                      <span>{evenement.affinitePhrase}</span>
                    </p>
                  </ResultCard>
                ) : (
                  <ResultCard
                    label={`Ciel du jour de l'événement — ${statutTitrePlain(evenement.statut)}`}
                    phrase={
                      evenement.epagomeneJour
                        ? `${evenement.epagomeneJour}. Un jour à part, hors des trente-six temps de l'année.`
                        : "Un jour à part, hors des trente-six temps de l'année."
                    }
                  />
                )}

                {/* Jour de reprise */}
                {evenement.jourRetour ? (
                  <JourCard
                    titre="Premier jour porteur pour reprendre cette affaire"
                    jour={evenement.jourRetour}
                  />
                ) : null}
              </div>
            ) : null}

            {demande ? (
              <div className="space-y-4">
                {/* Réponse claire de l'oracle */}
                <ResultCard
                  picto={demande.verdictPicto}
                  label={`Réponse de l'oracle — ${demande.theme.label}`}
                  phrase={demande.verdictLabel}
                >
                  {!autoConsultation && demande.reponse ? (
                    <p className="mt-2 text-xs leading-relaxed text-[#374151]">{demande.reponse}</p>
                  ) : null}
                </ResultCard>

                {/* Ciel du jour de la consultation */}
                {demande.decanJour ? (
                  <ResultCard
                    picto={demande.decanJour.picto}
                    label={`Ciel du jour de la consultation — ${statutTitrePlain(demande.statut)}`}
                    phrase={demande.decanJour.plain}
                  >
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#6b7280]">
                      <span className="inline-flex items-center gap-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={demande.lunePicto}
                          alt=""
                          width={18}
                          height={18}
                          className="h-[18px] w-[18px] rounded-full bg-white object-contain"
                          draggable={false}
                        />
                        {demande.lune}
                      </span>
                      <span>{demande.affinitePhrase}</span>
                    </p>
                  </ResultCard>
                ) : (
                  <ResultCard
                    label={`Ciel du jour de la consultation — ${statutTitrePlain(demande.statut)}`}
                    phrase={
                      demande.epagomeneJour
                        ? `${demande.epagomeneJour}. Un jour à part, hors des trente-six temps de l'année.`
                        : "Un jour à part, hors des trente-six temps de l'année."
                    }
                  />
                )}

                {/* Jour de retour si le ciel s'oppose */}
                {demande.jourRetour ? (
                  <JourCard
                    titre="Revenez porter votre demande ce jour-là"
                    jour={demande.jourRetour}
                  />
                ) : null}
              </div>
            ) : null}

            {stello ? (
              <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <ResultCard
                  picto={stello.decan.picto}
                  label="Ce que le ciel de votre naissance vous donne"
                  phrase={stello.decan.plain}
                />
                <ResultCard
                  picto={saisonPicto}
                  label="Ce que porte votre saison de naissance"
                  phrase={stello.triade ? stello.triade.plain : stello.periodeNote}
                />
                <ResultCard
                  picto={`/img/pictos/jour_${stello.statut === "faste" ? "faste" : stello.statut === "funeste" ? "funeste" : "nevralgique"}.png`}
                  label="Le jour de votre naissance"
                  phrase={statutNaissancePlain(stello.statut)}
                />
                <ResultCard
                  picto={lunePictoDeLabel(`${stello.phase.zone === "croissant" ? "lune croissante" : stello.phase.zone === "premier quartier" ? "lune au premier quartier" : stello.phase.zone === "pleine lune" ? "pleine lune" : "lune déclinante"}`)}
                  label="Le moment de votre naissance"
                  phrase={momentNaissancePlain(stello.phase.zone)}
                />
              </div>

              {/* Les grandes périodes de la vie, dites simplement */}
              {stello.periodes.length ? (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#a87926]">
                    Les grandes périodes de votre vie — {stello.age} ans aujourd&apos;hui
                  </p>
                  <div className="overflow-x-auto rounded-xl border border-[#e7e2d8]">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#fbfaf6] text-left text-xs uppercase tracking-wide text-[#6b7280]">
                        <tr>
                          <th className="px-3 py-2">Âges</th>
                          <th className="px-3 py-2">Ce que la période porte</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stello.periodes.map((periode) => (
                          <tr
                            key={periode.index}
                            className={`border-t border-[#eee9df] ${
                              periode.actuelle ? "bg-[#fffaf0]" : ""
                            }`}
                          >
                            <td className="whitespace-nowrap px-3 py-2 font-medium text-[#1e1b4b]">
                              {periode.ageDebut}–{periode.ageFin} ans
                              {periode.actuelle ? (
                                <span className="ml-2 rounded-full bg-[#c9a227]/20 px-2 py-0.5 text-[10px] font-semibold text-[#8a6d1f]">
                                  en ce moment
                                </span>
                              ) : null}
                            </td>
                            <td className="px-3 py-2">
                              <span className="flex items-start gap-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={periode.picto}
                                  alt=""
                                  width={32}
                                  height={32}
                                  className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                                  draggable={false}
                                />
                                <span className="text-xs text-[#374151]">{periode.vieTexte}</span>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-3 text-sm text-[#374151]">
                  {stello.periodeNote}
                </p>
              )}

              {/* Rite gardien, dit simplement */}
              {!autoConsultation ? (
              <RituelCard
                rituel={stello.rituel}
                titre="Votre rite gardien"
                nom={stello.rituel.titre.split(" — ")[0]}
                formule={stello.rituel.formule}
                sansSource
 />
              ) : null}
              </div>
            ) : null}

            {/* Le rite gardien des trois autres usages de la Stellométrie :
                il reste visible à l'écran, dans le diagnostic. */}
            {!autoConsultation && analysis.kind === "stellometrie" && rituelStelloAutre ? (
              <RituelCard
                rituel={rituelStelloAutre}
                titre="Votre rite gardien"
                nom={rituelStelloAutre.titre.split(" — ")[0]}
                formule={rituelStelloAutre.formule}
                sansSource
              />
            ) : null}

            {medico ? (
              <div className="space-y-4">
                {medico.affections.length ? (
                  <ResultCard
                    label="Affection(s) identifiée(s)"
                    phrase={medico.affections.join(" ; ")}
                  />
                ) : null}
                {medico.cases.map((cas) => (
                  <ResultCard
                    key={`diag-${cas.key}`}
                    picto={cas.picto}
                    label={cas.label}
                    phrase={cas.incertain ? "Cas indécis : reprenez l'examen." : cas.verdict.label}
                  >
                    <p className="mt-1.5 text-sm font-medium text-[#1f2937]">{cas.verdict.formule}</p>
                    {!autoConsultation ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6b7280]">
                      {cas.verdict.conduite}.
                    </p>
                    ) : null}
                  </ResultCard>
                ))}
                <ResultCard
                  picto={medico.verdictGlobal.picto}
                  label="Verdict dominant"
                  phrase={medico.verdictGlobal.label}
                >
                  <p className="mt-1 text-xs italic leading-relaxed text-[#374151]">
                    {medico.verdictGlobal.formule}
                  </p>
                  {!autoConsultation ? (
                  <p className="mt-1 text-xs leading-relaxed text-[#374151]">
                    {medico.verdictGlobal.conduite}.
                  </p>
                  ) : null}
                </ResultCard>
              </div>
            ) : null}

            {!isEngineKind && entries.length ? (
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {entries.map(([key, value]) => (
                  <div key={key} className="flex flex-col gap-0.5">
                    <dt className="text-xs font-medium text-[#6b7280]">{LABELS[key] ?? key}</dt>
                    <dd className="font-medium text-[#1e1b4b]">{formatValue(value)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {/* Le texte narratif du diagnostic reste réservé au rapport
                imprimable ci-dessous et au PDF : ici, les cartes riches le
                disent déjà — pas de répétition à l'écran. */}
            {analysis.reading?.diagnostic &&
            !["stellometrie", "onirometrie", "medicometrie", "archimetrie"].includes(
              analysis.kind,
            ) ? (
              <div className="rounded-xl border border-[#1e3a8a]/20 bg-[#e8eefb] p-4">
                <p className="text-sm leading-relaxed text-[#1f2937]">{analysis.reading.diagnostic}</p>
              </div>
            ) : null}

            {!isEngineKind && (analysis.matches.length || !analysis.reading) ? (
              <div>
                <h4 className="text-sm font-semibold text-[#1e1b4b]">Correspondances documentaires</h4>
                {analysis.matches.length ? (
                  <div className="mt-2 space-y-3">
                    {analysis.matches.map((match) => (
                      <div key={match.id} className="rounded-xl border border-[#eee9df] bg-[#fbfaf6] p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#1e1b4b]">{match.title}</p>
                          <Badge variant="gold">{statusLabel(match.status)}</Badge>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-[#374151]">{match.meaning}</p>
                        <p className="mt-1 text-xs text-[#6b7280]">Source : {match.source || "Non renseignée"}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-[#6b7280]">
                    Aucune correspondance dans le référentiel local pour ce signe.
                  </p>
                )}
              </div>
            ) : null}
          </section>

          {/* ————— PRESCRIPTION ET RITES ————— */}
          {autoConsultation ? (
            <section className="space-y-4">
              <SectionTitle
                icon={FileText}
                label="Prescription et rites"
                hint="L'Auto-Consultation se limite au diagnostic."
                tone="green"
              />
              <AutoConsultationPrescriptionMention />
            </section>
          ) : medico || ritesPrescrits.length || riteGardien ? (
            <section className="space-y-4">
              <SectionTitle
                icon={FileText}
                label="Prescription et rites"
                hint="Ce qu'il y a à faire : le remède, le geste et le rite qui l'accompagne."
                tone="green"
              />
              {medico?.fiches.length ? (
                <div className="space-y-3">
                  {medico.fiches.map((fiche, index) => (
                    <MedFicheBlock key={`${fiche.code}-${index}`} fiche={fiche} />
                  ))}
                </div>
              ) : null}
              {medDirecteur?.geste ? (
                <ResultCard
                  label={`Le geste à faire — ${medDirecteur.label}`}
                  phrase={medDirecteur.geste}
                />
              ) : null}
              {medDirecteur?.amulette ? (
                <ResultCard
                  picto={medDirecteur.amulette.picto}
                  label="L'amulette à porter"
                  phrase={`${medDirecteur.amulette.label} (${medDirecteur.amulette.matiere}) : ${medDirecteur.amulette.fonction}.`}
                />
              ) : null}
              {medDirecteur?.incantation ? (
                <ResultCard
                  label="La parole à dire sur le remède"
                  phrase={<span className="italic">{medDirecteur.incantation}</span>}
                />
              ) : null}
              {medico?.pharmacopee?.length ? (
                <ResultCard label="Pharmacopée naturelle — ce qu'il faut retenir">
                  <ul className="mt-2 space-y-1.5">
                    {medico.pharmacopee.map((plante) => (
                      <li key={plante.key} className="text-xs leading-relaxed text-[#374151]">
                        <span className="font-semibold text-[#1e1b4b]">
                          {plante.nom}
                          {plante.latin ? ` — ${plante.latin}` : ""} :{" "}
                        </span>
                        {plante.retenir}
                      </li>
                    ))}
                  </ul>
                </ResultCard>
              ) : null}
              <RitesCard
                titre="La prescription rituelle — le rite, pas à pas"
                pas={ritesPrescrits}
              />
              {riteGardien ? (
                <RituelCard
                  rituel={riteGardien}
                  titre="Votre rite gardien"
                  nom={riteGardien.titre.split(" — ")[0]}
                  formule={riteGardien.formule}
                  sansSource
                />
              ) : null}
            </section>
          ) : null}

        </CardContent>
      </Card>

      <div className="no-print flex flex-wrap items-center gap-2">
        {autoConsultation ? (
          <>
            <PdfButton consultationId={consultationId} label="Télécharger le PDF" />
            <Link href="/auto-consultation" className={buttonVariants("ghost")}>
              <FileText className="h-4 w-4" /> Retour à l&apos;Auto-Consultation
            </Link>
          </>
        ) : (
          <>
            <form action={saveConsultationAction.bind(null, consultationId)}>
              <Button type="submit">
                <Save className="h-4 w-4" /> Enregistrer la séance
              </Button>
            </form>
            <PdfButton consultationId={consultationId} label="PDF pour le client" />
            <Link href="/history" className={buttonVariants("ghost")}>
              <FileText className="h-4 w-4" /> Voir l&apos;historique
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
