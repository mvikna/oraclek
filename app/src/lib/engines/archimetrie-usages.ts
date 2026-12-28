/* Archimétrie — objectifs de sollicitation de l'oracle au-delà du conseil de
 * construction (Prof. Achiepo Yapó, Archimétrie, Maison de Vie IKNA, 2026,
 * chapitres 4, 9, 12, 14 à 17 et 19) :
 *   1. conseil de construction (construction — mesure, tracé, vérification) ;
 *   2. choisir le moment des travaux (calendrier) : le calendrier nilotique et
 *      le ciel des jours — verdict, jalon recommandé et rite d'ouverture ;
 *   3. examiner un édifice debout (existant) : les mesures d'un édifice déjà
 *      construit sont reprises et vérifiées — entretien physique et rituel ;
 *   4. rite de fondation et consécration (fondation) : la conduite réglée du
 *      chantier sacré — cordeau, dépôts de fondation, paroles efficaces.
 * La règle du module reste entière : le conseil est consigné, jamais
 * prédictif — l'architecte responsable décide. */

import {
  ARCHI_MATERIALS,
  ARCHI_TYPES,
  coteLongueur,
  coteMasse,
  coteVolume,
  intentionDe,
  metresEnCoudees,
  nombreFr,
  seked,
  numOuErreur,
  volumeArchi,
} from "./archimetrie";
import { computeAstralite } from "./astralite";
import { decanForDay, moonPhase, statutDuJour } from "./stellometrie";
import { rituelForEntite, type Rituel } from "./stellometrie-rituels";
import type { RiteStep } from "./onirometrie";

export type ArchiUsage = "construction" | "calendrier" | "existant" | "fondation";

export const ARCHI_USAGES: { key: ArchiUsage; label: string; description: string; picto: string }[] = [
  {
    key: "construction",
    label: "Conseil de construction",
    description:
      "Un édifice projeté : le client décrit ce qu'il veut et le système trace les cotes conformes, en mètres avec la mesure pharaonique réellement utilisée entre parenthèses. Tracé, pente, volume, assise et lumière suivent.",
    picto: "/img/pictos/archi_usage_construction.png",
  },
  {
    key: "calendrier",
    label: "Choisir le moment des travaux",
    description:
      "Quand ouvrir le chantier, tailler, transporter, élever ou consacrer : le calendrier nilotique et le ciel des jours sont pesés pour les dates visées. Le verdict, le jalon recommandé et le rite d'ouverture suivent.",
    picto: "/img/pictos/archi_usage_calendrier.png",
  },
  {
    key: "existant",
    label: "Examiner un édifice debout",
    description:
      "Un édifice déjà construit : ses mesures sont reprises et vérifiées, ce qui tient et ce qui fatigue. Puis l'entretien physique et le rite du pilier sont prescrits.",
    picto: "/img/pictos/archi_usage_existant.png",
  },
  {
    key: "fondation",
    label: "Rite de fondation et consécration",
    description:
      "La conduite réglée du chantier sacré : jour faste, purification, cordeau à treize nœuds, dépôts de fondation aux quatre angles, parole de fondation et première pierre.",
    picto: "/img/pictos/archi_usage_fondation.png",
  },
];

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
}

/* Les étapes d'un rite, dites en phrases complètes et numérotées. */
function etapesRituelles(rites: RiteStep[]): string {
  return (
    "Le rite se fait ensuite, étape par étape. " +
    rites
      .map(
        (rite, i) =>
          `${i === 0 ? "Première étape" : `Étape ${i + 1}`} : ${rite.label.toLowerCase()}. ${rite.texte}`,
      )
      .join(" ")
  );
}

/* ————— Le calendrier nilotique des travaux —————
 * L'année civile se lit en trois saisons (Akhet, Peret, Shemou) suivies des
 * cinq jours épagomènes ; chaque genre de travaux a sa saison qui le porte
 * (table opératoire de l'Archimétrie, chapitres 12 et 14). */

export type SaisonNile = "akhet" | "peret" | "shemou" | "epagomene";

export const SAISONS_NILE: Record<SaisonNile, { label: string; note: string; picto: string }> = {
  akhet: {
    label: "Akhet — l'inondation",
    note: "La terre noyée ne porte ni cordeau ni tranchée, mais la crue haute porte les charges lourdes par le fleuve.",
    picto: "/img/pictos/med_saison_akhet.png",
  },
  peret: {
    label: "Peret — la germination",
    note: "La terre ressuyée et les jours doux portent le tracé, les fondations, la taille et l'élévation.",
    picto: "/img/pictos/med_saison_peret.png",
  },
  shemou: {
    label: "Shemou — la récolte",
    note: "La chaleur sèche cuit et fixe les enduits, le polissage et les revêtements.",
    picto: "/img/pictos/med_saison_shemou.png",
  },
  epagomene: {
    label: "Jours épagomènes",
    note: "Ces cinq jours hors de l'année, au bord de la crue, portent les rites et les bilans, pas le chantier.",
    picto: "/img/pictos/decan_epagomene.png",
  },
};

