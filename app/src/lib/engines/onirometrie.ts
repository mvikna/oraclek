/* Onirométrie — table oniroscopique opératoire (Prof. Achiepo Yapó,
 * Onirométrie, Maison de Vie IKNA, 2026, annexe A) et classe du songe
 * (chapitre 3). L'indice d'orientation suit la fiche 4 : I = (F − D) / T.
 *
 * Quatre objectifs de sollicitation de l'oracle (chapitres 8, 9, 14, 15) :
 *   1. la lecture d'un songe (lecture) ;
 *   2. la relecture d'un songe ancien à la lumière des suites (ancien) ;
 *   3. le songe présage d'une action projetée (action) ;
 *   4. la question posée au songe par incubation (question).
 *
 * Voix du résultat : le diagnostic, la prescription et le conseil s'adressent
 * directement au client, en langage naturel — « vous », phrases courtes, aucun
 * indice, aucun comptage, aucun terme de méthode. L'indice, les comptages et
 * les forces restent calculés (structure du résultat, icônes) mais ne paraissent
 * jamais dans le texte. Chaque image du songe est dite avec son sens clair et
 * le geste concret qui en découle ; le rite se lit pas à pas, en gestes simples.
 */

import { computeAstralite } from "./astralite";
import {
  ACTIVITES,
  avecDe,
  decanForDay,
  moonPhase,
  statutDuJour,
  statutPhrasePlain,
} from "./stellometrie";
import { domaineForQuestion } from "./stellometrie-rituels";

export type DreamFamily = "favorable" | "defavorable" | "netjer";

export type DreamSymbol = {
  no: number;
  key: string;
  label: string;
  family: DreamFamily;
  /** Force signalée — la lecture de la table, pour le praticien. */
  force: string;
  /** Sens dit au client en langage clair : ce que l'image signifie pour lui. */
  sens: string;
  /** Geste concret dit au client : ce qu'il y a à faire. */
  geste: string;
  polarity: 1 | -1 | 0;
  action: string;
  picto: string;
};

const P = "/img/pictos";

