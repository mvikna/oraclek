/* Médicométrie — objectifs de sollicitation de l'oracle au-delà de l'examen
 * du malade (Prof. Achiepo Yapó, Médicométrie, Maison de Vie IKNA, 2026,
 * chapitres 3, 9.4, 25, 26, 27) :
 *   1. examiner un malade (examen — lecture classique de la table des cas) ;
 *   2. relire une maladie révolue (passe) : la table relit les signes
 *      consignés, dit ce que le verdict portait, vérifie la conduite par les
 *      suites et prescrit consolidation et prévention de rechute ;
 *   3. consultation de prévention (prevention) : aucun signe n'est examiné,
 *      aucun diagnostic n'est posé — les risques de la saison et la
 *      prescription préventive physique et rituelle ;
 *   4. suivre un traitement (suivi) : la prescription en cours est vérifiée,
 *      poursuivie ou reprise — rite d'achèvement.
 * La règle du manuel reste entière : les symptômes ne sont pas un diagnostic,
 * le diagnostic se lit dans la table des cas et le verdict se calcule au score
 * consigné ; la prescription porte toujours deux volets, physique et rituel. */

import {
  MED_AMULETTES,
  MED_INCANTATION_REMEDE,
  MED_SAISONS,
  readMedicométrie,
  type MedAmulette,
  type MedInput,
  type MedReading,
  type MedSaison,
} from "./medicometrie";
import { rituelForEntite, type Rituel } from "./stellometrie-rituels";
import type { RiteStep } from "./onirometrie";

export type MedUsage = "examen" | "passe" | "prevention" | "suivi";