function saisonDe(jourDuCycle: number): SaisonNile {
  if (jourDuCycle >= 361) return "epagomene";
  if (jourDuCycle <= 120) return "akhet";
  if (jourDuCycle <= 240) return "peret";
  return "shemou";
}

export type ArchiTravaux = {
  key: string;
  label: string;
  saisonIdeale: Exclude<SaisonNile, "epagomene">;
  note: string;
};

export const ARCHI_TRAVAUX: ArchiTravaux[] = [
  { key: "trace", label: "Tracé au cordeau et implantation", saisonIdeale: "peret", note: "La terre ressuyée porte le cordeau sans fausser le repère." },
  { key: "fondation", label: "Fondations et premières assises", saisonIdeale: "peret", note: "Les tranchées s'ouvrent quand l'eau s'est retirée." },
  { key: "taille", label: "Taille des pierres en carrière", saisonIdeale: "peret", note: "Les carrières s'ouvrent après le retrait de la crue." },
  { key: "transport", label: "Transport des pierres par le fleuve", saisonIdeale: "akhet", note: "La crue haute porte les charges lourdes jusqu'au chantier." },
  { key: "elevation", label: "Élévation des maçonneries", saisonIdeale: "peret", note: "Les journées douces portent les assises, sans four ni pluie." },
  { key: "revetement", label: "Revêtement, enduits et polissage", saisonIdeale: "shemou", note: "La chaleur sèche cuit et fixe les enduits." },
  { key: "consecration", label: "Consécration de l'ouvrage achevé", saisonIdeale: "akhet", note: "L'ouvrage se consacre au Nouvel An (1er Thout), quand la crue renouvelle l'année." },
];

export type JourArchi = {
  dateIso: string;
  decanNom: string;
  entite: string;
  picto: string;
  statut: "faste" | "névralgique" | "funeste";
  saisonKey: SaisonNile;
  saisonLabel: string;
  note: string;
};

const STATUT_PART: Record<"faste" | "névralgique" | "funeste", number> = {
  faste: 2,
  névralgique: 0,
  funeste: -2,
};