export const DREAM_SYMBOLS: DreamSymbol[] = [
  // — Famille favorable (1–17) —
  { no: 1, key: "reve_eau_monte", label: "L'eau claire qui monte", family: "favorable", force: "les eaux nourricières du Noun, la crue", sens: "une énergie revient, les choses se remettent à avancer et vous retrouvez du souffle", geste: "laissez cette énergie monter, continuez ce qui vous redonne des forces et reposez-vous assez", polarity: 1, action: "entretenir", picto: `${P}/reve_eau_monte.png` },
  { no: 2, key: "reve_voie_ouverte", label: "La voie ouverte", family: "favorable", force: "le chemin réglé, la marche possible", sens: "le chemin est libre : ce que vous vouliez entreprendre peut avancer", geste: "avancez sur ce chemin sans forcer les portes, un pas après l'autre", polarity: 1, action: "entretenir", picto: `${P}/reve_voie_ouverte.png` },
  { no: 3, key: "reve_maison_sommet", label: "La maison au sommet", family: "favorable", force: "le lieu élevé, l'ascension accomplie", sens: "vous avez gravi une étape et votre situation se stabilise en hauteur", geste: "consolidez ce que vous avez gagné et gardez le contact avec ceux qui vous ont aidé", polarity: 1, action: "entretenir", picto: `${P}/reve_maison_sommet.png` },
  { no: 4, key: "reve_escalier_monte", label: "La montée d'escalier", family: "favorable", force: "l'élévation de l'esprit, les marches réglées", sens: "vous progressez marche par marche et votre esprit s'élève", geste: "continuez avec régularité : chaque marche compte, ne sautez pas les étapes", polarity: 1, action: "entretenir", picto: `${P}/reve_escalier_monte.png` },
  { no: 5, key: "reve_lumiere_grandit", label: "La lumière qui grandit", family: "favorable", force: "l'aube de Kheper, la transformation", sens: "une transformation commence et quelque chose s'éclaire dans votre vie", geste: "accueillez ce qui change et laissez la place au nouveau", polarity: 1, action: "entretenir", picto: `${P}/reve_lumiere_grandit.png` },
  { no: 6, key: "reve_betail", label: "Le bétail en paisseur", family: "favorable", force: "la prospérité du ka, l'abondance gardée", sens: "la prospérité au calme : vos biens et vos ressources sont gardés", geste: "gérez avec soin ce que vous possédez et évitez les dépenses inutiles", polarity: 1, action: "entretenir", picto: `${P}/reve_betail.png` },
  { no: 7, key: "reve_moisson", label: "La moisson rentrée", family: "favorable", force: "l'œuvre mûrie, la récolte conservée", sens: "le travail accompli porte ses fruits et la récolte est à l'abri", geste: "récoltez ce qui est mûr et remerciez ceux qui ont travaillé avec vous", polarity: 1, action: "entretenir", picto: `${P}/reve_moisson.png` },
  { no: 8, key: "reve_rame", label: "La rame qui suit le courant", family: "favorable", force: "la navigation portée, le temps servi", sens: "vous êtes porté : le temps et les circonstances travaillent pour vous", geste: "suivez le courant sans forcer et gardez le cap", polarity: 1, action: "entretenir", picto: `${P}/reve_rame.png` },
  { no: 9, key: "reve_porte_jardin", label: "La porte ouverte sur le jardin", family: "favorable", force: "l'accès réglé, le lieu de vie", sens: "un lieu de vie s'ouvre à vous : accès, accueil, renouveau", geste: "entrez, saluez, prenez la place qu'on vous offre", polarity: 1, action: "entretenir", picto: `${P}/reve_porte_jardin.png` },
  { no: 10, key: "reve_vetement_neuf", label: "Le vêtement neuf", family: "favorable", force: "la dignité restaurée, le ka couvert", sens: "votre dignité se restaure et vous vous présentez sous un jour neuf", geste: "soignez votre présentation et tenez votre place avec assurance", polarity: 1, action: "entretenir", picto: `${P}/reve_vetement_neuf.png` },
  { no: 11, key: "reve_eau_bue", label: "L'eau claire bue", family: "favorable", force: "le ravitaillement à la source", sens: "vous vous ressourcez : le corps et le cœur se ravitaillent", geste: "buvez, reposez-vous et renouez avec ce qui vous nourrit", polarity: 1, action: "entretenir", picto: `${P}/reve_eau_bue.png` },
  { no: 12, key: "reve_champ_laboure", label: "Le champ labouré à temps", family: "favorable", force: "la Maât du calendrier, le moment respecté", sens: "vous avez fait ce qu'il fallait au bon moment et l'ordre revient", geste: "continuez à faire chaque chose en sa saison, sans rien laisser en retard", polarity: 1, action: "entretenir", picto: `${P}/reve_champ_laboure.png` },
  { no: 13, key: "reve_papyrus_ecrit", label: "Le papyrus écrit et scellé", family: "favorable", force: "le registre fidèle, la science conservée", sens: "ce qui a été dit ou convenu est solide et gardé", geste: "mettez par écrit ce qui compte et gardez précieusement vos papiers", polarity: 1, action: "entretenir", picto: `${P}/reve_papyrus_ecrit.png` },
  { no: 14, key: "reve_soleil_levant", label: "Le soleil levant sans nuage", family: "favorable", force: "la face visible de Rê, l'éclat", sens: "le succès et la clarté se lèvent sur vous", geste: "profitez de cette clarté pour décider et montrer ce que vous valez", polarity: 1, action: "entretenir", picto: `${P}/reve_soleil_levant.png` },
  { no: 15, key: "reve_ankh_poing", label: "L'ankh au poing", family: "favorable", force: "la vie saisie, la force vitale présente", sens: "la vie et la force sont entre vos mains", geste: "servez-vous de cette force pour ce qui vous tient à cœur", polarity: 1, action: "entretenir", picto: `${P}/reve_ankh_poing.png` },
  { no: 16, key: "reve_balance", label: "La balance équilibrée", family: "favorable", force: "l'équilibre annoncé, la pesée juste", sens: "les choses sont justes et équilibrées autour de vous", geste: "gardez cet équilibre et ne penchez d'aucun côté par excès", polarity: 1, action: "entretenir", picto: `${P}/reve_balance.png` },
  { no: 17, key: "reve_nid", label: "Le nid gardé", family: "favorable", force: "le foyer tenu, la lignée nourrie", sens: "votre foyer et votre famille sont tenus et nourris", geste: "continuez à prendre soin des vôtres et passez du temps à la maison", polarity: 1, action: "entretenir", picto: `${P}/reve_nid.png` },
  // — Famille défavorable (18–29) —
  { no: 18, key: "reve_eau_trouble", label: "L'eau trouble", family: "defavorable", force: "les eaux désordonnées, le Noun agité", sens: "vos pensées ou votre entourage sont brouillés : les choses manquent de clarté", geste: "clarifiez ce qui est flou, parlez, et ne décidez pas dans le trouble", polarity: -1, action: "corriger", picto: `${P}/reve_eau_trouble.png` },
  { no: 19, key: "reve_seuil_ferme", label: "Le seuil fermé", family: "defavorable", force: "la limite, l'accès différé", sens: "un accès vous est refusé pour l'instant : une porte ne s'ouvre pas encore", geste: "ne forcez pas ; préparez mieux votre demande et revenez plus tard", polarity: -1, action: "corriger", picto: `${P}/reve_seuil_ferme.png` },
  { no: 20, key: "reve_chute_escalier", label: "La chute d'escalier", family: "defavorable", force: "l'élévation contrariée, le pas perdu", sens: "une progression s'interrompt : un pas vous a manqué", geste: "reprenez pied, ralentissez, revoyez la dernière marche et corrigez-la", polarity: -1, action: "corriger", picto: `${P}/reve_chute_escalier.png` },
  { no: 21, key: "reve_feu_deborde", label: "Le feu qui déborde", family: "defavorable", force: "la charge qui dévore son foyer", sens: "une charge déborde : trop de travail, de soucis ou de colère menacent votre foyer", geste: "remettez des limites : dites non à une tâche de trop, calmez la dispute, reprenez la main sur votre temps", polarity: -1, action: "corriger", picto: `${P}/reve_feu_deborde.png` },
  { no: 22, key: "reve_serpent", label: "Le serpent de la charge", family: "defavorable", force: "l'attaque qui rampe vers le dormeur", sens: "quelque chose ou quelqu'un s'approche avec une intention hostile : soyez sur vos gardes", geste: "identifiez ce qui rampe vers vous, tenez bon et coupez court", polarity: -1, action: "corriger", picto: `${P}/reve_serpent.png` },
  { no: 23, key: "reve_champ_abandonne", label: "Le champ abandonné", family: "defavorable", force: "le moment manqué, la Maât du calendrier rompue", sens: "un travail a été laissé en retard : le bon moment a été manqué", geste: "reprenez le chantier, rattrapez ce qui peut l'être et fixez-vous une date", polarity: -1, action: "corriger", picto: `${P}/reve_champ_abandonne.png` },
  { no: 24, key: "reve_pirogue", label: "La pirogue contre le courant", family: "defavorable", force: "la navigation contrariée, le temps combattu", sens: "vous luttez contre le cours des choses : effort et fatigue", geste: "arrêtez de forcer contre le courant, cherchez le passage ou attendez la marée", polarity: -1, action: "corriger", picto: `${P}/reve_pirogue.png` },
  { no: 25, key: "reve_balance_penche", label: "La balance qui penche", family: "defavorable", force: "le déséquilibre signalé, la pesée fausse", sens: "un déséquilibre s'installe : trop d'un côté, pas assez de l'autre", geste: "regardez ce qui penche (travail et famille, dépenses et rentrées) et rétablissez le poids", polarity: -1, action: "corriger", picto: `${P}/reve_balance_penche.png` },
  { no: 26, key: "reve_vetement_dechire", label: "Le vêtement déchiré", family: "defavorable", force: "la dignité atteinte, le ka découvert", sens: "votre image ou votre dignité est atteinte : une parole ou une situation vous a humilié", geste: "réparez ce qui peut l'être, parlez à qui vous a blessé et ne laissez pas faire", polarity: -1, action: "corriger", picto: `${P}/reve_vetement_dechire.png` },
  { no: 27, key: "reve_porte_brisee", label: "La porte brisée", family: "defavorable", force: "la voie d'entrée ouverte aux charges", sens: "votre espace n'est plus protégé : quelque chose entre chez vous de force", geste: "réparez la faille (une confidence trop donnée, une personne intrusive) et fermez la porte", polarity: -1, action: "corriger", picto: `${P}/reve_porte_brisee.png` },
  { no: 28, key: "reve_papyrus_dechire", label: "Le papyrus déchiré", family: "defavorable", force: "le registre rompu, la science perdue", sens: "un accord ou une promesse se déchire : ce qui était écrit ne tient plus", geste: "revoyez les termes avec l'autre partie et remettez par écrit ce qui reste valable", polarity: -1, action: "corriger", picto: `${P}/reve_papyrus_dechire.png` },
  { no: 29, key: "reve_toit_orage", label: "Le toit ouvert sous l'orage", family: "defavorable", force: "l'abandon de garde, l'espace nocturne non tenu", sens: "vous n'êtes plus à couvert : une protection vous manque en pleine tempête", geste: "remettez un toit : retrouvez un appui, un lieu, une personne ressource", polarity: -1, action: "corriger", picto: `${P}/reve_toit_orage.png` },
  // — Famille du Netjer (30–36) —
  { no: 30, key: "reve_parole", label: "La parole entendue sans figure", family: "netjer", force: "le message adressé, la consigne intelligible", sens: "un message clair vous a été adressé dans le songe : une consigne, une réponse", geste: "écoutez ce message, notez-le au réveil et remerciez ; suivez la consigne si elle est juste", polarity: 0, action: "remercier", picto: `${P}/reve_parole.png` },
  { no: 31, key: "reve_presence", label: "La présence lumineuse calme", family: "netjer", force: "l'attestation sans charge", sens: "une présence bienveillante et paisible vous a accompagné : vous n'êtes pas seul", geste: "remerciez, gardez ce calme en vous et confiez-vous à cette présence", polarity: 0, action: "remercier", picto: `${P}/reve_presence.png` },
  { no: 32, key: "reve_main_epaule", label: "La main posée sur l'épaule", family: "netjer", force: "la guidance touchée, le chemin confirmé", sens: "vous êtes guidé et soutenu : le chemin que vous prenez est confirmé", geste: "continuez dans cette direction avec confiance et remerciez pour le soutien", polarity: 0, action: "remercier", picto: `${P}/reve_main_epaule.png` },
  { no: 33, key: "reve_silence", label: "Le silence recueilli", family: "netjer", force: "la parole de la nuit sans figure ni charge", sens: "un silence rempli de paix : la nuit vous a parlé sans mots, sans rien à craindre", geste: "gardez ce recueillement, remerciez et avancez serein", polarity: 0, action: "remercier", picto: `${P}/reve_silence.png` },
  { no: 34, key: "reve_ankh_lumineux", label: "L'ankh lumineux sans porteur", family: "netjer", force: "le signe donné, la vie attestée", sens: "un signe de vie vous a été donné : la vie vous est attestée", geste: "remerciez pour ce signe et prenez soin de votre vitalité", polarity: 0, action: "remercier", picto: `${P}/reve_ankh_lumineux.png` },
  { no: 35, key: "reve_nom_appele", label: "Le nom entendu appelé", family: "netjer", force: "l'adresse personnelle, l'être connu", sens: "vous avez été appelé par votre nom : quelqu'un vous connaît et vous adresse la parole", geste: "répondez présent, remerciez et soyez attentif à ce qui vous est demandé", polarity: 0, action: "remercier", picto: `${P}/reve_nom_appele.png` },
  { no: 36, key: "reve_voie_tracee", label: "La voie tracée devant les pas", family: "netjer", force: "l'orientation donnée, le chemin ouvert", sens: "une direction vous est montrée : le chemin est ouvert devant vous", geste: "suivez la voie montrée avec gratitude, un pas à la fois", polarity: 0, action: "remercier", picto: `${P}/reve_voie_tracee.png` },
];