export const MED_USAGES: { key: MedUsage; label: string; description: string; picto: string }[] = [
  {
    key: "examen",
    label: "Examiner un malade",
    description:
      "Le patient raconte, l'examen s'adapte à chaque cas coché, le verdict se lit dans la table des cas et la prescription découle du cas — traitement et rite.",
    picto: "/img/pictos/med_usage_examen.png",
  },
  {
    key: "passe",
    label: "Relire une maladie révolue",
    description:
      "Une maladie déjà survenue, à une date passée : les signes relevés à l'époque se relisent, le verdict se redit, confronte les suites, puis prescrit consolidation et prévention de rechute.",
    picto: "/img/pictos/med_usage_passe.png",
  },
  {
    key: "prevention",
    label: "Consultation de prévention",
    description:
      "Aucun signe n'est examiné et aucun diagnostic n'est posé : les risques de la saison, la prescription préventive physique et rituelle, et le moment de revenir à l'examen.",
    picto: "/img/pictos/med_usage_prevention.png",
  },
  {
    key: "suivi",
    label: "Suivre un traitement",
    description:
      "Une prescription en cours : la conduite tenue est vérifiée (posologie, heures, durée), le remède est poursuivi ou repris, et le rite d'achèvement clôt le traitement.",
    picto: "/img/pictos/med_usage_suivi.png",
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

function amuletteFor(clef: string): MedAmulette {
  return MED_AMULETTES[clef] ?? MED_AMULETTES.ankh;
}

function voletRituel(rites: RiteStep[]): string {
  return "Le rite — " + rites.map((rite) => `${rite.label} : ${rite.texte}`).join(" ");
}

/* ————— Objectif 2 : la relecture d'une maladie révolue ————— */

export type MedPasseResult = {
  usage: "passe";
  reading: MedReading;
  dateDebut: string;
  dateFin: string;
  suites: "guerie" | "trainee" | "revenue" | "inconnu";
  suitesLabel: string;
  verdictPasse: {
    key: "conforme" | "traitee" | "charge" | "a_verifier";
    label: string;
    picto: string;
    phrase: string;
  };
  rites: RiteStep[];
  rituel: Rituel | null;
};

export const MED_SUITES: { key: MedPasseResult["suites"]; label: string }[] = [
  { key: "guerie", label: "La maladie est passée — le malade est guéri" },
  { key: "trainee", label: "La maladie traîne — elle ne veut pas partir" },
  { key: "revenue", label: "La maladie est revenue — elle est repartie après l'accalmie" },
  { key: "inconnu", label: "Lecture à froid — les suites ne sont pas dites" },
];

/** Relecture d'une maladie révolue : le verdict se relit dans la table des
 * cas (les signes consignés à l'époque), les suites vérifient la conduite,
 * la prescription consolide et prévient la rechute — physique et rituel. */
export function medicometriePasse(input: MedInput & {
  dateDebut: string;
  dateFin?: string;
  suites?: MedPasseResult["suites"];
}): MedPasseResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateDebut)) {
    throw new Error("Renseignez la période de la maladie passée (jour, mois et année).");
  }
  const reading = readMedicométrie(input);
  const suites = input.suites ?? "inconnu";
  const suitesLabel = MED_SUITES.find((item) => item.key === suites)?.label ?? MED_SUITES[3].label;
  const verdictGlobal = reading.verdictGlobal;

  let verdictPasse: MedPasseResult["verdictPasse"];
  if (suites === "inconnu") {
    verdictPasse = {
      key: "a_verifier",
      label: "Lecture à froid — la conduite reste à vérifier par les suites",
      picto: "/img/pictos/qmark.png",
      phrase:
        "Les signes relevés à l'époque se relisent sans savoir ce qui s'est passé ensuite : notez cette relecture et confrontez-la à la suite dès que vous la connaîtrez.",
    };
  } else if (suites === "guerie" && verdictGlobal.key === "A1") {
    verdictPasse = {
      key: "conforme",
      label: "Le verdict favorable s'est tenu — la lecture avait vu juste",
      picto: "/img/pictos/med_verdict_favorable.png",
      phrase:
        "Le verdict favorable s'est tenu : la maladie est passée comme la lecture l'annonçait. La conduite prescrite a porté — retenez-la comme règle.",
    };
  } else if (suites === "guerie") {
    verdictPasse = {
      key: "traitee",
      label: "La maladie est passée malgré la réserve du verdict",
      picto: "/img/pictos/med_verdict_favorable.png",
      phrase:
        "La guérison a dépassé ce que le verdict laissait attendre : notez ce cas pour l'enseignement — la règle se corrige par écrit et par le praticien responsable.",
    };
  } else if (suites === "trainee") {
    verdictPasse = {
      key: "traitee",
      label: "La maladie traîne — la conduite se reprend au complet",
      picto: "/img/pictos/med_verdict_incertain.png",
      phrase:
        "Le verdict reste suspendu : le traitement se reprend depuis le début — posologie exacte, heures, durée — et le rite se vérifie (purification faite, amulette portée, formules dites).",
    };
  } else if (suites === "revenue") {
    verdictPasse = {
      key: "charge",
      label: "La maladie est revenue — la rechute se prévient maintenant",
      picto: "/img/pictos/med_verdict_defavorable.png",
      phrase:
        "L'accalmie n'était pas la guérison : la rechute se prévient par la saison (risques de la période) et par un rite de garde prolongé — la prévention se prescrit en même temps que la reprise du traitement.",
    };
  } else {
    verdictPasse = {
      key: "a_verifier",
      label: "Lecture à froid — la conduite reste à vérifier par les suites",
      picto: "/img/pictos/qmark.png",
      phrase:
        "Les suites ne sont pas dites : notez cette relecture et vérifiez-la dès que vous connaîtrez la suite.",
    };
  }

  const rites: RiteStep[] = [];
  if (suites === "guerie") {
    rites.push(
      { picto: "/img/pictos/rit_offrande.png", label: "Remercier", texte: "offrande posée sur une natte neuve pour la guérison — remerciement noté sur la fiche du malade." },
      { picto: "/img/pictos/rit_libation.png", label: "Verser l'eau", texte: "verser l'eau claire en un filet continu le jour de la clôture de la maladie." },
      { picto: "/img/pictos/med_amulette_djed.png", label: "Consolider", texte: "amulette djed portée quinze jours après la guérison — ce qui s'est redressé reste droit." },
    );
  } else if (suites === "revenue") {
    rites.push(
      { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "purification du malade et de sa maison au début de la reprise du traitement." },
      { picto: "/img/pictos/rit_incantation.png", label: "Conjurer", texte: MED_INCANTATION_REMEDE },
      { picto: "/img/pictos/med_amulette_oudjat.png", label: "Garder", texte: "amulette oudjat portée sans interruption jusqu'à la guérison confirmée — la garde ne s'interrompt pas à l'accalmie." },
    );
  } else {
    rites.push(
      { picto: "/img/pictos/rit_natte.png", label: "Noter", texte: "relecture notée sur la fiche du malade avec sa date ; les suites la vérifieront." },
    );
  }

  const prescPhysique =
    suites === "guerie"
      ? "Ce qu'il faut faire — consolider : alimentation régulière et eau décantée pendant quinze jours, repos gardé, cause de la saison évitée ; aucun nouveau remède ne se déduit d'une maladie révolue sans ses signes."
      : suites === "revenue"
        ? "Ce qu'il faut faire — reprendre le traitement au complet et prévenir : la prévention de la saison s'ajoute au traitement (eau décantée ou bouillie, linge sec, ombre selon la période), sans jamais inventer de remède."
        : "Ce qu'il faut faire — reprendre le traitement depuis le début si le malade le reprend : posologie exacte, heures, durée — rien ne se juge à moitié fait.";

  const diagnostic = [
    `Relecture d'une maladie révolue${input.dateFin && input.dateFin !== input.dateDebut ? ` du ${formatDate(input.dateDebut)} au ${formatDate(input.dateFin)}` : ` du ${formatDate(input.dateDebut)}`}${input.motif ? ` (${input.motif})` : ""}.`,
    reading.diagnostic,
    verdictPasse.phrase,
  ].join(" ");

  const prescription = [prescPhysique, voletRituel(rites)].join(" ");

  /* Conseil propre au patient : SA maladie datée, SES suites rapportées, la
     conduite de suite et le moment de revenir à l'examen. */
  const conseil = [
    suites === "guerie"
      ? `La maladie du ${formatDate(input.dateDebut)} est passée : ce que le verdict annonçait et que la vie a confirmé devient une règle notée sur la fiche du malade — c'est elle qui guidera la prochaine fois.`
      : suites === "revenue"
        ? `La maladie revenue depuis le ${formatDate(input.dateDebut)} prévient : la garde rituelle ne s'interrompt pas à l'accalmie, et la prévention de la saison continue après la guérison confirmée.`
        : suites === "trainee"
          ? `La maladie traîne depuis le ${formatDate(input.dateDebut)} : si après la reprise complète elle traîne encore, reprenez l'examen adapté — les signes se relèvent à nouveau et le verdict se relit.`
          : `La relecture du ${formatDate(input.dateDebut)} reste ouverte : confrontez-la aux suites dès que vous les connaîtrez, et notez la leçon au fur et à mesure.`,
    suites === "trainee"
      ? "Le suivi se note fiche après fiche : si la maladie traîne encore après la reprise complète, l'examen adapté se reprend sans attendre."
      : "Le suivi se note fiche après fiche : au premier signe nouveau, revenir à l'examen — la prévention prépare, l'examen juge.",
  ].join(" ");

  return {
    usage: "passe",
    reading,
    dateDebut: input.dateDebut,
    dateFin: input.dateFin && input.dateFin >= input.dateDebut ? input.dateFin : input.dateDebut,
    suites,
    suitesLabel,
    verdictPasse,
    rites,
    rituel: rituelForEntite("Imhotep"),
  };
}