function plageJours(debut: string, fin: string): string[] {
  const jours: string[] = [];
  const start = Date.parse(`${debut}T00:00:00Z`);
  const end = Date.parse(`${fin}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return jours;
  for (let t = start; t <= end && jours.length < 61; t += 86400000) {
    jours.push(new Date(t).toISOString().slice(0, 10));
  }
  return jours;
}

/** Un jour pour l'Archimétrie : décan, statut du ciel, saison nilotique. */
function jourArchi(dateIso: string, objet: string): { jour: JourArchi; score: number } {
  const astro = computeAstralite(dateIso);
  const saisonKey = saisonDe(astro.jourDuCycle);
  const saison = SAISONS_NILE[saisonKey];
  const decan = decanForDay(astro.jourDuCycle);
  const statut: JourArchi["statut"] = decan
    ? statutDuJour(2 * decan.influence + moonPhase(dateIso).IL)
    : "névralgique";
  const nom = decan?.nom ?? astro.jourEpagomene ?? "jour épagomène";
  const entite = decan?.entite ?? "—";
  const picto = decan?.picto ?? "/img/pictos/decan_epagomene.png";
  const [nomSaison, sousSaison] = saison.label.split(" — ");
  const statutPhrase =
    statut === "faste" ? "C'est un jour faste." : statut === "funeste" ? "C'est un jour funeste." : "C'est un jour névralgique.";
  return {
    score: STATUT_PART[statut],
    jour: {
      dateIso,
      decanNom: nom,
      entite,
      picto,
      statut,
      saisonKey,
      saisonLabel: saison.label,
      note: `${statutPhrase} La saison en cours est ${nomSaison}${sousSaison ? `, ${sousSaison}` : ""}. ${saison.note} Ce jour est pesé pour : ${objet}.`,
    },
  };
}

/* ————— Objectif 2 : le calendrier des travaux ————— */

export type ArchiCalendrier = {
  usage: "calendrier";
  travaux: { key: string; label: string; note: string; saisonIdeale: SaisonNile; saisonLabel: string };
  dateDebut: string;
  dateFin: string;
  saisonVisee: { key: SaisonNile; label: string; note: string; picto: string };
  verdict: "favorable" | "conditionne" | "defavorable";
  verdictLabel: string;
  verdictPicto: string;
  jours: JourArchi[];
  jourRecommande: JourArchi | null;
  jourReporte: JourArchi | null;
  rites: RiteStep[];
  rituel: Rituel | null;
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/** Choisir le moment des travaux : les dates visées sont pesées au calendrier
 * nilotique et au ciel des jours ; le verdict, le jalon et le rite suivent. */
export function calendrierArchi(input: {
  travauxKey: string;
  dateDebut: string;
  dateFin?: string;
}): ArchiCalendrier {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateDebut)) {
    throw new Error("Renseignez la date visée des travaux (jour, mois et année).");
  }
  const travaux = ARCHI_TRAVAUX.find((item) => item.key === input.travauxKey) ?? ARCHI_TRAVAUX[0];
  const debut = input.dateDebut;
  const fin = input.dateFin && input.dateFin >= debut ? input.dateFin : debut;

  const vises = plageJours(debut, fin).map((jour) => jourArchi(jour, travaux.label.toLowerCase()));
  if (!vises.length) throw new Error("Les dates visées ne sont pas valides : vérifiez le jour visé.");
  const meilleur = vises.reduce(
    (acc, item) => (item.score > acc.score ? item : acc),
    vises[0],
  );

  const saisonBien = meilleur.jour.saisonKey === travaux.saisonIdeale;
  const saisonContraire =
    meilleur.jour.saisonKey === "epagomene" ||
    (meilleur.jour.saisonKey === "akhet" && travaux.saisonIdeale !== "akhet") ||
    (meilleur.jour.saisonKey === "peret" && travaux.saisonIdeale === "akhet" && travaux.key !== "transport");

  let verdict: ArchiCalendrier["verdict"];
  if (meilleur.jour.statut === "faste" && saisonBien) verdict = "favorable";
  else if (meilleur.jour.statut === "faste" || saisonBien) verdict = "conditionne";
  else verdict = "defavorable";

  const verdictLabel =
    verdict === "favorable"
      ? `Le ciel et la saison portent ce que vous visez : ${travaux.label.toLowerCase()}.`
      : verdict === "conditionne"
        ? saisonBien
          ? "La saison porte les travaux, mais aucun jour faste ne se trouve dans la plage visée."
          : "Le jour est faste, mais la saison va contre ces travaux."
        : "Ni le jour ni la saison ne portent ces travaux.";

  /* Premier jour vraiment porteur après la plage (jusqu'à 150 jours). */
  let jourReporte: JourArchi | null = null;
  if (verdict !== "favorable") {
    const start = Date.parse(`${fin}T00:00:00Z`) + 86400000;
    for (let i = 0; i < 150; i += 1) {
      const iso = new Date(start + i * 86400000).toISOString().slice(0, 10);
      const evaluation = jourArchi(iso, travaux.label.toLowerCase());
      if (evaluation.score >= 2 && evaluation.jour.saisonKey === travaux.saisonIdeale) {
        jourReporte = evaluation.jour;
        break;
      }
    }
    if (!jourReporte) {
      for (let i = 0; i < 150; i += 1) {
        const iso = new Date(start + i * 86400000).toISOString().slice(0, 10);
        const evaluation = jourArchi(iso, travaux.label.toLowerCase());
        if (evaluation.score >= 2) {
          jourReporte = evaluation.jour;
          break;
        }
      }
    }
  }

  const rites: RiteStep[] = [
    { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Purifiez le chantier et les mains avant le premier trait : l'ouvrage s'ouvre net." },
    { picto: "/img/pictos/archi_cordeau.png", label: "Tracer", texte: "Tendez le cordeau à treize nœuds, avec des segments de 3, 4 et 5 : l'angle droit se tient seul (3² + 4² = 5²)." },
    { picto: "/img/pictos/rit_fondation.png", label: "Poser", texte: "Déposez un caillou aux quatre angles de l'ouvrage, en les nommant aux quatre côtés." },
    { picto: "/img/pictos/rit_incantation.png", label: "Dire", texte: "Dites une fois, avant l'ouverture : « Ptah a tracé et cela tient : mon trait est juste, mon ouvrage tient. »" },
    { picto: "/img/pictos/rit_natte.png", label: "Noter", texte: "Notez la date d'ouverture, la saison et le tracé sur votre carnet de chantier." },
  ];

  const saisonVisee = SAISONS_NILE[vises[0].jour.saisonKey];
  const [nomSaisonVisee, sousSaisonVisee] = saisonVisee.label.split(" — ");
  const [nomSaisonIdeale, sousSaisonIdeale] = SAISONS_NILE[travaux.saisonIdeale].label.split(" — ");

  const diagnostic = [
    `Vos travaux visés sont les suivants : ${travaux.label}. ${travaux.note}`,
    `${vises.length} jour${vises.length > 1 ? "s" : ""} visé${vises.length > 1 ? "s" : ""}, du ${formatDate(debut)}${fin !== debut ? ` au ${formatDate(fin)}` : ""}. La saison retenue est ${nomSaisonVisee}${sousSaisonVisee ? `, ${sousSaisonVisee}` : ""}.`,
    `Voici le verdict. ${verdictLabel} ${jourReporte ? `Le premier jour porteur pour ces travaux est le ${formatDate(jourReporte.dateIso)}. ${jourReporte.note}` : `Le jalon recommandé dans la plage est le ${formatDate(meilleur.jour.dateIso)}. ${meilleur.jour.note}`}`,
  ].join(" ");

  const prescription = [
    verdict === "favorable"
      ? "Ouvrez à la date recommandée : le cordeau se tend d'abord, les notes ensuite, l'ouvrage ensuite. La saison qui porte les travaux porte aussi la sécurité du chantier."
      : verdict === "conditionne"
        ? saisonBien
          ? "La saison porte, mais le jour se resserre. Préparez tout dès maintenant (cordeau, dépôts, carnet de chantier) et ouvrez au premier jour favorable : la date est fixée."
          : "Le jour est favorable, mais la saison ne porte pas. Ne forcez pas la saison : préparez dans le jour faste et engagez à la saison des travaux, au jalon dit."
        : "Rien ne s'ouvre dans ces jours-là : ni tranchée, ni coupe, ni charge lourde. Préparez le chantier et attendez le jalon dit.",
    etapesRituelles(rites),
  ].join(" ");

  return {
    usage: "calendrier",
    travaux: {
      key: travaux.key,
      label: travaux.label,
      note: travaux.note,
      saisonIdeale: travaux.saisonIdeale,
      saisonLabel: SAISONS_NILE[travaux.saisonIdeale].label,
    },
    dateDebut: debut,
    dateFin: fin,
    saisonVisee: { key: vises[0].jour.saisonKey, ...saisonVisee },
    verdict,
    verdictLabel,
    verdictPicto:
      verdict === "favorable"
        ? "/img/pictos/stello_verdict_favorable.png"
        : verdict === "conditionne"
          ? "/img/pictos/stello_verdict_conditionne.png"
          : "/img/pictos/stello_verdict_defavorable.png",
    jours: vises.map((item) => item.jour),
    jourRecommande: meilleur.jour,
    jourReporte,
    rites,
    rituel: rituelForEntite("Ptah"),
    diagnostic,
    prescription,
    /* Conseil propre au client : les travaux visés, la saison portante et
       le jalon calculé pour SES dates — pas une maxime identique pour tous. */
    conseil: [
      `Vos travaux visés, « ${travaux.label.toLowerCase()} », du ${formatDate(debut)} au ${formatDate(fin)} se règlent sur la saison ${nomSaisonVisee}${sousSaisonVisee ? ` (${sousSaisonVisee})` : ""}${travaux.saisonIdeale === vises[0].jour.saisonKey ? ", qui porte justement ces travaux" : `, alors que ces travaux portent mieux en saison ${nomSaisonIdeale}${sousSaisonIdeale ? ` (${sousSaisonIdeale})` : ""}`}.`,
      verdict === "favorable"
        ? `Ouvrez au jour dit, le ${formatDate(meilleur.jour.dateIso)}, et tenez le premier jour : c'est lui qui règle l'année de l'ouvrage.`
        : verdict === "conditionne"
          ? `Préparez dès maintenant et ouvrez au jalon dit, le ${formatDate(meilleur.jour.dateIso)} : la saison ne s'impose pas, elle se sert.`
          : `Rien ne s'ouvre dans ces jours-là. Gardez le jalon dit (${jourReporte ? formatDate(jourReporte.dateIso) : "premier jour porteur"}) et préparez entre-temps : le chantier qui attend vaut mieux que le chantier qui se corrige.`,
      "Le carnet de chantier garde la trace : dates ouvertes, tracés notés, jalons tenus. C'est lui qui fera la saison suivante juste.",
    ].join(" "),
    source:
      "Archimétrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (chapitres 12 et 14) : calendrier nilotique des travaux et ciel des jours (table des 36 décans).",
  };
}

