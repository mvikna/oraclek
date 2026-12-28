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
import { capPhrase, rituelForEntite, type Rituel } from "./stellometrie-rituels";
import type { RiteStep } from "./onirometrie";

export type MedUsage = "examen" | "passe" | "prevention" | "suivi";

export const MED_USAGES: { key: MedUsage; label: string; description: string; picto: string }[] = [
  {
    key: "examen",
    label: "Examiner un malade",
    description:
      "Le patient raconte, l'examen s'adapte à chaque cas coché, le verdict se lit dans la table des cas et la prescription découle du cas, traitement et rite compris.",
    picto: "/img/pictos/med_usage_examen.png",
  },
  {
    key: "passe",
    label: "Relire une maladie révolue",
    description:
      "Une maladie déjà survenue, à une date passée : les signes relevés à l'époque se relisent, le verdict se redit, les suites sont confrontées, puis l'oracle prescrit la consolidation et la prévention de rechute.",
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
  return (
    "Le rite se fait ensuite, étape par étape. " +
    rites
      .map(
        (rite, i) =>
          `${i === 0 ? "Première étape" : `Étape ${i + 1}`} : ${rite.label.toLowerCase()}. ${capPhrase(rite.texte)}`,
      )
      .join(" ")
  );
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
  { key: "guerie", label: "La maladie est passée. Le malade est guéri." },
  { key: "trainee", label: "La maladie traîne. Elle ne veut pas partir." },
  { key: "revenue", label: "La maladie est revenue. Elle est repartie après l'accalmie." },
  { key: "inconnu", label: "Lecture à froid. Les suites ne sont pas dites." },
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
      label: "La conduite reste à vérifier par les suites.",
      picto: "/img/pictos/qmark.png",
      phrase:
        "Les signes relevés à l'époque se relisent sans savoir ce qui s'est passé ensuite : notez cette relecture et confrontez-la à la suite dès que vous la connaîtrez.",
    };
  } else if (suites === "guerie" && verdictGlobal.key === "A1") {
    verdictPasse = {
      key: "conforme",
      label: "Le verdict favorable s'est tenu. La lecture avait vu juste.",
      picto: "/img/pictos/med_verdict_favorable.png",
      phrase:
        "Le verdict favorable s'est tenu : la maladie est passée comme la lecture l'annonçait. La conduite prescrite a porté. Retenez-la comme règle.",
    };
  } else if (suites === "guerie") {
    verdictPasse = {
      key: "traitee",
      label: "La maladie est passée malgré la réserve du verdict.",
      picto: "/img/pictos/med_verdict_favorable.png",
      phrase:
        "La guérison a dépassé ce que le verdict laissait attendre : notez ce cas pour l'enseignement. La règle se corrige par écrit et par le praticien responsable.",
    };
  } else if (suites === "trainee") {
    verdictPasse = {
      key: "traitee",
      label: "La maladie traîne. La conduite se reprend au complet.",
      picto: "/img/pictos/med_verdict_incertain.png",
      phrase:
        "Le verdict reste suspendu : le traitement se reprend depuis le début, avec la posologie exacte, les heures et la durée, et le rite se vérifie : purification faite, amulette portée, formules dites.",
    };
  } else if (suites === "revenue") {
    verdictPasse = {
      key: "charge",
      label: "La maladie est revenue. La rechute se prévient maintenant.",
      picto: "/img/pictos/med_verdict_defavorable.png",
      phrase:
        "L'accalmie n'était pas la guérison : la rechute se prévient par la saison (risques de la période) et par un rite de garde prolongé. La prévention se prescrit en même temps que la reprise du traitement.",
    };
  } else {
    verdictPasse = {
      key: "a_verifier",
      label: "La conduite reste à vérifier par les suites.",
      picto: "/img/pictos/qmark.png",
      phrase:
        "Les suites ne sont pas dites : notez cette relecture et vérifiez-la dès que vous connaîtrez la suite.",
    };
  }

  const rites: RiteStep[] = [];
  if (suites === "guerie") {
    rites.push(
      { picto: "/img/pictos/rit_offrande.png", label: "Remercier", texte: "Posez une offrande sur une natte neuve pour remercier de la guérison. Notez ce remerciement sur la fiche du malade." },
      { picto: "/img/pictos/rit_libation.png", label: "Verser l'eau", texte: "Versez l'eau claire en un filet continu le jour de la clôture de la maladie." },
      { picto: "/img/pictos/med_amulette_djed.png", label: "Consolider", texte: "Portez l'amulette djed pendant quinze jours après la guérison. Ce qui s'est redressé reste droit." },
    );
  } else if (suites === "revenue") {
    rites.push(
      { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Purifiez le malade et sa maison au début de la reprise du traitement." },
      { picto: "/img/pictos/rit_incantation.png", label: "Conjurer", texte: `Dites la formule : ${MED_INCANTATION_REMEDE}` },
      { picto: "/img/pictos/med_amulette_oudjat.png", label: "Garder", texte: "Portez l'amulette oudjat sans interruption jusqu'à la guérison confirmée. La garde ne s'interrompt pas à l'accalmie." },
    );
  } else {
    rites.push(
      { picto: "/img/pictos/rit_natte.png", label: "Noter", texte: "Notez cette relecture sur la fiche du malade avec sa date. Les suites la vérifieront." },
    );
  }

  const prescPhysique =
    suites === "guerie"
      ? "Pour consolider, tenez pendant quinze jours une alimentation régulière et une eau décantée, gardez le repos et évitez la cause propre à la saison. Aucun nouveau remède ne se déduit d'une maladie révolue sans ses signes."
      : suites === "revenue"
        ? "Reprenez le traitement au complet et ajoutez la prévention de la saison : eau décantée ou bouillie, linge sec, ombre selon la période. N'inventez jamais de remède."
        : "Si le malade reprend le traitement, il le reprend depuis le début, avec la posologie exacte, les heures et la durée. Rien ne se juge à moitié fait.";

  const diagnostic = [
    `Vous relisez une maladie révolue${input.dateFin && input.dateFin !== input.dateDebut ? `, du ${formatDate(input.dateDebut)} au ${formatDate(input.dateFin)}` : `, du ${formatDate(input.dateDebut)}`}${input.motif ? `, pour le motif suivant : « ${input.motif} »` : ""}.`,
    reading.diagnostic,
    verdictPasse.phrase,
  ].join(" ");

  const prescription = [prescPhysique, voletRituel(rites)].join(" ");

  /* Conseil propre au patient : SA maladie datée, SES suites rapportées, la
     conduite de suite et le moment de revenir à l'examen. */
  const conseil = [
    suites === "guerie"
      ? `La maladie du ${formatDate(input.dateDebut)} est passée. Ce que le verdict annonçait et que la vie a confirmé devient une règle notée sur la fiche du malade : c'est elle qui guidera la prochaine fois.`
      : suites === "revenue"
        ? `La maladie est revenue depuis le ${formatDate(input.dateDebut)}, ce qui avertit : la garde rituelle ne s'interrompt pas à l'accalmie, et la prévention de la saison continue après la guérison confirmée.`
        : suites === "trainee"
          ? `La maladie traîne depuis le ${formatDate(input.dateDebut)}. Si elle traîne encore après la reprise complète, reprenez l'examen adapté : les signes se relèvent à nouveau et le verdict se relit.`
          : `La relecture du ${formatDate(input.dateDebut)} reste ouverte. Confrontez-la aux suites dès que vous les connaîtrez, et notez la leçon au fur et à mesure.`,
    suites === "trainee"
      ? "Le suivi se note fiche après fiche. Si la maladie traîne encore après la reprise complète, l'examen adapté se reprend sans attendre."
      : "Le suivi se note fiche après fiche. Au premier signe nouveau, revenez à l'examen : la prévention prépare, l'examen juge.",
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
      { label: "Eaux contaminées", texte: "La crue mêle les eaux : les fièvres et les maladies intestinales montent avec elle.", picto: "/img/pictos/med_digestif.png" },
      { label: "Parasitoses", texte: "Les eaux dormantes portent les vers et la bilharziose, par le bain comme par le champ.", picto: "/img/pictos/med_parasites.png" },
      { label: "Paludisme", texte: "Les moustiques de la crue piquent le soir : la fièvre revient par accès.", picto: "/img/pictos/med_paludisme.png" },
    ],
    mesures: [
      { label: "Eau décantée", texte: "Puisez l'eau le matin, laissez-la décanter dans une cruche couverte et buvez-la sans remuer la lie. Faites-la bouillir si la crue est forte.", picto: "/img/pictos/rit_purification.png" },
      { label: "Eaux dormantes", texte: "Ne vous baignez pas dans les eaux dormantes et ne vous lavez pas les plaies avec cette eau. Marchez botté dans les champs inondés.", picto: "/img/pictos/med_vessie.png" },
      { label: "Nuit gardée", texte: "Dormez sous moustiquaire ou brûlez de l'encens au coucher. Fermez les fenêtres au crépuscule.", picto: "/img/pictos/rit_lampe.png" },
      { label: "Cuisson", texte: "Faites cuire tout ce qui se mange pendant la crue. Ne mangez rien de cru et rien de trempé dans une eau suspecte.", picto: "/img/pictos/med_digestif.png" },
    ],
    amulette: "ankh",
    garde: "La vie se garde au bord des eaux : l'amulette ankh se porte à même la peau pendant toute la crue.",
  },
  peret: {
    risques: [
      { label: "Maladies oculaires", texte: "Les poussières et les vents secs portent le trachome et les yeux qui collent au matin.", picto: "/img/pictos/med_conjonctivite.png" },
      { label: "Infections respiratoires", texte: "Les vents froids du matin et les fumées des braseros fatiguent la gorge et la poitrine.", picto: "/img/pictos/med_toux.png" },
      { label: "Rhumatismes", texte: "Les articulations se crispent au froid et à l'humidité du sol au réveil.", picto: "/img/pictos/med_arthrose.png" },
    ],
    mesures: [
      { label: "Yeux lavés", texte: "Lavez les yeux à l'eau claire matin et soir, chacun avec son propre linge. Ne partagez jamais le même linge entre deux personnes.", picto: "/img/pictos/rit_purification.png" },
      { label: "Vents du matin", texte: "Protégez la gorge et la poitrine du vent du matin avec un linge sec. Sortez réchauffé, jamais à jeun.", picto: "/img/pictos/med_toux.png" },
      { label: "Sol et corps", texte: "Dormez sur une natte surélevée, hors de l'humidité du sol. Étirez les articulations au réveil avant l'effort.", picto: "/img/pictos/rit_natte.png" },
      { label: "Fumées", texte: "Aérez la pièce entre les feux. Ne gardez pas les petits enfants dans la fumée du brasero.", picto: "/img/pictos/rit_encens.png" },
    ],
    amulette: "oudjat",
    garde: "L'œil se garde au temps des poussières : l'amulette oudjat se porte au cou pendant toute la germination.",
  },
  shemou: {
    risques: [
      { label: "Maladies de la peau", texte: "La sueur, la poussière et le soleil portent les dartres, la gale et les plaies qui s'infectent.", picto: "/img/pictos/med_gale.png" },
      { label: "Déshydratation", texte: "La grande chaleur vide le corps : la soif est sèche, l'urine foncée et les vertiges surviennent au lever.", picto: "/img/pictos/med_urinaire.png" },
      { label: "Coups de chaleur", texte: "Le travail au plein soleil frappe la tête : la peau brûle et le corps ne sue plus.", picto: "/img/pictos/med_bruleure.png" },
    ],
    mesures: [
      { label: "Ombre et heures", texte: "Travaillez tôt et tard, et gardez l'ombre au plein midi. Ne faites rien de lourd à la chaleur haute.", picto: "/img/pictos/med_saison_shemou.png" },
      { label: "Boire à volonté", texte: "Buvez de l'eau décantée à volonté, avec une pincée de sel et un peu de miel pour la journée longue. Ne coupez jamais la soif.", picto: "/img/pictos/rit_purification.png" },
      { label: "Peau lavée et huilée", texte: "Lavez-vous au soir et huilez la peau après le bain. La peau huilée résiste à la poussière et au soleil.", picto: "/img/pictos/med_pommade.png" },
      { label: "Linge mouillé", texte: "Posez un linge mouillé sur la nuque pendant le travail. Gardez les petits et les vieux à l'ombre toute la journée.", picto: "/img/pictos/rit_natte.png" },
    ],
    amulette: "ouas",
    garde: "La force se garde au temps de la récolte : l'amulette ouas se porte au bras pendant toute la saison.",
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
    { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Purifiez la maison au début de la saison : lavez les sols et rejetez les eaux de lavage au dehors, sans les garder dedans." },
    { picto: amulette.picto, label: "Porter", texte: regle.garde },
    { picto: "/img/pictos/rit_incantation.png", label: "Conjurer", texte: "Dites la formule de garde à la première prise du jour : « Ce remède est efficace » pour le remède ; pour la maison, nommez la saison et la conduite tenue, une fois, à voix claire." },
    { picto: "/img/pictos/rit_offrande.png", label: "Offrir", texte: "Posez une offrande du début de saison sur une natte neuve. La garde se demande, elle ne s'impose pas." },
  ];

  const [nomSaison, sousSaison] = saison.label.split(" — ");
  const diagnostic = [
    "Voici une consultation de prévention. Aucun signe n'est examiné et aucun diagnostic n'est posé : la prévention prépare, l'examen juge.",
    `La saison en cours est ${nomSaison}${sousSaison ? `, ${sousSaison}` : ""}. Les affections qu'elle porte surtout sont les suivantes : ${saison.note}.`,
    `Voici les risques de cette saison. ${regle.risques.map((risque) => `${risque.label}. ${risque.texte}`).join(" ")}`,
  ].join(" ");

  const prescription = [
    `Voici les mesures de prévention à tenir pendant cette saison. ${regle.mesures.map((mesure) => `${mesure.label}. ${mesure.texte}`).join(" ")}`,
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
    `Votre garde se règle sur la saison ${nomSaison}${input.motif ? `, pour votre demande « ${input.motif} »` : ""}. Elle se tient tous les jours, pas une fois pour toutes. ${regle.garde}`,
    `Au premier signe (${signesSaison}), venez à l'examen adapté : les symptômes ne sont pas un diagnostic, et le diagnostic se lit à l'examen.`,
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
  { key: "oui", label: "Oui : la fiche, la posologie, les heures et la durée sont tenues." },
  { key: "partiel", label: "En partie : des prises ont été manquées ou la durée a été coupée." },
  { key: "non", label: "Non : la conduite n'est pas tenue." },
];

export const MED_EFFETS: { key: MedSuiviResult["effets"]; label: string }[] = [
  { key: "amelioration", label: "Les signes reculent : le remède agit." },
  { key: "stable", label: "Les signes se tiennent : ni mieux, ni pire." },
  { key: "aggravation", label: "Les signes montent : le corps va plus mal." },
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
      label: "Reprenez l'examen : le verdict se relit, il ne se force pas.",
      picto: "/img/pictos/med_verdict_defavorable.png",
      phrase:
        "Si les signes montent sous traitement, le verdict se relit : reprenez l'examen adapté, relevez les signes à nouveau et relisez le verdict. Le praticien responsable décide, et le remède ne se remplace jamais à moitié fait.",
    };
  } else if (conforme === "non" || conforme === "partiel") {
    verdictSuivi = {
      key: "reprendre",
      label: "Reprenez la fiche au complet : rien ne se juge à moitié fait.",
      picto: "/img/pictos/med_verdict_incertain.png",
      phrase:
        "La conduite n'est pas tenue : ni le remède ni le rite ne peuvent être jugés. Le traitement se reprend depuis le début, avec la posologie exacte, les heures et la durée, et le rite avec lui.",
    };
  } else if (effets === "amelioration") {
    verdictSuivi = {
      key: "poursuivre",
      label: "Poursuivez jusqu'au bout de la durée prescrite.",
      picto: "/img/pictos/med_verdict_favorable.png",
      phrase:
        "La conduite est tenue et le remède agit : poursuivez jusqu'au bout de la durée prescrite. L'accalmie ne ferme pas le traitement.",
    };
  } else {
    verdictSuivi = {
      key: "surveiller",
      label: "Poursuivez et surveillez, puis revenez à l'examen à la fin de la durée.",
      picto: "/img/pictos/med_verdict_incertain.png",
      phrase:
        "Le remède tient sans gagner : poursuivez la conduite exacte et surveillez de près. À la fin de la durée, revenez : les signes se relèvent à nouveau et le verdict se relit.",
    };
  }

  const rites: RiteStep[] = [];
  if (verdictSuivi.key === "poursuivre" || verdictSuivi.key === "surveiller") {
    rites.push(
      { picto: "/img/pictos/med_amulette_djed.png", label: "Tenir", texte: "Portez l'amulette djed jusqu'à la fin de la durée. Ce qui est engagé reste debout." },
      { picto: "/img/pictos/rit_natte.png", label: "Cocher", texte: "Cochez chaque prise sur la fiche du malade et gardez la liste du traitement près du lit." },
      { picto: "/img/pictos/rit_offrande.png", label: "Achever", texte: "À la fin de la durée, faites le rite d'achèvement d'Imhotep : brûlez la liste du traitement en remerciement, avec les prises cochées à l'appui." },
    );
  } else if (verdictSuivi.key === "reprendre") {
    rites.push(
      { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Purifiez le malade au début de la reprise. La reprise commence nette." },
      { picto: "/img/pictos/rit_incantation.png", label: "Conjurer", texte: `Dites la formule : ${MED_INCANTATION_REMEDE}` },
      { picto: "/img/pictos/rit_natte.png", label: "Cocher", texte: "Posez une nouvelle liste près du lit : cochez chaque prise, aucune ne se devine." },
    );
  } else {
    rites.push(
      { picto: "/img/pictos/rit_natte.png", label: "Relever à nouveau", texte: "Reprenez l'examen adapté et relevez les signes à nouveau avant toute autre décision." },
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