/* ————— Objectif 3 : la consultation de prévention ————— */

export type MedPreventionResult = {
  usage: "prevention";
  saison: MedSaison;
  risques: { label: string; texte: string; picto: string }[];
  mesures: { label: string; texte: string; picto: string }[];
  amulette: MedAmulette;
  rites: RiteStep[];
  rituel: Rituel | null;
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/* Les risques et mesures préventives par saison — le contexte saisonnier du
 * Papyrus Ebers (chapitre 9.4) développé en conduite de prévention. */
const PREVENTION_PAR_SAISON: Record<
  string,
  {
    risques: { label: string; texte: string; picto: string }[];
    mesures: { label: string; texte: string; picto: string }[];
    amulette: string;
    garde: string;
  }
> = {
  akhet: {
    risques: [
      { label: "Eaux contaminées", texte: "la crue mêle les eaux : fièvres et maladies intestinales montent avec elle", picto: "/img/pictos/med_digestif.png" },
      { label: "Parasitoses", texte: "les eaux dormantes portent les vers et la bilharziose au bain et au champ", picto: "/img/pictos/med_parasites.png" },
      { label: "Paludisme", texte: "les moustiques de la crue piquent au soir : fièvre qui revient par accès", picto: "/img/pictos/med_paludisme.png" },
    ],
    mesures: [
      { label: "Eau décantée", texte: "puiser l'eau le matin, la laisser décanter dans une cruche couverte, la boire sans remuer la lie — et la faire bouillir si la crue est forte", picto: "/img/pictos/rit_purification.png" },
      { label: "Eaux dormantes", texte: "ne pas se baigner dans les eaux dormantes ni s'y laver les plaies ; marcher botté dans les champs inondés", picto: "/img/pictos/med_vessie.png" },
      { label: "Nuit gardée", texte: "moustiquaire ou fumée d'encens au coucher ; les fenêtres se ferment au crépuscule", picto: "/img/pictos/rit_lampe.png" },
      { label: "Cuisson", texte: "cuire tout ce qui se mange pendant la crue ; rien de cru, rien trempé d'eau suspecte", picto: "/img/pictos/med_digestif.png" },
    ],
    amulette: "ankh",
    garde: "la vie se garde au bord des eaux : l'amulette ankh se porte à même la peau pendant toute la crue",
  },
  peret: {
    risques: [
      { label: "Maladies oculaires", texte: "poussières et vents secs portent le trachome et les yeux qui collent au matin", picto: "/img/pictos/med_conjonctivite.png" },
      { label: "Infections respiratoires", texte: "les vents froids du matin et les fumées des braseros fatiguent la gorge et la poitrine", picto: "/img/pictos/med_toux.png" },
      { label: "Rhumatismes", texte: "les joints se crispent au froid et à l'humidité du sol au réveil", picto: "/img/pictos/med_arthrose.png" },
    ],
    mesures: [
      { label: "Yeux lavés", texte: "laver les yeux à l'eau claire matin et soir, chacun avec son linge — jamais le même linge pour deux personnes", picto: "/img/pictos/rit_purification.png" },
      { label: "Vents du matin", texte: "protéger la gorge et la poitrine du vent du matin par un linge sec ; sortir réchauffé, pas à jeun", picto: "/img/pictos/med_toux.png" },
      { label: "Sol et corps", texte: "dormir sur natte surélevée, hors de l'humidité du sol ; étirer les joints au réveil avant l'effort", picto: "/img/pictos/rit_natte.png" },
      { label: "Fumées", texte: "aérer la pièce entre les feux ; ne pas garder les petits enfants dans la fumée du brasero", picto: "/img/pictos/rit_encens.png" },
    ],
    amulette: "oudjat",
    garde: "l'œil se garde au temps des poussières : l'amulette oudjat se porte au cou pendant toute la germination",
  },
  shemou: {
    risques: [
      { label: "Maladies de la peau", texte: "sueur, poussière et soleil portent les dartres, la gale et les plaies qui s'infectent", picto: "/img/pictos/med_gale.png" },
      { label: "Déshydratation", texte: "la grande chaleur vide le corps : soif sèche, urine foncée, vertiges au lever", picto: "/img/pictos/med_urinaire.png" },
      { label: "Coups de chaleur", texte: "le travail au plein soleil frappe la tête : peau brûlante, corps qui ne sue plus", picto: "/img/pictos/med_bruleure.png" },
    ],
    mesures: [
      { label: "Ombre et heures", texte: "travailler tôt et tard, garder l'ombre au plein midi ; rien de lourd à la chaleur haute", picto: "/img/pictos/med_saison_shemou.png" },
      { label: "Boire à volonté", texte: "eau décantée à volonté, avec une pincée de sel et un peu de miel à la journée longue ; ne jamais couper la soif", picto: "/img/pictos/rit_purification.png" },
      { label: "Peau lavée et huilée", texte: "se laver au soir et huiler la peau après le bain — la peau huilée résiste à la poussière et au soleil", picto: "/img/pictos/med_pommade.png" },
      { label: "Linge mouillé", texte: "linge mouillé sur la nuque au travail ; les petits et les vieux à l'ombre la journée longue", picto: "/img/pictos/rit_natte.png" },
    ],
    amulette: "ouas",
    garde: "la force se garde au temps de la récolte : l'amulette ouas se porte au bras pendant toute la saison",
  },
};

/** Consultation de prévention : aucun signe n'est examiné, aucun diagnostic
 * n'est posé — les risques de la saison, la conduite préventive physique et
 * le volet rituel de garde, avec le moment de revenir à l'examen. */
export function medicometriePrevention(input: {
  saison: string;
  posologie?: string;
  motif?: string;
}): MedPreventionResult {
  const saison = MED_SAISONS.find((item) => item.key === input.saison);
  if (!saison) {
    throw new Error("Choisissez la saison de la consultation préventive.");
  }
  const regle = PREVENTION_PAR_SAISON[saison.key] ?? PREVENTION_PAR_SAISON.akhet;
  const amulette = amuletteFor(regle.amulette);
  const rituel = rituelForEntite("Bastet");

  const rites: RiteStep[] = [
    { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "purification de la maison au début de la saison : sols lavés, eaux de lavage rendues au dehors, jamais gardées dedans." },
    { picto: amulette.picto, label: "Porter", texte: `${regle.garde}.` },
    { picto: "/img/pictos/rit_incantation.png", label: "Conjurer", texte: "formule de garde dite à la première prise du jour : « Ce remède est efficace » se dit pour le remède ; pour la maison, nommer la saison et la conduite tenue, une fois, à voix claire." },
    { picto: "/img/pictos/rit_offrande.png", label: "Offrir", texte: "offrande du début de saison posée sur natte neuve — la garde se demande, elle ne s'impose pas." },
  ];

  const diagnostic = [
    "Consultation de prévention : aucun signe n'est examiné et aucun diagnostic n'est posé — la prévention prépare, l'examen juge.",
    `Saison : ${saison.label} — ${saison.note}.`,
    `Risques de la saison : ${regle.risques.map((risque) => `${risque.label.toLowerCase()} (${risque.texte})`).join(" ; ")}.`,
  ].join(" ");

  const prescription = [
    "Ce qu'il faut faire — " +
      regle.mesures.map((mesure) => `${mesure.label} : ${mesure.texte}`).join(" ; ") +
      ".",
    voletRituel(rites),
  ].join(" ");

  /* Conseil propre au client : SA saison et SA garde quotidienne, avec les
     premiers signes qui ramènent à l'examen — pas une maxime générale. */
  const signesSaison =
    saison.key === "akhet"
      ? "fièvre, ventre qui coule, fatigue au bord des eaux"
      : saison.key === "peret"
        ? "œil qui colle, gorge qui pique, joint qui bloque au réveil"
        : "plaie qui rougit, soif sèche, vertige au soleil";
  const conseil = [
    `Votre garde se règle sur la saison : ${saison.label.toLowerCase()}${input.motif ? ` (votre demande : « ${input.motif} »)` : ""}. Elle se tient tous les jours, pas une fois pour toutes — ${regle.garde}.`,
    `Au premier signe — ${signesSaison} — venir à l'examen adapté : les symptômes ne sont pas un diagnostic, et le diagnostic se lit à l'examen.`,
  ].join(" ");

  return {
    usage: "prevention",
    saison,
    risques: regle.risques,
    mesures: regle.mesures,
    amulette,
    rites,
    rituel,
    diagnostic,
    prescription,
    conseil,
    source:
      "Médicométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026.",
  };
}

/* ————— Objectif 4 : le suivi d'un traitement ————— */

export type MedSuiviResult = {
  usage: "suivi";
  reading: MedReading;
  conforme: "oui" | "partiel" | "non";
  conformeLabel: string;
  effets: "amelioration" | "stable" | "aggravation";
  effetsLabel: string;
  verdictSuivi: {
    key: "poursuivre" | "surveiller" | "reprendre" | "reexaminer";
    label: string;
    picto: string;
    phrase: string;
  };
  rites: RiteStep[];
  rituel: Rituel | null;
};

export const MED_CONFORMES: { key: MedSuiviResult["conforme"]; label: string }[] = [
  { key: "oui", label: "Oui — fiche, posologie, heures et durée tenues" },
  { key: "partiel", label: "En partie — des prises manquées ou la durée coupée" },
  { key: "non", label: "Non — la conduite n'est pas tenue" },
];

export const MED_EFFETS: { key: MedSuiviResult["effets"]; label: string }[] = [
  { key: "amelioration", label: "Les signes reculent — le remède agit" },
  { key: "stable", label: "Les signes se tiennent — ni mieux, ni pire" },
  { key: "aggravation", label: "Les signes montent — le corps va plus mal" },
];

/** Suivi d'un traitement : la conduite tenue est vérifiée contre la fiche,
 * le remède est poursuivi, surveillé ou repris — et le rite d'achèvement
 * clôt le traitement. Le verdict de la table reste l'autorité de départ. */
export function medicometrieSuivi(input: MedInput & {
  conforme?: MedSuiviResult["conforme"];
  effets?: MedSuiviResult["effets"];
}): MedSuiviResult {
  const reading = readMedicométrie(input);
  const conforme = input.conforme ?? "oui";
  const effets = input.effets ?? "stable";
  const conformeLabel = MED_CONFORMES.find((item) => item.key === conforme)?.label ?? MED_CONFORMES[0].label;
  const effetsLabel = MED_EFFETS.find((item) => item.key === effets)?.label ?? MED_EFFETS[1].label;

  let verdictSuivi: MedSuiviResult["verdictSuivi"];
  if (effets === "aggravation") {
    verdictSuivi = {
      key: "reexaminer",
      label: "Reprendre l'examen — le verdict se relit, il ne se force pas",
      picto: "/img/pictos/med_verdict_defavorable.png",
      phrase:
        "Si les signes montent sous traitement, le verdict se relit : reprendre l'examen adapté, relever les signes à nouveau et relire le verdict — le praticien responsable décide, jamais le remède ne se remplace à moitié fait.",
    };
  } else if (conforme === "non" || conforme === "partiel") {
    verdictSuivi = {
      key: "reprendre",
      label: "Reprendre la fiche au complet — rien ne se juge à moitié fait",
      picto: "/img/pictos/med_verdict_incertain.png",
      phrase:
        "La conduite n'est pas tenue : ni le remède ni le rite ne se jugent alors — le traitement se reprend depuis le début, posologie exacte, heures, durée, et le rite avec lui.",
    };
  } else if (effets === "amelioration") {
    verdictSuivi = {
      key: "poursuivre",
      label: "Poursuivre — jusqu'au bout de la durée prescrite",
      picto: "/img/pictos/med_verdict_favorable.png",
      phrase:
        "La conduite est tenue et le remède agit : poursuivre jusqu'au bout de la durée prescrite — l'accalmie ne ferme pas le traitement.",
    };
  } else {
    verdictSuivi = {
      key: "surveiller",
      label: "Poursuivre et surveiller — puis reconsulter à la fin de la durée",
      picto: "/img/pictos/med_verdict_incertain.png",
      phrase:
        "Le remède tient sans gagner : poursuivre la conduite exacte et surveiller de près ; à la fin de la durée, revenir — les signes se relèvent à nouveau et le verdict se relit.",
    };
  }

  const rites: RiteStep[] = [];
  if (verdictSuivi.key === "poursuivre" || verdictSuivi.key === "surveiller") {
    rites.push(
      { picto: "/img/pictos/med_amulette_djed.png", label: "Tenir", texte: "amulette djed portée jusqu'à la fin de la durée — ce qui est engagé reste debout." },
      { picto: "/img/pictos/rit_natte.png", label: "Cocher", texte: "chaque prise se coche sur la fiche du malade ; la liste du traitement se garde près du lit." },
      { picto: "/img/pictos/rit_offrande.png", label: "Achever", texte: "à la fin de la durée : rite d'achèvement d'Imhotep — la liste du traitement est brûlée en remerciement, prises cochées à l'appui." },
    );
  } else if (verdictSuivi.key === "reprendre") {
    rites.push(
      { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "purification du malade au début de la reprise — la reprise commence nette." },
      { picto: "/img/pictos/rit_incantation.png", label: "Conjurer", texte: MED_INCANTATION_REMEDE },
      { picto: "/img/pictos/rit_natte.png", label: "Cocher", texte: "nouvelle liste posée près du lit : chaque prise se coche, aucune ne se devine." },
    );
  } else {
    rites.push(
      { picto: "/img/pictos/rit_natte.png", label: "Relever à nouveau", texte: "reprendre l'examen adapté et relever les signes à nouveau avant toute autre décision." },
    );
  }

  return {
    usage: "suivi",
    reading,
    conforme,
    conformeLabel,
    effets,
    effetsLabel,
    verdictSuivi,
    rites,
    rituel: rituelForEntite("Imhotep"),
  };
}