/* Regroupement naturel des images du songe : neuf thèmes homogènes qui
   suivent le monde du rêve (l'eau, les passages, la maison, les champs, le
   corps, les écrits, la lumière, les charges, les présences de la nuit), et
   non le classement favorable / défavorable / Netjer, qui reste interne. */
export type DreamTheme =
  | "eaux"
  | "passages"
  | "maison"
  | "champs"
  | "corps"
  | "ecrits"
  | "lumiere"
  | "charges"
  | "nuit";

export const DREAM_THEMES: { key: DreamTheme; label: string; hint: string }[] = [
  { key: "eaux", label: "L'eau et la navigation", hint: "Ce qui monte, se boit, se trouble, et ce qui porte ou retient la barque." },
  { key: "passages", label: "Les chemins, les portes et les seuils", hint: "Ce qui ouvre, ferme ou trace le passage." },
  { key: "maison", label: "La maison, le foyer et l'élévation", hint: "Le lieu où l'on vit, où l'on monte et où l'on se trouve à couvert." },
  { key: "champs", label: "Les champs et les travaux de la terre", hint: "Le troupeau, la récolte, le travail fait à temps ou laissé en retard." },
  { key: "corps", label: "Le corps, la vêture et la vie", hint: "Ce qui touche la dignité, l'image de soi et la force vitale." },
  { key: "ecrits", label: "Les écrits et les paroles", hint: "Ce qui est écrit, scellé, dit, appelé ou déchiré." },
  { key: "lumiere", label: "La lumière et la juste mesure", hint: "Ce qui éclaire, et ce qui pèse et équilibre." },
  { key: "charges", label: "Les charges et la menace", hint: "Ce qui déborde et ce qui rampe vers le dormeur." },
  { key: "nuit", label: "Les présences et les voix de la nuit", hint: "Ce qui accompagne, guide ou parle sans figure." },
];

/** Thème de chaque image du songe (les trente-six symboles de la table). */
export const DREAM_SYMBOL_THEMES: Record<string, DreamTheme> = {
  reve_eau_monte: "eaux",
  reve_rame: "eaux",
  reve_eau_bue: "eaux",
  reve_eau_trouble: "eaux",
  reve_pirogue: "eaux",
  reve_voie_ouverte: "passages",
  reve_porte_jardin: "passages",
  reve_seuil_ferme: "passages",
  reve_porte_brisee: "passages",
  reve_voie_tracee: "passages",
  reve_maison_sommet: "maison",
  reve_escalier_monte: "maison",
  reve_nid: "maison",
  reve_chute_escalier: "maison",
  reve_toit_orage: "maison",
  reve_betail: "champs",
  reve_moisson: "champs",
  reve_champ_laboure: "champs",
  reve_champ_abandonne: "champs",
  reve_vetement_neuf: "corps",
  reve_ankh_poing: "corps",
  reve_vetement_dechire: "corps",
  reve_ankh_lumineux: "corps",
  reve_papyrus_ecrit: "ecrits",
  reve_papyrus_dechire: "ecrits",
  reve_parole: "ecrits",
  reve_nom_appele: "ecrits",
  reve_lumiere_grandit: "lumiere",
  reve_soleil_levant: "lumiere",
  reve_balance: "lumiere",
  reve_balance_penche: "lumiere",
  reve_feu_deborde: "charges",
  reve_serpent: "charges",
  reve_presence: "nuit",
  reve_main_epaule: "nuit",
  reve_silence: "nuit",
};

export type DreamClass = {
  key: string;
  label: string;
  origine: string;
  statut: string;
  traitement: string;
  /** Phrase dite au client : ce qu'est ce songe, en langage clair. */
  lisible: string;
};

export const DREAM_CLASSES: DreamClass[] = [
  {
    key: "message",
    label: "Songe-message",
    origine: "l'énergie du monde, qui adresse un signe",
    statut: "signe à lire",
    traitement: "consigner, interpréter par la table",
    lisible: "Votre songe est un songe-message : il vous apporte un signe, à lire et à suivre.",
  },
  {
    key: "echo",
    label: "Songe-écho",
    origine: "le corps et le jour écoulé, qui renvoient ce qu'ils ont porté",
    statut: "bruit à noter",
    traitement: "noter, ne pas surinterpréter",
    lisible:
      "Votre songe est un songe-écho : il reflète surtout votre journée et ce que votre corps a vécu. Notez-le, il n'annonce rien de grave.",
  },
  {
    key: "cauchemar",
    label: "Cauchemar",
    origine: "une charge défavorable qui attaque le dormeur",
    statut: "avertissement",
    traitement: "protection nocturne et annulation",
    lisible:
      "Votre songe est un cauchemar : quelque chose pèse sur votre nuit et attaque votre sommeil. C'est un avertissement à désamorcer, pas une condamnation.",
  },
];

export function dreamClassFor(key: string): DreamClass {
  return DREAM_CLASSES.find((item) => item.key === key) ?? DREAM_CLASSES[0];
}

/** L'orientation dite en mots : aucun indice, aucun comptage. */
export function orientationClaire(indice: number, total: number): string {
  if (!total) return "la lecture reste à compléter";
  if (indice >= 0.75) return "très favorable";
  if (indice > 0.15) return "plutôt favorable";
  if (indice >= -0.15) return "ni favorable ni défavorable";
  if (indice > -0.75) return "plutôt défavorable";
  return "très défavorable";
}