/* ————— Objectif 3 : l'examen d'un édifice debout ————— */

export type ArchiExistant = {
  usage: "existant";
  type: { key: string; label: string; picto: string };
  materiau: { key: string; label: string; picto: string; sigma: string };
  etat: { key: string; label: string; note: string };
  values: Record<string, string>;
  verdict: "stable" | "a_verifier" | "renversement";
  verdictLabel: string;
  verdictPicto: string;
  mesures: { label: string; texte: string; picto: string }[];
  rites: RiteStep[];
  rituel: Rituel | null;
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/* L'état observé sur site, en mots du client : c'est lui qui règle le
 * décentrement équivalent passé à la règle du tiers central — aucune
 * anomalie, la charge reste au centre ; fissures fines, elle glisse un peu ;
 * fissures ouvertes, elle touche la limite ; penchement visible, elle sort. */
export const ARCHI_ETATS = [
  {
    key: "aucune",
    label: "Aucune anomalie",
    note: "Les joints sont pleins, l'à-plomb est net et aucune fissure n'apparaît.",
    part: 20,
  },
  {
    key: "fissures_leg",
    label: "Microfissures, joints fatigués",
    note: "Des fissures fines apparaissent et des joints s'effritent.",
    part: 10,
  },
  {
    key: "fissures",
    label: "Fissures ouvertes",
    note: "Des fissures traversent l'ouvrage et des joints sont ouverts.",
    part: 6,
  },
  {
    key: "penchement",
    label: "Penchement visible",
    note: "L'édifice penche ou bombe à l'œil.",
    part: 3,
  },
] as const;

function nombre(value: number, digits = 1): string {
  return value.toLocaleString("fr-FR", { maximumFractionDigits: digits });
}

/** Examen d'un édifice debout : les mesures relevées sur site (en mètres —
 * le client ne connaît pas les unités pharaoniques, le système les ramène à
 * la coudée du cordeau), l'état observé dit en mots, et la règle du tiers
 * central juge — puis l'entretien physique et le rite du pilier suivent. */
export function examenEdifice(input: {
  type: string;
  base: string;
  hauteur: string;
  top: string;
  longueur: string;
  largeur: string;
  epaisseur: string;
  materiau: string;
  etat?: string;
}): ArchiExistant {
  const type = ARCHI_TYPES.find((item) => item.key === input.type) ?? ARCHI_TYPES[0];
  const materiau = ARCHI_MATERIALS.find((item) => item.key === input.materiau) ?? ARCHI_MATERIALS[0];
  const etatDef = ARCHI_ETATS.find((item) => item.key === input.etat) ?? ARCHI_ETATS[0];
  /* Saisie stricte : une valeur fausse ou négative arrête la lecture avec un
     message clair — jamais un zéro silencieux qui fausserait l'examen. */
  const num = (value: string | undefined, label: string, requis = false): number =>
    numOuErreur(value, label, requis);
  const baseM = num(input.base, "la base relevée de l'édifice (en mètres)", type.key === "pyramide" || type.key === "obelisque");
  const hauteurM = num(input.hauteur, "la hauteur relevée de l'édifice (en mètres)", true);
  const topM = num(input.top, "le sommet relevé (en mètres)") || baseM * 0.6;
  const longueurM = num(input.longueur, "la longueur relevée (en mètres)", type.key === "temple" || type.key === "mur");
  const largeurM = num(input.largeur, "la largeur relevée (en mètres)", type.key === "temple");
  const epaisseurM = num(input.epaisseur, "l'épaisseur relevée (en mètres)", type.key === "mur");

  /* Les mesures relevées passent à la coudée : c'est elle qui porte les
     vérifications du cordeau — les cotes se disent dans les deux mesures. */
  const base = metresEnCoudees(baseM);
  const hauteur = metresEnCoudees(hauteurM);
  const top = metresEnCoudees(topM);
  const longueur = metresEnCoudees(longueurM);
  const largeur = metresEnCoudees(largeurM);
  const epaisseur = metresEnCoudees(epaisseurM);

  const values: Record<string, string> = {};
  const cotesDites: string[] = [];

  const coteDite = (moderne: number, coudees: number): string => {
    const cote = coteLongueur(coudees);
    return `${nombre(moderne)} m (${cote.pharaonique})`;
  };
  if (baseM > 0 && (type.key === "pyramide" || type.key === "obelisque")) {
    values.base = coteDite(baseM, base);
    cotesDites.push(`base relevée ${values.base}`);
  }
  if (type.key === "obelisque") {
    values.top = coteDite(topM, top);
    cotesDites.push(`sommet ${values.top}`);
  }
  if (longueurM > 0) {
    values.longueur = coteDite(longueurM, longueur);
    cotesDites.push(`longueur ${values.longueur}`);
  }
  if (largeurM > 0) {
    values.largeur = coteDite(largeurM, largeur);
    cotesDites.push(`largeur ${values.largeur}`);
  }
  if (hauteurM > 0) {
    values.hauteur = coteDite(hauteurM, hauteur);
    cotesDites.push(`hauteur ${values.hauteur}`);
  }
  if (epaisseurM > 0) {
    values.epaisseur = coteDite(epaisseurM, epaisseur);
    cotesDites.push(`épaisseur ${values.epaisseur}`);
  }

  const volume = volumeArchi(type.key, base, hauteur, top, longueur, largeur, epaisseur);
  if (volume > 0) {
    const vol = coteVolume(volume);
    values.volume = `${vol.moderne} (${vol.pharaonique})`;
    values.masse = coteMasse(volume, materiau.rho);
  } else {
    throw new Error("Renseignez les mesures relevées de l'édifice (en mètres, supérieures à zéro).");
  }

  const sk = seked(base, hauteur);
  if (sk && (type.key === "pyramide" || type.key === "obelisque")) {
    values.pente = `${nombre(sk.angle, 1)}° (${nombreFr(sk.s, 2)} paumes de recul par coudée de montée)`;
  }

  /* La règle du tiers central juge l'édifice debout : la largeur qui porte
     la charge, le décentrement équivalent à l'état observé, la limite B/6. */
  const B = (baseM > 0 && (type.key === "pyramide" || type.key === "obelisque")
    ? baseM
    : largeurM > 0
      ? largeurM
      : epaisseurM);
  const limite = B / 6;
  const decentrement = B / etatDef.part;
  const tient = decentrement < limite;
  const assiseChiffres = `Le décentrement équivalent est de ${nombre(decentrement)} m pour un noyau central de ${nombre(limite)} m.`;
  values.assise = `${assiseChiffres} ${tient ? "La charge reste au tiers central et le joint reste comprimé." : "La charge quitte le tiers central et le joint s'ouvre."}`;

  const verdict: ArchiExistant["verdict"] = tient
    ? etatDef.key === "aucune"
      ? "stable"
      : "a_verifier"
    : "renversement";
  const verdictLabel =
    verdict === "stable"
      ? "L'édifice tient : le joint reste au tiers central."
      : verdict === "a_verifier"
        ? "L'édifice tient encore, mais il fatigue : il faut le surveiller de près."
        : "L'édifice fatigue : le joint sort du noyau central.";
  const verdictPicto =
    verdict === "renversement"
      ? "/img/pictos/stello_verdict_defavorable.png"
      : verdict === "a_verifier"
        ? "/img/pictos/stello_verdict_conditionne.png"
        : "/img/pictos/stello_verdict_favorable.png";

  const mesures: ArchiExistant["mesures"] = [
    { label: "Joints à vif", texte: "Relevez tous les joints sortis de leur assise. La pierre aime la compression et craint la traction : toute traction visible se reprend.", picto: "/img/pictos/archi_mur.png" },
    { label: "Cordeau annuel", texte: "Une fois l'an, re-tracez le cordeau à treize nœuds sur le tracé noté et contrôlez la pente. Ce qui a bougé se voit au cordeau avant de se voir à l'œil.", picto: "/img/pictos/archi_cordeau.png" },
    { label: "Fissures", texte: "Marchez l'édifice de fond en comble : toute fissure se mesure, se date et se note. La fissure qui grandit entre deux visites parle de la charge.", picto: "/img/pictos/archi_coudée.png" },
    { label: "Eaux", texte: "Chassez les eaux qui s'installent au pied et sur le dos de l'ouvrage. L'eau qui reste est la seule qui gagne contre la pierre.", picto: "/img/pictos/rit_purification.png" },
  ];

  const rites: RiteStep[] = [
    { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Purifiez les mains et le cordeau avant la visite annuelle : l'édifice se mesure propre." },
    { picto: "/img/pictos/rit_libation.png", label: "Rendre", texte: "Versez un peu d'eau au pied du pilier le jour de la visite : l'ouvrage qui tient se remercie." },
    { picto: "/img/pictos/rit_offrande.png", label: "Offrir", texte: "Posez une offrande au pied de l'ouvrage à la clôture de la visite annuelle." },
    { picto: "/img/pictos/med_amulette_djed.png", label: "Tenir", texte: "Gardez l'amulette djed sur le chantier entre deux visites : ce qui tient se garde debout." },
  ];

  const diagnostic = [
    `Voici l'édifice debout : ${type.label}. Les mesures relevées sont les suivantes : ${cotesDites.join(", ")}. Son volume est de ${values.volume} et sa masse de ${values.masse} de ${materiau.label.toLowerCase()}.`,
    sk ? `La pente relevée se règle à ${values.pente}.` : "",
    `L'état relevé est : « ${etatDef.label} ». ${etatDef.note}`,
    `La règle du tiers central juge l'assise. ${tient ? "La charge reste dans le tiers central et l'édifice tient." : "La charge quitte le tiers central et l'édifice fatigue."} ${assiseChiffres}`,
  ].filter(Boolean).join(" ");

  const prescription = [
    verdict === "renversement"
      ? "Faites reprendre avant d'entretenir : élargissez la base, recentrez la charge ou étayez. L'entretien ordinaire ne corrige pas un défaut d'assise, et l'architecte responsable décide sur site."
      : verdict === "a_verifier"
        ? "Surveillez et entretenez. Voici les mesures à tenir. " + mesures.map((mesure) => `${mesure.label}. ${mesure.texte}`).join(" ") + " Les fissures fines se mesurent et se datent à chaque visite : ce qui grandit parle de la charge."
        : "Entretenez l'ouvrage. Voici les mesures à tenir. " + mesures.map((mesure) => `${mesure.label}. ${mesure.texte}`).join(" "),
    etapesRituelles(rites),
  ].join(" ");

  return {
    usage: "existant",
    type: { key: type.key, label: type.label, picto: type.picto },
    materiau: { key: materiau.key, label: materiau.label, picto: materiau.picto, sigma: materiau.sigma },
    etat: { key: etatDef.key, label: etatDef.label, note: etatDef.note },
    values,
    verdict,
    verdictLabel,
    verdictPicto,
    mesures,
    rites,
    rituel: rituelForEntite("Osiris"),
    diagnostic,
    prescription,
    /* Conseil propre au client : SON édifice, SES mesures relevées, SON état
       observé et la conduite de visite annuelle qui en découle. */
    conseil: [
      `Votre ${type.label.toLowerCase().split(",")[0]} se visite chaque année au cordeau${sk ? `, avec une pente à re-tracer à ${values.pente}` : ""}. Son volume est de ${values.volume} et il est bâti en ${materiau.label.toLowerCase()}. Ce qui a bougé se voit au cordeau avant de se voir à l'œil.`,
      verdict === "stable"
        ? `Avec l'état que vous relevez (${etatDef.label.toLowerCase()}), la charge reste au tiers central. Notez la visite du jour avec sa date et ses mesures : ce qui est vérifié un an se compare l'année suivante. La règle reste le juge : l'œil flatte, le cordeau dit vrai.`
        : verdict === "a_verifier"
          ? `Avec l'état que vous relevez (${etatDef.label.toLowerCase()}), l'édifice tient encore mais il glisse déjà vers le bord du tiers central. Rapprochez les visites et datez chaque fissure : la fissure qui grandit appelle l'architecte responsable avant la prochaine saison.`
          : `Avec l'état que vous relevez (${etatDef.label.toLowerCase()}), la charge quitte le tiers central. Faites reprendre la charge avant toute autre chose et convoquez l'architecte responsable : l'entretien ordinaire ne corrige pas un défaut d'assise.`,
      "Fissures et eaux se notent à chaque visite, datées : c'est le carnet de l'édifice, et il fait la mémoire du chantier.",
    ].join(" "),
    source:
      "Archimétrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (chapitres 9, 14 à 17 et 19) : examen d'un édifice debout, règle du tiers central et entretien.",
  };
}

/* ————— Objectif 4 : le rite de fondation et consécration ————— */

export type ArchiFondation = {
  usage: "fondation";
  type: { key: string; label: string; picto: string };
  intention: { key: string; label: string; note: string };
  materiau: { key: string; label: string; picto: string };
  dateRite: string | null;
  jourRite: JourArchi | null;
  etapes: { picto: string; label: string; texte: string }[];
  rituel: Rituel | null;
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/** Rite de fondation et consécration : la conduite réglée du chantier sacré,
 * pas à pas, avec le jour faste choisi, la parole de fondation et les cotes
 * du tracé conformes à l'intention du client. */
export function fondationArchi(input: {
  type: string;
  intention?: string;
  materiau: string;
  dateRite?: string | null;
}): ArchiFondation {
  const type = ARCHI_TYPES.find((item) => item.key === input.type) ?? ARCHI_TYPES[0];
  const intention = intentionDe(type.key, input.intention);
  const materiau = ARCHI_MATERIALS.find((item) => item.key === input.materiau) ?? ARCHI_MATERIALS[0];

  let jourRite: JourArchi | null = null;
  if (input.dateRite && /^\d{4}-\d{2}-\d{2}$/.test(input.dateRite)) {
    jourRite = jourArchi(input.dateRite, "le rite de fondation").jour;
  }

  /* Les cotes du tracé, dites dans les deux mesures : le cordeau tend le
     rectangle du canon, les dépôts se posent aux quatre angles. */
  const c = intention.cotes;
  const formeTrac = c.base
    ? { forme: "la base carrée", a: coteLongueur(c.base), b: coteLongueur(c.base) }
    : { forme: "le rectangle", a: coteLongueur(c.longueur ?? 0), b: coteLongueur(c.largeur ?? 0) };
  const trace = `Tendez le cordeau à treize nœuds sur ${formeTrac.forme} de ${formeTrac.a.moderne} × ${formeTrac.b.moderne} (${formeTrac.a.pharaonique} × ${formeTrac.b.pharaonique}), avec des segments de 3, 4 et 5 : l'angle droit se tient seul. Notez le tracé côté corde.`;

  const etapes: ArchiFondation["etapes"] = [
    {
      picto: jourRite?.statut === "funeste" ? "/img/pictos/jour_funeste.png" : "/img/pictos/jour_faste.png",
      label: "Choisir le jour",
      texte: jourRite
        ? jourRite.statut === "funeste"
          ? `Le ${formatDate(jourRite.dateIso)} est un jour funeste : le rite ne s'ouvre pas ce jour-là. Reportez-le au premier jour faste, que le calendrier indique.`
          : `Le jour choisi est le ${formatDate(jourRite.dateIso)}. ${jourRite.note}`
        : "Choisissez un jour faste, de préférence pendant la saison qui porte les travaux : le calendrier des travaux le dit.",
    },
    { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Purifiez le lieu, les outils et les mains : aspergez de l'eau claire aux quatre côtés du chantier." },
    { picto: "/img/pictos/archi_cordeau.png", label: "Tracer", texte: trace },
    { picto: "/img/pictos/rit_fondation.png", label: "Déposer", texte: "Déposez aux quatre angles un caillou, un peu de pain et une amulette djed. Les dépôts de fondation se posent avant la première pierre." },
    { picto: "/img/pictos/rit_incantation.png", label: "Dire", texte: "Dites une fois, face au nord et à voix claire : « Ptah a tracé et cela tient : mon trait est juste, mon ouvrage tient. »" },
    { picto: type.picto, label: "Poser", texte: `Posez la première pierre de l'ouvrage en ${materiau.label.toLowerCase()}, au niveau, sans précipiter les assises suivantes.` },
    { picto: "/img/pictos/rit_natte.png", label: "Noter", texte: "Notez sur le carnet de chantier la date, le tracé avec ses cotes (en mètres, et la mesure du cordeau entre parenthèses), les dépôts posés et la parole dite." },
  ];

  const diagnostic = [
    `Le rite de fondation est préparé pour l'édifice suivant : ${type.label}. L'intention visée est la suivante : ${intention.label}. ${intention.note}. Le matériau retenu est le ${materiau.label.toLowerCase()} : il porte ${materiau.sigma} en compression et son usage est le suivant : ${materiau.usage.toLowerCase()}.`,
    `Le tracé qui porte le rite est le suivant. ${trace}`,
    jourRite
      ? `Voici le jour choisi. ${jourRite.note}`
      : "Le jour reste à choisir : le rite s'ouvre sur un jour favorable, choisi au calendrier des travaux.",
  ].join(" ");

  const prescription = [
    "Voici la conduite du rite, étape par étape. " +
      etapes.map((etape, i) => `${i === 0 ? "Première étape" : `Étape ${i + 1}`} : ${etape.label.toLowerCase()}. ${etape.texte}`).join(" "),
    `Règle du matériau : la pierre aime la compression et craint la traction. Tenez les joints à vif au tiers central, respectez la pente prévue et ne chargez pas les assises fraîches.`,
  ].join(" ");

  const rites: RiteStep[] = etapes.map((etape) => ({ picto: etape.picto, label: etape.label, texte: etape.texte }));

  return {
    usage: "fondation",
    type: { key: type.key, label: type.label, picto: type.picto },
    intention: { key: intention.key, label: intention.label, note: intention.note },
    materiau: { key: materiau.key, label: materiau.label, picto: materiau.picto },
    dateRite: input.dateRite && /^\d{4}-\d{2}-\d{2}$/.test(input.dateRite) ? input.dateRite : null,
    jourRite,
    etapes,
    rituel: rituelForEntite("Ptah"),
    diagnostic,
    prescription,
    /* Conseil propre au client : SON édifice projeté — avec l'intention qu'il
       vise — et SON jour de rite choisi ou à choisir. */
    conseil: [
      `Votre fondation (${type.label.toLowerCase()}) vise l'objectif suivant : ${intention.label}. Elle se fait une fois et ne se refait pas : chaque pas se fait dans l'ordre, du tracé au cordeau jusqu'à la première pierre.`,
      jourRite
        ? jourRite.statut === "funeste"
          ? `Le jour choisi, le ${formatDate(jourRite.dateIso)}, est funeste. Reportez le rite au premier jour faste que le calendrier indique : une fondation ouverte sur un jour lourd pèse sur l'ouvrage entier.`
          : `Le ${formatDate(jourRite.dateIso)} tient le rite : ouvrez ce jour-là, et gardez le carnet de chantier ouvert dès le premier pas, avec la date, le tracé, les dépôts posés et la parole dite.`
        : "Choisissez le jour faste au calendrier avant de préparer quoi que ce soit : la date fait partie de la fondation.",
      "L'architecte responsable porte la décision ; le rite tient l'ouvrage droit, le cordeau le tient juste.",
    ].join(" "),
    source:
      "Archimétrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (chapitres 14 et 19) : conduite du chantier sacré, cordeau à treize nœuds et rites de fondation.",
  };
}