export type DreamReading = {
  symbols: DreamSymbol[];
  favorables: number;
  defavorables: number;
  neutres: number;
  total: number;
  indice: number;
  orientation: string;
  /** Orientation en mots clairs, pour le texte et la signature. */
  orientationClaire: string;
  /** Repère technique du livre (indice I = (F − D)/T), à l'usage du praticien. */
  repereTechnique: string;
  /** Prescription rituelle structurée : chaque pas porte son icône. */
  rites: RiteStep[];
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/** Un pas de prescription rituelle ou physique, iconographié. */
export type RiteStep = { picto: string; label: string; texte: string };

/* ————— Objectifs de sollicitation de l'Onirométrie —————
 * L'oracle des songes répond à quatre demandes adaptées à sa doctrine :
 * la lecture réglée d'un songe, la relecture d'un songe ancien par ses
 * suites, le songe présage d'une action projetée, et la question posée
 * par incubation. */

export type OniroUsage = "lecture" | "ancien" | "action" | "question";

export const ONIRO_USAGES: { key: OniroUsage; label: string; description: string }[] = [
  {
    key: "lecture",
    label: "Interpréter un songe",
    description:
      "Le songe de la nuit — ou celui qui vous occupe — se consigne, se classe et se lit dans la table oniroscopique : orientation, action requise, prescription physique et rituelle.",
  },
  {
    key: "ancien",
    label: "Relire un songe ancien",
    description:
      "Un songe fait il y a quelque temps et que vous avez noté : la table relit ce que la nuit portait, confronte le ciel de ce soir-là et les suites réelles, puis prescrit le rite de clôture ou de correction.",
  },
  {
    key: "action",
    label: "Songe présage d'une action",
    description:
      "Une action à faire à une date — départ, contrat, union, soin… : le dernier songe se lit comme présage, le jour visé est pesé au calendrier, et le verdict dit aller, différer ou renoncer — avec le rite avant l'acte.",
  },
  {
    key: "question",
    label: "Poser une question par le songe",
    description:
      "Toute question — argent, couple, famille, justice, santé, travail… — peut être posée avant le sommeil : la lecture du songe reçu répond oui, sous conditions ou non pour aujourd'hui, avec le rite qui suit.",
  },
];

export const ONIRO_USAGE_PICTOS: Record<OniroUsage, string> = {
  lecture: "/img/pictos/oni_usage_lecture.png",
  ancien: "/img/pictos/oni_usage_ancien.png",
  action: "/img/pictos/oni_usage_action.png",
  question: "/img/pictos/oni_usage_question.png",
};

export const ONIRO_VERDICT_PICTOS = {
  favorable: "/img/pictos/stello_verdict_favorable.png",
  conditionne: "/img/pictos/stello_verdict_conditionne.png",
  defavorable: "/img/pictos/stello_verdict_defavorable.png",
  attente: "/img/pictos/qmark.png",
};

export const ONIROMETRIE_SOURCE =
  "Onirométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026.";

/* ————— Voix du texte ————— */

/** Une phrase complète par image : « L'eau claire qui monte » signifie ceci : … */
function imagesDites(symbols: DreamSymbol[]): string {
  return symbols
    .map((symbol) => `« ${symbol.label} » signifie ceci : ${symbol.sens.replace(/\.\s*$/, "")}.`)
    .join(" ");
}

/** Une phrase complète par geste : pour « L'eau claire qui monte », laissez… */
function gestesDits(symbols: DreamSymbol[]): string {
  return symbols
    .map((symbol) => `Pour « ${symbol.label} », ${symbol.geste.replace(/\.\s*$/, "")}.`)
    .join(" ");
}

/** Énumère des libellés entre guillemets : « L'eau trouble », « Le feu qui déborde ». */
function listeImages(symbols: DreamSymbol[]): string {
  return symbols.map((symbol) => `« ${symbol.label} »`).join(", ");
}

function phraseOrientation(lisible: string): string {
  return lisible === "la lecture reste à compléter"
    ? "Aucun symbole n'a été coché dans la table : la lecture reste à compléter."
    : `Dans l'ensemble, votre songe est ${lisible}.`;
}

/* Cite une question posée par le client en fin de phrase : le point final
   n'est ajouté que si la question ne se termine pas déjà par un signe. */
function citationQuestion(question: string): string {
  const q = question.trim();
  return `« ${q} »${/[?!.]$/.test(q) ? "" : "."}`;
}

/* Prescription rituelle structurée d'un songe : chaque pas porte son icône
 * (natte de consignation, purification, encens, formule, lampe de garde,
 * amulette liée, offrande, libation) — dite en gestes simples. */
function ritesForSonge(
  dreamClassKey: string,
  symbols: DreamSymbol[],
): RiteStep[] {
  const defavorables = symbols.filter((symbol) => symbol.polarity === -1);
  const favorables = symbols.filter((symbol) => symbol.polarity === 1);
  const neutres = symbols.filter((symbol) => symbol.polarity === 0);
  const rites: RiteStep[] = [];
  if (dreamClassKey === "cauchemar") {
    rites.push(
      { picto: "/img/pictos/rit_natte.png", label: "Noter", texte: "Écrivez le songe au réveil et ce que vous en avez compris, avant tout autre acte." },
      { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Lavez-vous et aspergez votre lit et votre chambre d'eau claire." },
      { picto: "/img/pictos/rit_incantation.png", label: "Annuler", texte: "Récitez la formule d'annulation aux quatre côtés du lit, quatre fois par côté." },
      { picto: "/img/pictos/rit_lampe.png", label: "Garder", texte: "Dites la formule de garde au coucher et au réveil. Laissez une lampe allumée une heure, puis éteignez-la." },
      { picto: "/img/pictos/rit_fil.png", label: "Lier", texte: "Portez au poignet une amulette consacrée attachée par un fil, et retirez-la le septième jour." },
    );
  }
  if (defavorables.length) {
    rites.push(
      { picto: "/img/pictos/rit_encens.png", label: "Corriger", texte: `Désamorcez une à une les charges signalées : ${listeImages(defavorables)}. Brûlez un encens et dites la formule qui désamorce chaque charge, une par une.` },
      { picto: "/img/pictos/rit_libation.png", label: "Rendre", texte: "Versez un peu d'eau claire au seuil de la porte pour rendre l'ordre au jour." },
    );
  }
  if (favorables.length) {
    rites.push(
      { picto: "/img/pictos/rit_offrande.png", label: "Entretenir", texte: `Retenez ce que la nuit annonce : ${listeImages(favorables)}. Nourrissez ces messages par une offrande posée sur une natte neuve le même jour.` },
    );
  }
  if (neutres.length) {
    rites.push(
      { picto: "/img/pictos/rit_offrande.png", label: "Remercier", texte: `Remerciez pour les messages reçus : ${listeImages(neutres)}. Déposez une offrande et dites une parole de remerciement ; il n'y a rien à corriger.` },
    );
  }
  rites.push(
    { picto: "/img/pictos/rit_natte.png", label: "Clore", texte: "Notez ce que vous avez fait. Dans les jours qui suivent, regardez ce qui arrive et ajustez si besoin." },
  );
  return rites;
}

/** Lecture réglée d'un songe : classe, symboles, orientation et action requise —
 * dite au client en langage clair. */
export function readDream(keys: string[], dreamClassKey: string): DreamReading {
  const symbols = keys
    .map((key) => DREAM_SYMBOLS.find((symbol) => symbol.key === key))
    .filter((symbol): symbol is DreamSymbol => Boolean(symbol));
  const favorables = symbols.filter((symbol) => symbol.polarity === 1).length;
  const defavorables = symbols.filter((symbol) => symbol.polarity === -1).length;
  const neutres = symbols.filter((symbol) => symbol.polarity === 0).length;
  const total = favorables + defavorables + neutres;
  const indice = total ? (favorables - defavorables) / total : 0;

  let orientation: string;
  if (total === 0) orientation = "aucun symbole sélectionné";
  else if (indice >= 0.75) orientation = "entièrement favorable";
  else if (indice > 0.15) orientation = "favorable modérée";
  else if (indice >= -0.15) orientation = "neutre";
  else if (indice > -0.75) orientation = "défavorable modérée";
  else orientation = "entièrement défavorable";
  const claire = orientationClaire(indice, total);

  const dreamClass = dreamClassFor(dreamClassKey);
  const diagnostic = [
    dreamClass.lisible,
    phraseOrientation(claire),
    symbols.length ? `Voici ce que le songe montre. ${imagesDites(symbols)}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const prescriptions: string[] = [];
  /* Un songe-écho reflète la journée : la prescription se lit comme un reflet,
     non comme un avertissement — le ton reste mesuré. */
  if (dreamClass.key === "echo") {
    prescriptions.push(
      "Ce songe reflète d'abord votre journée : lisez ce qui suit comme le reflet de ce que vous avez vécu, non comme un avertissement.",
    );
  }
  if (dreamClass.key === "cauchemar") {
    prescriptions.push(
      "D'abord désamorcer le cauchemar : écrivez le songe au réveil, lavez-vous et aspergez votre lit d'eau claire, récitez la formule d'annulation aux quatre côtés du lit (quatre fois par côté) ; le soir, gardez une lampe allumée une heure et portez une amulette au poignet pendant sept jours.",
    );
    prescriptions.push(
      "Si la même charge revient deux nuits de suite, refaites le rite et parlez-en à votre praticien.",
    );
  }
  if (defavorables > 0) {
    prescriptions.push(
      (dreamClass.key === "echo"
        ? "Si quelque chose déborde vraiment ces derniers jours, reprenez-en la main. "
        : "Reprenez en main ce qui déborde. ") +
        gestesDits(symbols.filter((symbol) => symbol.polarity === -1)),
    );
  }
  if (favorables > 0) {
    prescriptions.push(
      "Entretenez ce qui va bien. " +
        gestesDits(symbols.filter((symbol) => symbol.polarity === 1)),
    );
  }
  if (neutres > 0) {
    prescriptions.push(
      "Remerciez pour les messages reçus. " +
        gestesDits(symbols.filter((symbol) => symbol.polarity === 0)),
    );
  }

  /* Conseil propre au client : les images de SA nuit, la conduite de suite
     selon ce qui a été montré — jamais une maxime identique pour tous. */
  const conseil = [
    symbols.length
      ? `Ce que votre nuit a montré, à savoir ${symbols.slice(0, 3).map((symbol) => symbol.label.toLowerCase()).join(", ")}${symbols.length > 3 ? " et les images qui les accompagnent" : ""}, parle de vos jours présents et jamais d'un destin arrêté.`
      : "Ce que votre nuit a montré parle de vos jours présents et jamais d'un destin arrêté.",
    defavorables > 0
      ? "Commencez dès ce soir par les gestes de correction indiqués ci-dessus, sans attendre que la charge grossisse."
      : favorables > 0
        ? "Entretenez dès ce soir ce qui va bien : la nuit confirme ce qu'elle voit tant que vous le soignez."
        : "Gardez le songe par écrit : il servira de repère aux jours à venir.",
    "Si la même charge revient plusieurs nuits, refaites le geste et parlez-en à votre praticien. Notez ce que vous faites et ce qui arrive ensuite : le songe devient un guide, pas une inquiétude.",
  ].join(" ");

  return {
    symbols,
    favorables,
    defavorables,
    neutres,
    total,
    indice,
    orientation,
    orientationClaire: claire,
    repereTechnique: `Indice d'orientation I = (F − D) / T = (${favorables} − ${defavorables}) / ${total || 0} = ${total ? indice.toFixed(2).replace(".", ",") : "—"} — classe ${dreamClass.label} ; orientation ${claire}.`,
    rites: ritesForSonge(dreamClass.key, symbols),
    diagnostic,
    prescription:
      prescriptions.join(" ") ||
      "Rien de particulier à faire pour ce songe : notez-le et gardez-le comme un repère.",
    conseil,
    source: ONIROMETRIE_SOURCE,
  };
}

/* ————— Outils partagés du calendrier (36 décans) pour les objectifs
 * « ancien », « action » et « question » : le songe se lit aussi dans le
 * ciel de la nuit où il a été fait et dans le jour où l'acte est visé. */

const STATUT_PART: Record<"faste" | "névralgique" | "funeste", number> = {
  faste: 2,
  névralgique: 0,
  funeste: -2,
};

function dateAujourdhui(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Abidjan" }).format(new Date());
}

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

export type JourOniro = {
  dateIso: string;
  decanNom: string;
  entite: string;
  picto: string;
  statut: "faste" | "névralgique" | "funeste";
  lune: string;
  note: string;
};

function luneDe(zone: string): string {
  return zone === "croissant"
    ? "lune croissante"
    : zone === "premier quartier"
      ? "lune au premier quartier"
      : zone === "pleine lune"
        ? "pleine lune"
        : "lune déclinante";
}

/** Le jour résumé pour l'Onirométrie : décan, lune, statut — dit en clair. */
function jourOniro(dateIso: string, objet: string): { jour: JourOniro; score: number } {
  const astro = computeAstralite(dateIso);
  const phase = moonPhase(dateIso);
  const decan = decanForDay(astro.jourDuCycle);
  if (!decan) {
    const nom = astro.jourEpagomene?.split("— ")[1] ?? "jour épagomène";
    return {
      score: -1,
      jour: {
        dateIso,
        decanNom: `Épagomène de ${nom}`,
        entite: nom,
        picto: "/img/pictos/decan_epagomene.png",
        statut: "névralgique",
        lune: luneDe(phase.zone),
        note: `C'est un jour à part, hors des trente-six temps de l'année : gardez-le pour les rites et les bilans, et n'y engagez pas ${objet}.`,
      },
    };
  }
  const statut = statutDuJour(2 * decan.influence + phase.IL);
  const lune = luneDe(phase.zone);
  const score = STATUT_PART[statut] + (phase.zone === "croissant" ? 1 : phase.zone === "déclin" ? -1 : 0);
  return {
    score,
    jour: {
      dateIso,
      decanNom: decan.nom,
      entite: decan.entite,
      picto: decan.picto,
      statut,
      lune,
      note: `C'est ${statutPhrasePlain(statut)}. Le ciel de cette nuit parle ${avecDe(decan.influenceTexte)}.`,
    },
  };
}

/* ————— Objectif 2 : la relecture d'un songe ancien ————— */

export type DreamAncien = {
  usage: "ancien";
  dateSonge: string;
  suites: "conforme" | "contrarie" | "mixte" | "inconnu";
  suitesLabel: string;
  cielNuit: { decanNom: string; entite: string; picto: string; statut: string; note: string } | null;
  classe: { key: string; label: string; origine: string; statut: string; traitement: string; lisible: string };
  orientation: string;
  orientationClaire: string;
  repereTechnique: string;
  indice: number;
  favorables: number;
  defavorables: number;
  neutres: number;
  symbols: DreamSymbol[];
  verdict: { key: "verifiee" | "charge" | "dementie" | "a_verifier"; label: string; picto: string; phrase: string };
  rites: RiteStep[];
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

export const ONIRO_SUITES: { key: DreamAncien["suites"]; label: string }[] = [
  { key: "conforme", label: "Les suites portent le songe. Ce que la nuit disait s'est réalisé." },
  { key: "contrarie", label: "Les suites vont contre le songe. Les choses se sont déroulées autrement." },
  { key: "mixte", label: "Une partie s'est accomplie, l'autre non." },
  { key: "inconnu", label: "Lecture à froid. Les suites ne sont pas dites." },
];

/** Relecture d'un songe ancien : ce que la nuit portait, ce que les jours en
 * ont fait, et le rite de clôture ou de correction qui s'ensuit — dit au client. */
export function readDreamAncien(input: {
  keys: string[];
  dreamClassKey: string;
  dateSonge: string;
  suites?: DreamAncien["suites"];
}): DreamAncien {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateSonge)) {
    throw new Error("Renseignez la date du songe ancien (jour, mois et année).");
  }
  const suites = input.suites ?? "inconnu";
  const base = readDream(input.keys, input.dreamClassKey);

  const astro = computeAstralite(input.dateSonge);
  const decan = decanForDay(astro.jourDuCycle);
  let cielNuit: DreamAncien["cielNuit"];
  if (decan) {
    const statut = statutDuJour(2 * decan.influence + moonPhase(input.dateSonge).IL);
    cielNuit = {
      decanNom: decan.nom,
      entite: decan.entite,
      picto: decan.picto,
      statut,
      note: `Cette nuit-là, le ciel parlait ${avecDe(decan.influenceTexte)} et elle était gardée par ${decan.entite}. ${statut === "faste" ? "C'était une nuit favorable." : statut === "funeste" ? "C'était une nuit lourde à passer." : "C'était une nuit à prendre avec réserve."}`,
    };
  } else {
    cielNuit = {
      decanNom: astro.jourEpagomene ?? "jour épagomène",
      entite: "—",
      picto: "/img/pictos/decan_epagomene.png",
      statut: "névralgique",
      note: "Cette nuit-là tombait sur un jour à part, au bord de l'année. C'était une nuit de rites et de bilans.",
    };
  }

  const portee = base.indice >= 0.15 ? "porte" : base.indice <= -0.15 ? "charge" : "neutre";
  const suitesLabel = ONIRO_SUITES.find((item) => item.key === suites)?.label ?? ONIRO_SUITES[3].label;

  let verdict: DreamAncien["verdict"];
  if (suites === "inconnu") {
    verdict = {
      key: "a_verifier",
      label: "La règle reste à vérifier par les suites.",
      picto: "/img/pictos/qmark.png",
      phrase:
        "On relit ce songe sans savoir ce qui s'est passé ensuite : gardez cette lecture et vérifiez-la dès que vous connaîtrez la suite.",
    };
  } else if (suites === "conforme" && portee === "porte") {
    verdict = {
      key: "verifiee",
      label: "La règle du songe est vérifiée. La nuit avait raison.",
      picto: "/img/pictos/stello_verdict_favorable.png",
      phrase:
        "Ce que la nuit annonçait s'est réalisé : votre songe avait vu juste. Continuez d'entretenir ce qui va bien et remerciez pour la réponse reçue.",
    };
  } else if (suites === "conforme" && portee === "charge") {
    verdict = {
      key: "charge",
      label: "La charge annoncée s'est réalisée. L'annulation n'avait pas été faite.",
      picto: "/img/pictos/stello_verdict_defavorable.png",
      phrase:
        "Votre songe vous avait averti et la difficulté s'est quand même produite : l'annulation et la correction restent à faire. Faites-les maintenant, même tard, puis gardez vos nuits.",
    };
  } else if (suites === "conforme") {
    verdict = {
      key: "verifiee",
      label: "La règle du songe est vérifiée. La nuit avait raison.",
      picto: "/img/pictos/stello_verdict_favorable.png",
      phrase:
        "Ce songe neutre s'est passé sans difficulté : notez la correspondance et remerciez, sans y chercher plus.",
    };
  } else if (suites === "contrarie" && portee === "charge") {
    verdict = {
      key: "verifiee",
      label: "La règle du songe est vérifiée. La charge a été corrigée.",
      picto: "/img/pictos/stello_verdict_favorable.png",
      phrase:
        "La nuit annonçait une difficulté et elle ne s'est pas produite : la correction que vous avez faite a porté. Notez ce que vous avez fait, c'est la bonne conduite à retenir.",
    };
  } else if (suites === "contrarie") {
    verdict = {
      key: "dementie",
      label: "Les suites démentent la règle. Il faut corriger la règle, pas le dormeur.",
      picto: "/img/pictos/stello_verdict_conditionne.png",
      phrase:
        "Ce que la nuit annonçait ne s'est pas produit : regardez si quelque chose a été négligé dans ce qui avait été conseillé ; si tout a été fait et que rien n'est venu, corrigez votre façon de lire ce songe et notez-la.",
    };
  } else {
    verdict = {
      key: "dementie",
      label: "Une partie du songe s'est accomplie, l'autre non.",
      picto: "/img/pictos/stello_verdict_conditionne.png",
      phrase:
        "Une partie du songe s'est réalisée, l'autre non : séparez ce qui s'est accompli de ce qui reste à faire, et remerciez pour la part accomplie.",
    };
  }

  const rites: RiteStep[] = [];
  if (verdict.key === "charge") {
    rites.push(
      { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Lavez-vous et lavez votre espace avant toute chose : la difficulté s'est posée, on la retire d'abord." },
      { picto: "/img/pictos/rit_incantation.png", label: "Annuler", texte: "Récitez la formule d'annulation aux quatre côtés du lit, quatre fois par côté, même si vous vous y prenez tard." },
      { picto: "/img/pictos/rit_lampe.png", label: "Garder", texte: "Dites la formule de garde au coucher et au réveil pendant sept nuits." },
    );
  } else if (verdict.key === "verifiee") {
    rites.push(
      { picto: "/img/pictos/rit_offrande.png", label: "Remercier", texte: "Posez une offrande sur une natte neuve pour remercier la nuit qui a parlé juste. Remerciez avant de demander." },
      { picto: "/img/pictos/rit_libation.png", label: "Verser l'eau", texte: "Versez l'eau claire en un filet continu pour marquer la correspondance." },
    );
  } else if (verdict.key === "dementie") {
    rites.push(
      { picto: "/img/pictos/rit_natte.png", label: "Reprendre", texte: "Rouvrez la page de ce songe : notez ce qui s'est accompli, ce qui reste à faire et la correction de votre lecture." },
      { picto: "/img/pictos/rit_encens.png", label: "Purger", texte: "Brûlez un encens court sur la page rouverte pour marquer la correction." },
    );
  } else {
    rites.push(
      { picto: "/img/pictos/rit_natte.png", label: "Noter", texte: "Notez cette relecture avec sa date. La vérification suivra ce qui se passera." },
    );
  }
  if (base.defavorables > 0 && verdict.key !== "charge") {
    rites.push(
      { picto: "/img/pictos/rit_encens.png", label: "Corriger", texte: `Corrigez aussi les difficultés signalées par ce songe : ${listeImages(base.symbols.filter((symbol) => symbol.polarity === -1))}.` },
    );
  }

  const diagnostic = [
    `Vous avez fait ce songe la nuit du ${formatDate(input.dateSonge)}. ${cielNuit?.note ?? ""}`,
    phraseOrientation(base.orientationClaire),
    base.symbols.length ? `Voici ce que le songe montrait. ${imagesDites(base.symbols)}` : "",
    /* Le verdict se résume ici d'une ligne : la phrase complète se lit dans
       le bloc « Verdict de la relecture » et la conduite à la prescription —
       pas de re-citation (pas de double emploi). */
    `Voici le verdict de cette relecture. ${verdict.label}`,
  ]
    .filter(Boolean)
    .join(" ");

  const prescription = [
    verdict.key === "charge"
      ? "Réparez d'abord ce que la difficulté a touché — dette, parole, objet, corps — avant de reprendre le cours de vos journées."
      : verdict.key === "verifiee"
        ? "Continuez ce qui a été annoncé et se tient : entretenez ce qui va bien, corrigez ce qui reste, remerciez pour la réponse."
        : "Séparez ce qui s'est réalisé de ce qui reste à faire, et traitez la part restante comme une difficulté nouvelle. Notez la correction de votre lecture.",
  ].join(" ");

  return {
    usage: "ancien",
    dateSonge: input.dateSonge,
    suites,
    suitesLabel,
    cielNuit,
    classe: dreamClassFor(input.dreamClassKey),
    orientation: base.orientation,
    orientationClaire: base.orientationClaire,
    indice: base.indice,
    favorables: base.favorables,
    defavorables: base.defavorables,
    neutres: base.neutres,
    symbols: base.symbols,
    verdict,
    rites,
    repereTechnique: base.repereTechnique,
    diagnostic,
    prescription,
    /* Conseil propre au client : les suites que LA personne a rapportées
       (conforme, contrarié, mixte) et la relecture datée. */
    conseil: [
      suites === "conforme" && verdict.key === "verifiee"
        ? "Ce que la vie a confirmé devient votre règle : gardez cette lecture telle quelle pour relire les nuits à venir."
        : suites === "conforme" && verdict.key === "charge"
          ? "La nuit avait averti et la difficulté est venue : faites maintenant l'annulation et la correction, même tard. Puis gardez vos nuits."
          : suites === "contrarie" && verdict.key === "verifiee"
            ? "La correction que vous aviez faite a porté : notez-la, c'est la bonne conduite pour les prochains songes de charge."
            : suites === "contrarie"
              ? "Ce que la vie a démenti n'est pas une faute : corrigez votre façon de lire ce songe, notez la correction, et avancez sans vous en vouloir."
              : "Une partie de la règle se tient, l'autre non : séparez dans votre journal ce qui s'est accompli de ce qui reste à faire, et remerciez pour la part accomplie.",
      input.dateSonge
        ? `Gardez la relecture du ${formatDate(input.dateSonge)} par écrit, avec sa date : c'est ce carnet qui affine votre lecture, nuit après nuit. C'est vous qui décidez.`
        : "Gardez la relecture par écrit, avec sa date : c'est ce carnet qui affine votre lecture, nuit après nuit. C'est vous qui décidez.",
    ].join(" "),
    source: ONIROMETRIE_SOURCE,
  };
}

/* ————— Objectif 3 : le songe présage d'une action projetée ————— */

export type OniroConseil = {
  usage: "action";
  activite: { key: string; label: string };
  dateDebut: string;
  dateFin: string;
  classe: { key: string; label: string; origine: string; statut: string; traitement: string; lisible: string };
  orientation: string;
  orientationClaire: string;
  repereTechnique: string;
  indice: number;
  favorables: number;
  defavorables: number;
  neutres: number;
  symbols: DreamSymbol[];
  verdict: "aller" | "conditionne" | "differe";
  verdictLabel: string;
  verdictPicto: string;
  jours: JourOniro[];
  jourRecommande: JourOniro | null;
  rites: RiteStep[];
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/** Le dernier songe se lit comme présage d'une action à une date : le verdict
 * dit aller, différer ou aller sous conditions — avec le rite avant l'acte. */
export function conseilOnirographique(input: {
  keys: string[];
  dreamClassKey: string;
  activiteKey: string;
  dateDebut: string;
  dateFin?: string;
}): OniroConseil {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateDebut)) {
    throw new Error("Renseignez la date visée de l'action (jour, mois et année).");
  }
  const base = readDream(input.keys, input.dreamClassKey);
  const activite = ACTIVITES.find((item) => item.key === input.activiteKey) ?? ACTIVITES[ACTIVITES.length - 1];
  const debut = input.dateDebut;
  const fin = input.dateFin && input.dateFin >= debut ? input.dateFin : debut;
  const objet = `votre ${activite.label.toLowerCase()}`;

  const vises = plageJours(debut, fin).map((jour) => jourOniro(jour, objet));
  if (!vises.length) throw new Error("Les dates visées ne sont pas valides : vérifiez le jour visé.");
  const meilleur = vises.reduce((acc, item) => (item.score > acc.score ? item : acc), vises[0]);

  let verdict: OniroConseil["verdict"];
  let verdictLabel: string;
  let verdictPicto: string;
  if (input.dreamClassKey === "cauchemar" || base.indice <= -0.15) {
    verdict = "differe";
    verdictLabel =
      input.dreamClassKey === "cauchemar"
        ? "Attendez. La nuit a été attaquée : rien ne s'engage avant l'annulation."
        : "Attendez. Votre songe porte une difficulté contre cette action.";
    verdictPicto = "/img/pictos/stello_verdict_defavorable.png";
  } else if (base.indice >= 0.15 && meilleur.jour.statut !== "funeste") {
    verdict = "aller";
    verdictLabel = "Allez. Votre songe porte l'action et le jour visé ne s'y oppose pas.";
    verdictPicto = "/img/pictos/stello_verdict_favorable.png";
  } else if (base.indice >= 0.15) {
    verdict = "conditionne";
    verdictLabel = "Allez, mais pas ce jour-là. Votre songe porte, mais le jour visé ne porte pas.";
    verdictPicto = "/img/pictos/stello_verdict_conditionne.png";
  } else {
    verdict = "conditionne";
    verdictLabel = "Allez sous conditions. Faites d'abord le rite d'entretien, puis agissez sur le jour porteur.";
    verdictPicto = "/img/pictos/stello_verdict_conditionne.png";
  }

  const rites: RiteStep[] = [];
  if (verdict === "differe") {
    rites.push(
      { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Lavez-vous et lavez votre espace avant toute décision." },
      { picto: "/img/pictos/rit_incantation.png", label: "Annuler", texte: "Récitez la formule d'annulation aux quatre côtés du lit." },
      { picto: "/img/pictos/rit_natte.png", label: "Reposer la question", texte: "Notez le songe, puis reposez au songe une seule question claire : « Puis-je faire cela ? ». La nuit répondra." },
    );
  } else {
    if (base.defavorables > 0) {
      rites.push(
        { picto: "/img/pictos/rit_encens.png", label: "Corriger avant", texte: `Désamorcez les difficultés signalées avant d'agir : ${listeImages(base.symbols.filter((symbol) => symbol.polarity === -1))}.` },
      );
    }
    rites.push(
      { picto: "/img/pictos/rit_offrande.png", label: "Entretenir", texte: "Posez une offrande sur une natte neuve le matin de l'action, pour remercier la nuit qui vous porte avant qu'elle ne serve." },
      { picto: "/img/pictos/rit_fil.png", label: "Porter", texte: "Portez au poignet une amulette attachée par un fil le jour de l'action, puis retirez-la le soir." },
    );
  }

  /* Le jour recommandé se dit à la prescription (avec sa note) : le diagnostic
     ne le répète pas — pas de double emploi. */
  const diagnostic = [
    `Vous avez fait ce songe avant d'envisager ${objet}. ${phraseOrientation(base.orientationClaire)}`,
    base.symbols.length ? `Voici ce que le songe montrait. ${imagesDites(base.symbols)}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const prescription = [
    verdict === "differe"
      ? "N'engagez rien aujourd'hui : ni dépense, ni signature, ni départ. Aucun jour ne se fixe tant que la difficulté n'est pas annulée. Faites le rite, reposez la question au songe, puis choisissez la date."
      : verdict === "aller"
        ? `Allez : faites ce que vous aviez prévu le ${formatDate(meilleur.jour.dateIso)}, de préférence le matin, et notez chaque pas au fur et à mesure.${meilleur.jour.statut === "faste" ? ` ${meilleur.jour.note}` : ""}`
        : `Faites d'abord le rite, puis l'action le ${formatDate(meilleur.jour.dateIso)} : jamais l'action avant le rite. ${meilleur.jour.note}${meilleur.jour.statut !== "faste" ? " Aucun jour vraiment clair dans la période : ce jour-là est le moins défavorable, ou cherchez plus clair." : ""}`,
  ].join(" ");

  return {
    usage: "action",
    activite: { key: activite.key, label: activite.label },
    dateDebut: debut,
    dateFin: fin,
    classe: dreamClassFor(input.dreamClassKey),
    orientation: base.orientation,
    orientationClaire: base.orientationClaire,
    indice: base.indice,
    favorables: base.favorables,
    defavorables: base.defavorables,
    neutres: base.neutres,
    symbols: base.symbols,
    verdict,
    verdictLabel,
    verdictPicto,
    repereTechnique: base.repereTechnique,
    jours: vises.map((item) => item.jour),
    jourRecommande: verdict === "differe" ? null : meilleur.jour,
    rites,
    diagnostic,
    prescription,
    /* Conseil propre au client : l'objet visé, le verdict porté par SON songe
       et la conduite de vérification après l'acte. */
    conseil:
      verdict === "differe"
        ? `Votre songe s'oppose à ${objet} pour l'instant, mais ce n'est pas un refus définitif. Après le rite d'annulation, reposez au songe une seule question claire, « Puis-je faire cela ? », et la date viendra d'elle-même. Si la difficulté revient deux nuits de suite, refaites le rite et parlez-en à votre praticien.`
        : verdict === "aller"
          ? `Votre songe porte ${objet}. Après l'acte, regardez ce qui arrive : si le résultat confirme le songe, gardez cette lecture comme repère ; sinon, corrigez votre façon de lire et notez-la. Choisissez toujours un jour clair, jamais un jour lourd, car pour ${objet} la date fait partie du songe.`
          : `Le songe porte, mais le jour demande la prudence : faites le rite d'abord et l'acte ensuite. Après l'acte, notez ce qui arrive pour savoir si la lecture se tient. Choisissez toujours un jour clair, jamais un jour lourd, car pour ${objet} la date fait partie du songe.`,
    source: ONIROMETRIE_SOURCE,
  };
}

/* ————— Objectif 4 : la question posée au songe par incubation ————— */

export type OniroQuestion = {
  usage: "question";
  theme: { key: string; label: string; picto: string; note: string };
  question: string;
  classe: { key: string; label: string; origine: string; statut: string; traitement: string; lisible: string };
  orientation: string;
  orientationClaire: string;
  repereTechnique: string;
  indice: number;
  favorables: number;
  defavorables: number;
  neutres: number;
  symbols: DreamSymbol[];
  verdict: "favorable" | "conditionne" | "defavorable" | "attente";
  verdictLabel: string;
  verdictPicto: string;
  reponse: string;
  jourRetour: JourOniro | null;
  rites: RiteStep[];
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/** La question portée au songe : le songe reçu répond oui, sous conditions,
 * non pour aujourd'hui — ou demande de repasser l'incubation (songe-écho). */
export function questionOnirographique(input: {
  keys: string[];
  dreamClassKey: string;
  themeKey: string;
  question?: string;
}): OniroQuestion {
  const base = readDream(input.keys, input.dreamClassKey);
  const theme = domaineForQuestion(input.themeKey);
  const objet = input.question?.trim() ? "votre demande" : `votre demande (${theme.label.toLowerCase()})`;

  let verdict: OniroQuestion["verdict"];
  let verdictLabel: string;
  let verdictPicto: string;
  if (input.dreamClassKey === "cauchemar") {
    verdict = "defavorable";
    verdictLabel = "Non pour aujourd'hui. La nuit a été attaquée au lieu de répondre.";
    verdictPicto = "/img/pictos/stello_verdict_defavorable.png";
  } else if (input.dreamClassKey === "echo") {
    verdict = "attente";
    verdictLabel = "Le songe répond du jour écoulé, pas de la question. Reposez-la ce soir.";
    verdictPicto = "/img/pictos/qmark.png";
  } else if (base.indice >= 0.15) {
    verdict = "favorable";
    verdictLabel = "Oui. Votre songe porte votre demande.";
    verdictPicto = "/img/pictos/stello_verdict_favorable.png";
  } else if (base.indice > -0.15) {
    verdict = "conditionne";
    verdictLabel = "Oui sous conditions. Avancez, mais après les corrections.";
    verdictPicto = "/img/pictos/stello_verdict_conditionne.png";
  } else {
    verdict = "defavorable";
    verdictLabel = "Non pour aujourd'hui. Votre songe porte une difficulté.";
    verdictPicto = "/img/pictos/stello_verdict_defavorable.png";
  }

  /* Le premier jour porteur où reposer la question (jusqu'à 30 jours). */
  let jourRetour: JourOniro | null = null;
  if (verdict === "defavorable" || verdict === "attente") {
    const start = Date.parse(`${dateAujourdhui()}T00:00:00Z`) + 86400000;
    for (let i = 0; i < 30; i += 1) {
      const iso = new Date(start + i * 86400000).toISOString().slice(0, 10);
      const evaluation = jourOniro(iso, "le retour de la question");
      if (evaluation.jour.statut === "faste") {
        jourRetour = evaluation.jour;
        break;
      }
    }
  }

  const reponse =
    verdict === "favorable"
      ? `Oui. Votre songe est favorable à ${objet}. ${phraseOrientation(base.orientationClaire)} ${theme.note} Remerciez d'abord, puis avancez, et notez chaque pas au fur et à mesure.`
      : verdict === "conditionne"
        ? `Oui sous conditions. Votre songe ne s'oppose pas à ${objet}, mais il demande des corrections d'abord. ${theme.note} Traitez les difficultés signalées, puis avancez sur un jour favorable.`
        : verdict === "defavorable"
          ? `Non pour aujourd'hui. Votre songe porte une difficulté contre ${objet}. ${theme.note} Faites l'annulation, attendez le jour indiqué, puis reposez la question au songe.`
          : `Le songe reçu est un songe-écho : il parle de votre journée, pas de ${objet}. Votre question reste entière : notez-la, et reposez-la ce soir, une seule question avant de dormir.`;

  const rites: RiteStep[] = [];
  if (verdict === "favorable") {
    rites.push(
      { picto: "/img/pictos/rit_offrande.png", label: "Remercier", texte: "Posez une offrande sur une natte neuve au matin pour la réponse reçue. Remerciez avant d'agir." },
      { picto: "/img/pictos/rit_libation.png", label: "Verser l'eau", texte: "Versez l'eau claire en un filet continu, puis agissez le jour même ou le jour favorable suivant." },
    );
  } else if (verdict === "conditionne") {
    const difficultes = base.symbols.filter((symbol) => symbol.polarity === -1);
    rites.push(
      { picto: "/img/pictos/rit_encens.png", label: "Corriger", texte: difficultes.length ? `Traitez les difficultés signalées avant d'avancer : ${listeImages(difficultes)}.` : "Brûlez un encens court sur le seuil avant d'avancer." },
      { picto: "/img/pictos/rit_natte.png", label: "Noter", texte: "Notez la question, la réponse et les conditions posées." },
    );
  } else if (verdict === "defavorable") {
    rites.push(
      { picto: "/img/pictos/rit_purification.png", label: "Purifier", texte: "Lavez-vous et lavez votre espace : la difficulté qui attaque se retire d'abord." },
      { picto: "/img/pictos/rit_incantation.png", label: "Annuler", texte: "Récitez la formule d'annulation aux quatre côtés du lit, quatre fois par côté." },
      { picto: "/img/pictos/rit_lampe.png", label: "Reposer la question", texte: `Reposez la question, une seule, avant de dormir${jourRetour ? `, au jour indiqué : le ${formatDate(jourRetour.dateIso)}` : ""}.` },
    );
  } else {
    rites.push(
      { picto: "/img/pictos/rit_natte.png", label: "Noter", texte: "Notez le songe-écho sans y chercher plus." },
      { picto: "/img/pictos/rit_lampe.png", label: "Reposer la question", texte: `Reposez la question au moment du coucher, une seule question avant de dormir${jourRetour ? `, de préférence le ${formatDate(jourRetour.dateIso)}` : ", dès ce soir"}.` },
    );
  }

  /* La réponse se lit dans son bloc dédié (« Réponse du songe ») : le
     diagnostic ne la re-cite pas — pas de double emploi. */
  const diagnostic = [
    input.question?.trim()
      ? `Vous avez posé au songe une question sur le domaine suivant : ${theme.label.toLowerCase()}. Vous l'avez formulée ainsi : ${citationQuestion(input.question)}`
      : `Vous avez posé au songe une question sur le domaine suivant : ${theme.label.toLowerCase()}.`,
    phraseOrientation(base.orientationClaire),
    base.symbols.length ? `Voici ce que le songe a montré. ${imagesDites(base.symbols)}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const prescription = [
    verdict === "favorable"
      ? "Avancez dans votre demande dès le jour favorable : notez chaque pas au fur et à mesure, sans compter sur votre mémoire."
      : verdict === "conditionne"
        ? "Corrigez d'abord ce que le songe signale, puis avancez : la demande se sert après la correction, pas avant."
        : verdict === "defavorable"
          ? "Ne décidez rien aujourd'hui : ni engagement, ni rupture, ni dépense nouvelle. La question se repose, elle ne se force pas."
          : "Gardez votre question entière : rien de ce que ce songe-écho a dit ne répond à votre nuit à venir.",
  ].join(" ");

  return {
    usage: "question",
    theme: { key: theme.key, label: theme.label, picto: theme.picto, note: theme.note },
    question: input.question?.trim() ?? "",
    classe: dreamClassFor(input.dreamClassKey),
    orientation: base.orientation,
    orientationClaire: base.orientationClaire,
    indice: base.indice,
    favorables: base.favorables,
    defavorables: base.defavorables,
    neutres: base.neutres,
    symbols: base.symbols,
    verdict,
    verdictLabel,
    verdictPicto,
    repereTechnique: base.repereTechnique,
    reponse,
    jourRetour,
    rites,
    diagnostic,
    prescription,
    /* Conseil propre au client : SA question (reprise mot pour mot), le
       verdict du songe et la conduite de reprise selon la réponse. */
    conseil: [
      input.question?.trim()
        ? `Votre question, « ${input.question.trim()} », reste notée avec la réponse du songe.${verdict === "attente" ? " Reposez-la ce soir, une seule question avant de dormir." : verdict === "defavorable" ? " Reposez-la telle quelle au jour indiqué, sans la reformuler ni la forcer." : verdict === "conditionne" ? " Faites d'abord les corrections demandées, puis avancez." : ""}`
        : `Votre demande sur le domaine suivant reste notée avec la réponse du songe : ${theme.label.toLowerCase()}.${verdict === "attente" ? " Reposez-la ce soir, une seule question avant de dormir." : verdict === "defavorable" ? " Reposez-la telle quelle au jour indiqué, sans la reformuler ni la forcer." : verdict === "conditionne" ? " Faites d'abord les corrections demandées, puis avancez." : ""}`,
      "Posez une seule question par nuit, avant de dormir, et notez le songe au réveil : le songe répond ou se tait, il ne se force pas. Si la même question revient trois nuits sans réponse claire, portez-la à votre praticien en séance plutôt qu'au songe.",
    ].join(" "),
    source: ONIROMETRIE_SOURCE,
  };
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
}
