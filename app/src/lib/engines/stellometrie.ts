/* Stellométrie — table opératoire des 36 décans et lecture du jour
 * (Prof. Achiepo Yapó, Stellométrie, Maison de Vie IKNA, 2026, annexe A,
 * chapitres 8, 10, 11). */

import { computeAstralite } from "./astralite";
import { rituelForEntite, domaineForQuestion, DOMAINES_QUESTIONS, voletRituelTexte, capPhrase, type Rituel, type DomaineQuestion } from "./stellometrie-rituels";
export type { Rituel, DomaineQuestion };
export { rituelForEntite, domaineForQuestion, DOMAINES_QUESTIONS };

const P = "/img/pictos";

export type Decan = {
  no: number;
  nom: string;
  entite: string;
  periode: string;
  influence: number;
  influenceTexte: string;
  /** Ce que cette naissance donne, dit à la personne en français courant
   * (sans nom de décan ni d'entité). */
  plain: string;
  /** Ce que la grande période de douze ans régie par ce décan demande,
   * dit à la personne en français courant. */
  vie: string;
  picto: string;
};

export const DECANS: Decan[] = [
  { no: 1, nom: "Sopdet", entite: "Isis", periode: "1–10", influence: 3, influenceTexte: "Renaissance, crue", plain: "Le ciel de votre naissance vous donne un art des recommencements. Quand quelque chose s'achève, vous savez repartir à neuf.", vie: "Dans cette période, repartez à neuf : ce qui était fermé peut se rouvrir, et ce que vous commencez porte ses fruits.", picto: `${P}/decan_sopdet.png` },
  { no: 2, nom: "Sah", entite: "Osiris", periode: "11–20", influence: 2, influenceTexte: "Mort, renaissance", plain: "Le ciel de votre naissance vous donne la capacité de traverser les pertes et de rebondir. Ce qui tombe en vous se relève.", vie: "Dans cette période, vous traversez des fins et des reprises. Ce qui tombe peut se relever si vous l'accompagnez jusqu'au bout.", picto: `${P}/decan_sah.png` },
  { no: 3, nom: "Soped", entite: "Horus", periode: "21–30", influence: 2, influenceTexte: "Protection, frontière", plain: "Le ciel de votre naissance vous donne le sens des limites. Vous avez l'instinct de protéger ce qui vous appartient.", vie: "Dans cette période, tenez vos limites : protégez les vôtres, défendez ce qui est juste et gardez vos portes.", picto: `${P}/decan_soped.png` },
  { no: 4, nom: "Khenem", entite: "Rê", periode: "31–40", influence: 2, influenceTexte: "Création, fécondité", plain: "Le ciel de votre naissance vous donne le goût de créer. Vous aimez faire grandir les choses autour de vous.", vie: "Dans cette période, créez, lancez et faites grandir : les projets trouvent de la terre pour pousser.", picto: `${P}/decan_khenem.png` },
  { no: 5, nom: "Tepy-a", entite: "Nout", periode: "41–50", influence: 1, influenceTexte: "Ciel, étoiles", plain: "Le ciel de votre naissance vous donne la tête haute et l'envie de viser loin. Vous gardez le regard au-dessus des querelles du jour.", vie: "Dans cette période, prenez de la hauteur : visez loin et prenez soin de votre nom et de votre réputation.", picto: `${P}/decan_tepy_a.png` },
  { no: 6, nom: "Kherty", entite: "Geb", periode: "51–60", influence: 1, influenceTexte: "Terre, nourriture", plain: "Le ciel de votre naissance vous donne les pieds sur terre. Vous avez le sens du concret et du travail qui nourrit.", vie: "Dans cette période, remettez de l'ordre dans votre quotidien : la maison, la terre et les ressources passent avant le reste.", picto: `${P}/decan_kherty.png` },
  { no: 7, nom: "Hery-ib-wy", entite: "Hathor", periode: "61–70", influence: 2, influenceTexte: "Amour, beauté", plain: "Le ciel de votre naissance vous donne le goût de l'harmonie. Vous aimez embellir et mettre la paix dans les relations.", vie: "Dans cette période, les liens comptent : les unions, les familles, les réconciliations et les beaux projets partagés sont au centre.", picto: `${P}/decan_hery_ib_wy.png` },
  { no: 8, nom: "Khenty", entite: "Osiris", periode: "71–80", influence: 2, influenceTexte: "Royauté, pouvoir", plain: "Le ciel de votre naissance vous donne une dignité naturelle. On vous suit quand vous prenez la parole.", vie: "Dans cette période, prenez des responsabilités : dirigez, décidez et assumez ce qui vous revient.", picto: `${P}/decan_khenty.png` },
  { no: 9, nom: "Tepy-a-akht", entite: "Isis", periode: "81–90", influence: 2, influenceTexte: "Héka, protection", plain: "Le ciel de votre naissance vous donne un art de vous protéger et de protéger les vôtres. Des ressources cachées ressortent au bon moment.", vie: "Dans cette période, protégez ce qui est sensible : gardez vos forces et vos secrets.", picto: `${P}/decan_tepy_a_akht.png` },
  { no: 10, nom: "Her-wer", entite: "Horus", periode: "91–100", influence: 2, influenceTexte: "Force, victoire", plain: "Le ciel de votre naissance vous donne de la force dans les épreuves. Vous avez l'envie de gagner.", vie: "Dans cette période, engagez vos combats franchement : les efforts faits avec courage portent des victoires.", picto: `${P}/decan_her_wer.png` },
  { no: 11, nom: "Semdet", entite: "Thot", periode: "101–110", influence: 2, influenceTexte: "Sagesse, écriture", plain: "Le ciel de votre naissance vous donne le goût d'apprendre et de comprendre. Vous aimez consigner ce que vous savez par écrit.", vie: "Dans cette période, apprenez et écrivez : mettez vos comptes et vos idées en ordre.", picto: `${P}/decan_semdet.png` },
  { no: 12, nom: "Wepwawet", entite: "Anubis", periode: "111–120", influence: -1, influenceTexte: "Mort, transition", plain: "Le ciel de votre naissance vous donne l'art des passages. Vous savez tourner la page au bon moment.", vie: "Dans cette période, laissez partir ce qui est fini et ouvrez proprement ce qui vient.", picto: `${P}/decan_wepwawet.png` },
  { no: 13, nom: "Ihy", entite: "Hathor", periode: "121–130", influence: 2, influenceTexte: "Musique, joie", plain: "Le ciel de votre naissance vous donne la joie facile. Vous avez le talent de détendre les maisons.", vie: "Dans cette période, célébrez, chantez et réunissez les vôtres : la joie travaille pour vous.", picto: `${P}/decan_ihy.png` },
  { no: 14, nom: "Sopdou", entite: "Sokar", periode: "131–140", influence: 0, influenceTexte: "Frontière orientale", plain: "Le ciel de votre naissance vous donne la ténacité. Ce qui est dur, vous le portez jusqu'au bout.", vie: "Dans cette période, franchissez les obstacles un à un : la persévérance paie, la précipitation non.", picto: `${P}/decan_sopdou.png` },
  { no: 15, nom: "Kheper", entite: "Khepri", periode: "141–150", influence: 2, influenceTexte: "Transformation, aube", plain: "Le ciel de votre naissance vous donne l'art de transformer. Ce que vous touchez change de forme et progresse.", vie: "Dans cette période, laissez les choses se transformer : accompagnez-les plutôt que de forcer.", picto: `${P}/decan_kheper.png` },
  { no: 16, nom: "Sed", entite: "Bastet", periode: "151–160", influence: 1, influenceTexte: "Protection, guérison", plain: "Le ciel de votre naissance vous donne la douceur qui soigne. Vous avez l'instinct de garder le foyer.", vie: "Dans cette période, réparez et apaisez : prenez soin de votre corps et de votre maison.", picto: `${P}/decan_sed.png` },
  { no: 17, nom: "Nemty", entite: "Seth", periode: "161–170", influence: -2, influenceTexte: "Conflit, chaos", plain: "Le ciel de votre naissance vous donne une force vive et tempétueuse. Apprivoisée, elle devient courage ; laissée brute, elle blesse.", vie: "Dans cette période, tenez vos positions sans blesser : la tempête passe et vous restez debout.", picto: `${P}/decan_nemty.png` },
  { no: 18, nom: "Weret", entite: "Nekhbet", periode: "171–180", influence: 1, influenceTexte: "Royauté, protection", plain: "Le ciel de votre naissance vous donne l'instinct de couvrir les vôtres. On se sent en sécurité avec vous.", vie: "Dans cette période, portez les vôtres : protégez sans étouffer et gardez les bras ouverts.", picto: `${P}/decan_weret.png` },
  { no: 19, nom: "Sekhmet", entite: "Sekhmet", periode: "181–190", influence: 1, influenceTexte: "Guerre, guérison", plain: "Le ciel de votre naissance vous donne une ardeur qui soigne comme elle frappe. Vous coupez le mal net et soignez à chaud.", vie: "Dans cette période, tranchez ce qui brûle et soignez sans attendre : prenez les traitements à temps.", picto: `${P}/decan_sekhmet.png` },
  { no: 20, nom: "Ptah", entite: "Ptah", periode: "191–200", influence: 2, influenceTexte: "Création, artisanat", plain: "Le ciel de votre naissance vous donne les mains qui font. Vous construisez, réparez et mettez au net.", vie: "Dans cette période, mesurez deux fois avant d'agir et faites bien : ce qui est bien fait tient.", picto: `${P}/decan_ptah.png` },
  { no: 21, nom: "Nefertem", entite: "Nefertem", periode: "201–210", influence: 1, influenceTexte: "Beauté, lotus", plain: "Le ciel de votre naissance vous donne le goût de l'apaisement. La beauté et la douceur sont vos armes.", vie: "Dans cette période, embellissez et apaisez : prenez soin des corps et des mots.", picto: `${P}/decan_nefertem.png` },
  { no: 22, nom: "Imhotep", entite: "Imhotep", periode: "211–220", influence: 2, influenceTexte: "Sagesse, médecine", plain: "Le ciel de votre naissance vous donne la mesure. Vous avez le sens du juste soin, du bon dosage et du conseil posé.", vie: "Dans cette période, soignez, bâtissez et mesurez : la patience fait l'œuvre.", picto: `${P}/decan_imhotep.png` },
  { no: 23, nom: "Maa", entite: "Maât", periode: "221–230", influence: 2, influenceTexte: "Justice, équilibre", plain: "Le ciel de votre naissance vous donne le sens du juste. La balance travaille en vous, on vient vous arbitrer.", vie: "Dans cette période, rendez à chacun le sien et réglez ce qui penche.", picto: `${P}/decan_maa.png` },
  { no: 24, nom: "Henqet", entite: "Isis", periode: "231–240", influence: 1, influenceTexte: "Protection, naissance", plain: "Le ciel de votre naissance vous donne l'art de garder et de faire naître. Projets et personnes poussent sous votre aile.", vie: "Dans cette période, accueillez ce qui vient : enfants, projets et commencements naissent sous votre garde.", picto: `${P}/decan_henqet.png` },
  { no: 25, nom: "Bès", entite: "Bès", periode: "241–250", influence: 1, influenceTexte: "Protection, foyer", plain: "Le ciel de votre naissance vous donne la gaieté qui chasse la peur. Vous avez l'instinct de garder les petits.", vie: "Dans cette période, riez et veillez sur les enfants : gardez la maison légère.", picto: `${P}/decan_bes.png` },
  { no: 26, nom: "Taweret", entite: "Taweret", periode: "251–260", influence: 1, influenceTexte: "Maternité, protection", plain: "Le ciel de votre naissance vous donne l'instinct de porter. Grossesses, projets et personnes avancent sous votre garde.", vie: "Dans cette période, veillez de près sur les mères et sur ceux qui viennent : couvrez-les et gardez-les.", picto: `${P}/decan_taweret.png` },
  { no: 27, nom: "Hâpy", entite: "Hâpy", periode: "261–270", influence: 2, influenceTexte: "Crue, abondance", plain: "Le ciel de votre naissance vous donne l'abondance. Ce que vous touchez déborde et nourrit les autres.", vie: "Dans cette période, semez large et gérez bien : laissez l'abondance porter et nourrir autour de vous.", picto: `${P}/decan_hapy.png` },
  { no: 28, nom: "Min", entite: "Min", periode: "271–280", influence: 1, influenceTexte: "Fertilité, virilité", plain: "Le ciel de votre naissance vous donne la force de semer et de faire porter. Cette force vous accompagne dans le champ comme dans la vie.", vie: "Dans cette période, plantez ce que vous voulez voir durer : ce que vous semez maintenant portera dans les années qui suivent.", picto: `${P}/decan_min.png` },
  { no: 29, nom: "Renpet", entite: "Renpet", periode: "281–290", influence: 1, influenceTexte: "Année, temps", plain: "Le ciel de votre naissance vous donne le sens du temps. Les saisons de la vie vous parlent et vous savez attendre.", vie: "Dans cette période, ouvrez et fermez proprement vos cycles : les anniversaires et les étapes se suivent.", picto: `${P}/decan_renpet.png` },
  { no: 30, nom: "Heh", entite: "Heh", periode: "291–300", influence: 1, influenceTexte: "Éternité, infini", plain: "Le ciel de votre naissance vous donne une grande capacité de patience. Vous vous projetez en années et ce que vous accomplissez est durable.", vie: "Dans cette période, fondez loin et écrivez pour longtemps : construisez ce qui doit durer.", picto: `${P}/decan_heh.png` },
  { no: 31, nom: "Shou", entite: "Shou", periode: "301–310", influence: 0, influenceTexte: "Air, séparation", plain: "Le ciel de votre naissance vous donne le souffle et la clarté. Vous séparez le vrai du faux sans effort apparent.", vie: "Dans cette période, prenez vos distances par rapport aux événements : faites de l'air autour de vous et ne mêlez pas ce qui doit rester séparé.", picto: `${P}/decan_shou.png` },
  { no: 32, nom: "Tefnout", entite: "Tefnout", periode: "311–320", influence: 0, influenceTexte: "Eau, humidité", plain: "Le ciel de votre naissance vous donne la sensibilité fine. Vous sentez ce qui s'infiltre et ce qui assèche.", vie: "Dans cette période, séchez ce qui moisit et nourrissez ce qui s'assèche : soyez attentif aux nuances.", picto: `${P}/decan_tefnout.png` },
  { no: 33, nom: "Khonsou", entite: "Khonsou", periode: "321–330", influence: 1, influenceTexte: "Lune, temps", plain: "Le ciel de votre naissance vous donne le sens du bon moment. Vous savez quand frapper et quand attendre.", vie: "Dans cette période, suivez le rythme des choses : chaque étape a son heure, agissez au bon moment.", picto: `${P}/decan_khonsou.png` },
  { no: 34, nom: "Mout", entite: "Mout", periode: "331–340", influence: 1, influenceTexte: "Mère, création", plain: "Le ciel de votre naissance vous donne le cœur de mère. Porter, nourrir et réparer sont des réflexes chez vous.", vie: "Dans cette période, fondez un foyer : recevez, nourrissez et réparez autour de vous.", picto: `${P}/decan_mout.png` },
  { no: 35, nom: "Amon", entite: "Amon", periode: "341–350", influence: 2, influenceTexte: "Caché, création", plain: "Le ciel de votre naissance vous donne des forces cachées. Ce que vous préparez en silence éclate au bon moment.", vie: "Dans cette période, préparez en silence : ce que vous bâtissez sans bruit se manifeste au bon moment.", picto: `${P}/decan_amon.png` },
  { no: 36, nom: "Aten", entite: "Aten", periode: "351–360", influence: 2, influenceTexte: "Soleil, disque solaire", plain: "Le ciel de votre naissance vous donne la lumière franche. Vous mettez les choses au grand jour et avancez visage découvert.", vie: "Dans cette période, agissez à visage découvert : la clarté est votre alliée.", picto: `${P}/decan_aten.png` },
];

export type Triade = { k: number; nom: string; domaine: string; /** La saison de l'année dite simplement à la personne. */ plain: string };

export const TRIADES: Triade[] = [
  { k: 1, nom: "Création", domaine: "Début de l'année, origine, naissance", plain: "Votre saison de naissance vous donne l'élan des commencements. Ce que vous engagez alors garde sa force toute l'année." },
  { k: 2, nom: "Croissance", domaine: "Nourriture, agriculture, enfance", plain: "Votre saison de naissance vous donne le goût de faire grandir. Les projets et les enfants prennent de la force autour de vous." },
  { k: 3, nom: "Eau", domaine: "Crue du Nil, émotions, fertilité", plain: "Votre saison de naissance vous donne la puissance des eaux hautes. Les émotions et les ressources montent, et vous apprenez à leur garder un lit." },
  { k: 4, nom: "Chaleur", domaine: "Sécheresse, épreuves, force", plain: "Votre saison de naissance vous donne la force de traverser les épreuves. Vous tenez bon et vous savez ménager ce qui compte." },
  { k: 5, nom: "Récolte", domaine: "Abondance, récompense, mariage", plain: "Votre saison de naissance vous donne le goût de la récolte et du partage. Ce qui a été semé se ramasse, et les récompenses comme les unions se partagent." },
  { k: 6, nom: "Mort", domaine: "Transformation, renaissance, mystères", plain: "Votre saison de naissance vous donne le sens des fins et des renaissances. Vous savez déposer ce qui est clos et préparer ce qui revient." },
  { k: 7, nom: "Protection", domaine: "Guerre, défense, courage", plain: "Votre saison de naissance vous donne le courage de garder et de défendre. Vous protégez les vôtres et vous tenez aux portes qui comptent." },
  { k: 8, nom: "Sagesse", domaine: "Écriture, connaissance, magie", plain: "Votre saison de naissance vous donne le goût d'apprendre et d'écrire. Vous aimez consigner ce que vous savez et mettre les comptes au net." },
  { k: 9, nom: "Voyage", domaine: "Commerce, navigation, découverte", plain: "Votre saison de naissance vous donne le goût des routes et des échanges. Les départs et les rencontres prennent sens quand vous les préparez." },
  { k: 10, nom: "Justice", domaine: "équilibre, justice, loi", plain: "Votre saison de naissance vous donne le sens de l'équilibre et de la justice. Vous savez régler les différends et rendre à chacun ce qui lui revient." },
  { k: 11, nom: "Transformation", domaine: "Héka, magie, alchimie", plain: "Votre saison de naissance vous donne le goût des changements profonds. Vous savez accompagner ce qui change de nature." },
  { k: 12, nom: "Achèvement", domaine: "Finalité, bilan, renaissance", plain: "Votre saison de naissance vous donne le sens des clôtures. Vous savez terminer, faire les comptes et préparer la page suivante." },
];

export const STELLOMETRIE_SOURCE =
  "Stellométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026.";

/** Décans 1–36 pour les jours 1–360 ; les jours 361–365 sont épagomènes. */
export function decanForDay(jour: number): Decan | null {
  if (!Number.isFinite(jour) || jour < 1 || jour > 360) return null;
  return DECANS[Math.ceil(jour / 10) - 1] ?? null;
}

export function triadeForDecan(no: number): Triade | null {
  if (!Number.isFinite(no) || no < 1 || no > 36) return null;
  return TRIADES[Math.ceil(no / 3) - 1] ?? null;
}

export function statutDuJour(indice: number): "faste" | "névralgique" | "funeste" {
  if (indice >= 3) return "faste";
  if (indice <= -3) return "funeste";
  return "névralgique";
}

/** Le statut du jour dit en langage courant, sans notation technique. */
export function statutLabel(statut: "faste" | "névralgique" | "funeste"): string {
  if (statut === "faste") return "Jour faste";
  if (statut === "funeste") return "Jour funeste";
  return "Jour névralgique";
}

/* ————— Formulations dites à la personne consultée —————
 * Sans nom de décan, sans entité, sans phase lunaire ni étiquette de jour :
 * le calcul du manuel reste en interne, la lecture parle en français courant. */

export function statutTitrePlain(statut: string): string {
  if (statut === "faste") return "Jour porteur";
  if (statut === "funeste") return "Jour pesant";
  return "Jour partagé";
}

export function statutPhrasePlain(statut: string): string {
  if (statut === "faste") return "un jour porteur, bon pour commencer et pour agir";
  if (statut === "funeste") return "un jour pesant, où il vaut mieux attendre, observer et se protéger";
  return "un jour partagé, où l'on avance avec prudence et mesure";
}

export function momentNaissancePlain(zone: string): string {
  if (zone === "croissant") return "Le moment de votre naissance vous donne la force de commencer et de faire grandir. Ce que vous engagez alors prend racine et porte.";
  if (zone === "premier quartier") return "Le moment de votre naissance vous donne le sens de la décision. Vous savez trancher et donner une direction claire à ce qui est en route.";
  if (zone === "pleine lune") return "Le moment de votre naissance vous donne une force pleine et visible. Vous avancez à visage découvert.";
  return "Le moment de votre naissance vous donne le sens de l'achèvement. Vous savez terminer ce qui est commencé et laisser partir ce qui est fini.";
}

export type MoonPhase = { age: number; zone: string; IL: number };

/** Phase lunaire calculée (mois synodique 29,53059 j depuis la nouvelle lune de référence). */
export function moonPhase(dateIso: string): MoonPhase {
  const synodic = 29.530588853;
  const epoch = Date.UTC(2000, 0, 6, 18, 14);
  const date = new Date(`${dateIso}T00:00:00Z`);
  const days = (date.getTime() - epoch) / 86400000;
  const age = ((days % synodic) + synodic) % synodic;
  if (age < 7.4) return { age, zone: "croissant", IL: 1 };
  if (age < 14.77) return { age, zone: "premier quartier", IL: 0 };
  if (age < 22.15) return { age, zone: "pleine lune", IL: -1 };
  return { age, zone: "déclin", IL: 0 };
}

export type StellometrieReading = {
  decan: Decan;
  triade: Triade;
  phase: MoonPhase;
  indiceJour: number;
  statut: "faste" | "névralgique" | "funeste";
  /** Repères techniques du livre (triplet du ciel, I(j)), à l'usage du praticien. */
  repereTechnique: string;
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/* Met une énumération documentée (« Renaissance, crue ») en français courant :
   « de renaissance et de crue », avec l'élision devant une voyelle. */
export function avecDe(texte: string): string {
  const items = texte.toLowerCase().split(/,\s*/).filter(Boolean);
  const prefixes = items.map((mot) =>
    /^[aeiouyéèêàâôîïûh]/.test(mot) ? `d'${mot}` : `de ${mot}`,
  );
  if (prefixes.length <= 1) return prefixes.join("");
  return `${prefixes.slice(0, -1).join(", ")} et ${prefixes[prefixes.length - 1]}`;
}

/* Cite une question posée par le client en fin de phrase : le point final
   n'est ajouté que si la question ne se termine pas déjà par un signe. */
function citationQuestion(question: string): string {
  const q = question.trim();
  return `« ${q} »${/[?!.]$/.test(q) ? "" : "."}`;
}

function signe(valeur: number): string {
  return (valeur > 0 ? "+" : "") + String(valeur);
}

/** Lecture du décan de naissance et du statut du jour (I = 2·ID + IL + C). */
export function readStellometrie(
  jourDuCycle: number,
  dateIso: string,
  celestialEvent: string,
): StellometrieReading | null {
  const decan = decanForDay(jourDuCycle);
  if (!decan) return null;
  const triade = triadeForDecan(decan.no);
  if (!triade) return null;
  const phase = moonPhase(dateIso);
  const C = celestialEvent === "favorable" ? 2 : celestialEvent === "defavorable" ? -2 : 0;
  const indiceJour = 2 * decan.influence + phase.IL + C;
  const statut = statutDuJour(indiceJour);

  /* Repères techniques du livre, pour le praticien : le triplet du ciel
     (décan, phase lunaire, statut) et l'indice I(j) = 2·I_D + I_L + C.
     Le texte destiné au client, lui, n'en porte jamais trace. */
  const phaseNom =
    phase.zone === "croissant"
      ? "croissant"
      : phase.zone === "premier quartier"
        ? "premier quartier"
        : phase.zone === "pleine lune"
          ? "pleine lune"
          : "déclin";
  const repereTechnique = `Triplet du ciel : décan ${decan.no} ${decan.nom} (I_D = ${signe(decan.influence)}) · lune ${phaseNom} (I_L = ${signe(phase.IL)}) · événement céleste C = ${signe(C)} — indice du jour I(j) = 2·I_D + I_L + C = ${signe(indiceJour)} → jour ${statut}.`;

  /* Lecture dite à la personne : le calcul du manuel (I = 2·ID + IL + C)
     reste appliqué en interne pour déterminer le statut du jour, mais il n'est
     jamais montré au consultant — le diagnostic, la prescription et le conseil
     se disent en phrases courantes, sans décan, sans entité, sans lune ni
     étiquette de jour. */
  /* Le constat se dit sans la conduite : la conduite est l'affaire de la
     prescription — diagnostic et prescription ne se répètent pas. */
  const statutTexte =
    statut === "faste"
      ? "Le ciel de ce jour vous est favorable : le jour lui-même est porteur."
      : statut === "funeste"
        ? "Le ciel de ce jour pèse : le jour lui-même est lourd."
        : "Le ciel de ce jour est partagé : ni franchement porteur, ni lourd.";

  const signeTexte =
    celestialEvent === "favorable"
      ? "Un signe céleste favorable a été observé ce jour-là : il soutient vos démarches et facilite les commencements."
      : celestialEvent === "defavorable"
        ? "Un signe céleste défavorable a été observé ce jour-là : il rend la journée plus lourde et demande de la retenue."
        : "";

  const diagnostic = [
    decan.plain,
    triade.plain,
    statutNaissancePlain(statut),
    momentNaissancePlain(phase.zone),
    statutTexte,
    signeTexte,
  ]
    .filter(Boolean)
    .join(" ");

  const prescription =
    statut === "faste"
      ? "C'est le bon moment pour agir : lancez ce qui vous tient à cœur, officialisez vos engagements, adressez-vous aux personnes qui comptent et commencez les démarches importantes. Ce qui est bien commencé ce jour-là part avec le ciel pour lui."
      : statut === "funeste"
        ? "N'engagez rien d'irréversible aujourd'hui : reportez les décisions définitives, les signatures et les confrontations. Prenez cette journée comme un temps de recul : observez, prenez soin de vous et de vos proches, laissez passer la charge du ciel."
        : "Avancez pas à pas : faites le travail courant, mettez de l'ordre dans ce qui est en cours et préparez vos projets. Gardez les engagements définitifs pour un jour où le ciel sera plus clair.";

  /* Conseil propre au client : il reprend le décan qui le garde, le statut
     du jour consulté, le signe céleste relevé et la conduite de suite —
     jamais une maxime générique identique pour tous. */
  const conseil = [
    `${decan.nom}, le décan qui vous garde depuis votre naissance, règle aussi ce jour-là : ce que vous y engagez se tient sur ce que vous êtes.`,
    statut === "faste"
      ? "Faites ce jour-là ce qui compte pour vous en ce moment : commencez, engagez, officialisez. Laissez ensuite au jour porteur le soin de porter."
      : statut === "funeste"
        ? "Ce jour-là, prenez soin de vous et des vôtres : ce que vous reportez n'est pas perdu, il attend un ciel qui le sert."
        : "Ce jour-là, faites l'essentiel une chose après l'autre : gardez pour plus clair ce qui se conclut une fois pour toutes.",
    celestialEvent === "favorable"
      ? "Le signe céleste relevé ce jour-là vient encore soutenir vos démarches."
      : celestialEvent === "defavorable"
        ? "Le signe céleste relevé ce jour-là demande de la retenue en plus de la prudence."
        : "",
    "Consignez dans votre journal de vie ce que ce jour vous a fait faire ou reporter : c'est ainsi que votre calendrier apprend, jour après jour, à lire le ciel pour vous. Cette lecture est un miroir qui éclaire votre chemin. Elle ne décide pas à votre place : le choix vous appartient toujours.",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    decan,
    triade,
    phase,
    indiceJour,
    statut,
    repereTechnique,
    diagnostic,
    prescription,
    conseil,
    source: STELLOMETRIE_SOURCE,
  };
}

/* ————— Second usage : le conseil d'action —————
 * Le consultant vise une action à une date ou sur une plage ; le conseil
 * confronte son décan de naissance au ciel du jour de la consultation,
 * au ciel des jours visés et à la nature de l'activité. Le calcul reste
 * interne ; la réponse se dit en phrases claires et sans ambiguïté. */

export type Activite = {
  key: string;
  label: string;
  /** Triades de l'année (k 1–12) dont le ciel porte cette activité. */
  triadesFavorables: number[];
  /** Triades (k 1–12) pendant lesquelles cette activité va mal. */
  triadesEnTension: number[];
  /** Consigne claire quand le ciel sert l'activité. */
  acteFavorable: string;
  /** Consigne claire quand le ciel s'oppose à l'activité. */
  acteDefavorable: string;
};

export const ACTIVITES: Activite[] = [
  {
    key: "voyage",
    label: "Voyage ou déplacement important",
    triadesFavorables: [9],
    triadesEnTension: [4],
    acteFavorable:
      "Partez ce jour-là, de préférence le matin, avec votre amulette de route ; ne différez pas le départ.",
    acteDefavorable:
      "Ne partez pas ce jour-là : reportez le départ au jour recommandé ci-dessous.",
  },
  {
    key: "commerce",
    label: "Commerce, vente ou achat marchand",
    triadesFavorables: [9, 5],
    triadesEnTension: [6],
    acteFavorable:
      "Vendez ou achetez ce jour-là, en matinée ; concluez le marché le même jour sans le laisser traîner.",
    acteDefavorable:
      "Ne concluez aucun marché ce jour-là : gardez l'argent en attente jusqu'au jour recommandé.",
  },
  {
    key: "mariage",
    label: "Mariage, union ou fiançailles",
    triadesFavorables: [5, 1],
    triadesEnTension: [6],
    acteFavorable:
      "Célébrez l'union ce jour-là et rendez-la publique le même jour : annonces faites, témoins réunis, dot versée devant eux.",
    acteDefavorable:
      "Ne célébrez pas ce jour-là : déplacez la cérémonie au jour recommandé ci-dessous.",
  },
  {
    key: "plantation",
    label: "Plantation, semailles ou travaux agricoles",
    triadesFavorables: [2, 3],
    triadesEnTension: [4],
    acteFavorable:
      "Semez ou plantez ce jour-là dès le matin ; arrosez et couvrez le semis le même jour.",
    acteDefavorable:
      "Ne semez ni ne plantez ce jour-là : le grain brûlerait ; attendez le jour recommandé.",
  },
  {
    key: "construction",
    label: "Construction, travaux ou réparation d'un bâtiment",
    triadesFavorables: [1, 7],
    triadesEnTension: [6],
    acteFavorable:
      "Ouvrez les travaux ce jour-là : posez la première pierre ou tracez la première mesure, puis ne vous arrêtez pas en chemin.",
    acteDefavorable:
      "N'ouvrez pas les travaux ce jour-là : les fondations demandent un ciel plus stable ; attendez le jour recommandé.",
  },
  {
    key: "demenagement",
    label: "Déménagement ou changement de résidence",
    triadesFavorables: [1, 12],
    triadesEnTension: [6],
    acteFavorable:
      "Installez-vous ce jour-là : transportez vos affaires le matin et dormez dans le nouveau foyer le soir même.",
    acteDefavorable:
      "Ne déménagez pas ce jour-là : attendez le jour recommandé pour quitter l'ancien foyer.",
  },
  {
    key: "justice",
    label: "Procès, litige ou démarche de justice",
    triadesFavorables: [10],
    triadesEnTension: [4],
    acteFavorable:
      "Déposez ou plaidez ce jour-là, dossiers complets et faits écrits ; l'audience vous sert.",
    acteDefavorable:
      "N'engagez ni ne plaidez rien ce jour-là : la balance ne vous portera pas ; attendez le jour recommandé.",
  },
  {
    key: "etudes",
    label: "Études, examen ou concours",
    triadesFavorables: [8, 2],
    triadesEnTension: [6],
    acteFavorable:
      "Passez l'épreuve ou commencez la révision ce jour-là ; écrivez, relisez, et ne quittez pas la page entamée.",
    acteDefavorable:
      "Ne passez pas l'épreuve ce jour-là : la mémoire est lourde ; reportez-la ou choisissez le jour recommandé.",
  },
  {
    key: "sante",
    label: "Soin, traitement ou opération de santé",
    triadesFavorables: [7, 8],
    triadesEnTension: [6],
    acteFavorable:
      "Commencez le traitement ou l'opération ce jour-là, le corps reposé ; suivez la posologie jusqu'au bout.",
    acteDefavorable:
      "N'entamez ni traitement ni opération ce jour-là : le corps est sous charge ; attendez le jour recommandé.",
  },
  {
    key: "spiritualite",
    label: "Cérémonie, culte, initiation ou offrande",
    triadesFavorables: [11, 8],
    triadesEnTension: [4],
    acteFavorable:
      "Célébrez le rite ce jour-là, après une nuit passée en préparation ; faites l'offrande au moment dit.",
    acteDefavorable:
      "Ne célébrez pas ce jour-là : gardez le rite pour le jour recommandé et préparez-vous en silence.",
  },
  {
    key: "negociation",
    label: "Négociation, réunion ou réconciliation",
    triadesFavorables: [10, 3],
    triadesEnTension: [7],
    acteFavorable:
      "Rencontrez votre interlocuteur ce jour-là et sortez de la séance avec un accord clair, écrit mot à mot.",
    acteDefavorable:
      "N'ouvrez pas la discussion ce jour-là : les paroles pèsent faux ; attendez le jour recommandé.",
  },
  {
    key: "signature",
    label: "Signature, contrat ou engagement écrit",
    triadesFavorables: [10, 5],
    triadesEnTension: [6],
    acteFavorable:
      "Signez ce jour-là, avant midi, en présence de vos témoins, et gardez chacun une copie.",
    acteDefavorable:
      "Ne signez rien ce jour-là : une signature prise ce jour porte dispute ; attendez le jour recommandé.",
  },
  {
    key: "emploi",
    label: "Recherche d'emploi, candidature ou entretien",
    triadesFavorables: [5, 2],
    triadesEnTension: [6],
    acteFavorable:
      "Déposez votre candidature ou passez l'entretien ce jour-là ; relancez une seule fois, trois jours après.",
    acteDefavorable:
      "Ne déposez pas ce jour-là : la candidature se perdrait dans la foule ; attendez le jour recommandé.",
  },
  {
    key: "naissance",
    label: "Naissance attendue ou projet d'enfant",
    triadesFavorables: [3, 1],
    triadesEnTension: [4],
    acteFavorable:
      "Le jour sert la venue : préparez tout ce jour-là et laissez la naissance suivre son cours sans intervention précipitée.",
    acteDefavorable:
      "Ce jour ne sert pas la venue : évitez de provoquer ou de précipiter quoi que ce soit ; attendez le jour recommandé.",
  },
  {
    key: "cloture",
    label: "Bilan, clôture ou fin d'un cycle",
    triadesFavorables: [12, 6],
    triadesEnTension: [1],
    acteFavorable:
      "Clôturez ce jour-là : comptez, soldez, rendez ce qui doit être rendu et fermez le registre.",
    acteDefavorable:
      "Ne clôturez rien ce jour-là : les comptes resteraient ouverts ; attendez le jour recommandé.",
  },
  {
    key: "projet",
    label: "Lancement de projet ou début d'activité",
    triadesFavorables: [1, 9],
    triadesEnTension: [12],
    acteFavorable:
      "Lancez ce jour-là : dites le projet en public, engagez la première dépense et fixez la première date.",
    acteDefavorable:
      "Ne lancez rien ce jour-là : le projet partirait de travers ; attendez le jour recommandé.",
  },
  {
    key: "achat_bien",
    label: "Achat ou vente d'un bien (terrain, maison, animal)",
    triadesFavorables: [5, 9],
    triadesEnTension: [6],
    acteFavorable:
      "Concluez l'achat ou la vente ce jour-là : prix mesuré, témoin présent, montant versé devant lui.",
    acteDefavorable:
      "Ne concluez pas ce jour-là : le bien cacherait un défaut ; attendez le jour recommandé.",
  },
  {
    key: "autre",
    label: "Autre activité",
    triadesFavorables: [],
    triadesEnTension: [],
    acteFavorable:
      "Agissez ce jour-là, simplement et jusqu'au bout : ce qui est commencé dans un jour porteur suit son cours.",
    acteDefavorable:
      "N'agissez pas ce jour-là : attendez le jour recommandé pour engager votre activité.",
  },
];

/** Réponse du décan de naissance au décan du jour : même temps (2),
    temps voisin (1), temps opposé du cycle (−2), temps neutre (0). */
export function affiniteTriades(kNaissance: number, kJour: number): number {
  if (kNaissance === kJour) return 2;
  const diff = Math.abs(kNaissance - kJour);
  if (diff === 1 || diff === 11) return 1;
  if (diff === 6) return -2;
  return 0;
}

const formatLong = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Date dite en toutes lettres : « vendredi 8 mai 2026 ». */
export function formatDateLong(iso: string): string {
  return formatLong.format(new Date(`${iso}T12:00:00Z`));
}

export type JourConseil = {
  dateIso: string;
  decanNom: string;
  decanNo: number | null;
  entite: string;
  influenceTexte: string;
  picto: string;
  statut: "faste" | "névralgique" | "funeste";
  lune: string;
  /** Indice du jour I(j) = 2·I_D + I_L (+ C) — repère praticien, jamais dans le texte client. */
  indice?: number;
  /** Le jour résumé en une phrase naturelle, sans notation technique. */
  note: string;
};

/** Repère technique du livre pour un jour pesé : triplet (décan, lune, statut)
 * et indice I(j) = 2·I_D + I_L + C (C = 0 en l'absence d'événement consigné). */
function repereJour(jour: JourConseil): string {
  const indice =
    jour.indice !== undefined
      ? ` — I(j) = 2·I_D + I_L + C = ${jour.indice > 0 ? "+" : ""}${jour.indice}`
      : " — jour hors des 36 décans, hors indice";
  return `${formatDateLong(jour.dateIso)} : triplet (${jour.decanNom}, ${jour.lune}, ${jour.statut})${indice}.`;
}

const statutPart: Record<"faste" | "névralgique" | "funeste", number> = {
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

function evalueJour(
  dateIso: string,
  kNaissance: number | null,
  activite: Activite,
  objet: string = "l'activité prévue",
): { jour: JourConseil; score: number } {
  return evalueJourCore(dateIso, kNaissance, objet, activite.triadesFavorables, activite.triadesEnTension);
}

/** Le jour résumé : décan du jour, lune, statut, affinité avec la naissance,
    portée de l'activité ou de la demande. Le score reste interne. */
function evalueJourCore(
  dateIso: string,
  kNaissance: number | null,
  objet: string,
  triadesFavorables: number[],
  triadesEnTension: number[],
): { jour: JourConseil; score: number } {
  const astro = computeAstralite(dateIso);
  const phase = moonPhase(dateIso);
  const lune =
    phase.zone === "croissant"
      ? "lune croissante"
      : phase.zone === "premier quartier"
        ? "lune au premier quartier"
        : phase.zone === "pleine lune"
          ? "pleine lune"
          : "lune déclinante";

  const decan = decanForDay(astro.jourDuCycle);
  if (!decan) {
    const nomEpagomene = astro.jourEpagomene?.split("— ")[1] ?? "jour épagomène";
    return {
      score: -1,
      jour: {
        dateIso,
        decanNom: `Épagomène de ${nomEpagomene}`,
        decanNo: null,
        entite: nomEpagomene,
        influenceTexte: "jour hors des 36 décans",
        picto: `${P}/decan_epagomene.png`,
        statut: "névralgique",
        lune,
        note: `Ce jour est à part : il se situe hors des trente-six temps de l'année et porte la naissance d'une grande figure. Réservez-le aux rites et aux bilans, et n'y engagez pas ${objet}.`,
      },
    };
  }

  const triade = triadeForDecan(decan.no);
  const statut = statutDuJour(2 * decan.influence + phase.IL);
  const affinite = kNaissance && triade ? affiniteTriades(kNaissance, triade.k) : 0;
  const activitePart = triadesFavorables.includes(triade?.k ?? -1)
    ? 2
    : triadesEnTension.includes(triade?.k ?? -1)
      ? -2
      : 0;
  const score = statutPart[statut] + affinite + activitePart;

  const statutPhrase =
    statut === "faste"
      ? "C'est un jour porteur, bon pour commencer et pour agir."
      : statut === "funeste"
        ? "C'est un jour pesant : il vaut mieux attendre, observer et se protéger."
        : "C'est un jour partagé : on avance avec prudence et mesure.";
  const affinitePhrase =
    affinite === 2
      ? "Ce jour porte le même temps de l'année que votre naissance."
      : affinite === 1
        ? "Ce jour porte un temps voisin du vôtre, dans la continuité de votre chemin."
        : affinite === -2
          ? "C'est le temps opposé à votre naissance : les choses y pèsent double."
          : "C'est un temps neutre pour votre naissance.";
  const activitePhrase = activitePart
    ? activitePart > 0
      ? `Ce jour sert directement ${objet}.`
      : `Ce jour va contre ${objet}.`
    : `Ce jour ne se déclare ni pour ni contre ${objet}.`;

  return {
    score,
    jour: {
      dateIso,
      decanNom: decan.nom,
      decanNo: decan.no,
      entite: decan.entite,
      influenceTexte: decan.influenceTexte,
      picto: decan.picto,
      statut,
      lune,
      indice: 2 * decan.influence + phase.IL,
      note: `${statutPhrase} ${affinitePhrase} ${activitePhrase}`,
    },
  };
}

export type ConseilAction = {
  /** Repères techniques du livre (triplet du ciel, I(j)), à l'usage du praticien. */
  repereTechnique: string;
  usage: "conseil";
  activite: { key: string; label: string };
  dateConsultation: string;
  dateDebut: string;
  dateFin: string;
  decanNaissance: {
    no: number;
    nom: string;
    entite: string;
    influenceTexte: string;
    plain: string;
    picto: string;
  } | null;
  epagomeneNaissance: string | null;
  triadeNaissance: { nom: string; domaine: string } | null;
  statutConsultation: { decanNom: string; decanPicto: string | null; statut: string; note: string };
  verdict: "favorable" | "conditionne" | "defavorable";
  verdictLabel: string;
  verdictPicto: string;
  jours: JourConseil[];
  jourRecommande: JourConseil | null;
  joursSecondaires: JourConseil[];
  /** Vrai si le jour de report porte vraiment l'activité (score porteur). */
  reportePorteur: boolean;
  jourReporte: JourConseil | null;
  rituel: Rituel | null;
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/** Conseil d'action clair : verdict, jour recommandé, consignes sans ambiguïté. */
export function conseilStellometrique(input: {
  birthDate: string;
  activiteKey: string;
  dateDebut: string;
  dateFin?: string;
  dateConsultation?: string;
}): ConseilAction {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)) {
    throw new Error("La date de naissance du client est nécessaire au conseil.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateDebut)) {
    throw new Error("Renseignez la date visée de l'activité (jour, mois et année).");
  }
  const activite =
    ACTIVITES.find((item) => item.key === input.activiteKey) ?? ACTIVITES[ACTIVITES.length - 1];
  const debut = input.dateDebut;
  const fin = input.dateFin && input.dateFin >= debut ? input.dateFin : debut;
  const dateConsultation = input.dateConsultation ?? dateAujourdhui();

  /* Décan de naissance (les jours épagomènes restent hors des 36 décans). */
  const astroNaissance = computeAstralite(input.birthDate);
  const decanNaissance = decanForDay(astroNaissance.jourDuCycle);
  const triadeNaissance = decanNaissance ? triadeForDecan(decanNaissance.no) : null;
  const kNaissance = triadeNaissance?.k ?? null;

  /* Situation le jour de la consultation. */
  const astroCons = computeAstralite(dateConsultation);
  const decanCons = decanForDay(astroCons.jourDuCycle);
  const statutCons: "faste" | "névralgique" | "funeste" = decanCons
    ? statutDuJour(2 * decanCons.influence + moonPhase(dateConsultation).IL)
    : "névralgique";
  const statutConsNote =
    statutCons === "faste"
      ? "Vous pouvez préparer et décider dès aujourd'hui."
      : statutCons === "funeste"
        ? "Consultez et préparez aujourd'hui, mais n'engagez rien encore."
        : "Vous pouvez préparer aujourd'hui ; gardez l'acte pour un jour plus clair.";

  /* Évaluation des jours visés. */
  const vises = plageJours(debut, fin).map((jour) => evalueJour(jour, kNaissance, activite));
  if (!vises.length) {
    throw new Error("Les dates visées ne sont pas valides : vérifiez le jour visé.");
  }
  const meilleur = vises.reduce(
    (acc, item) => (item.score > acc.score ? item : acc),
    vises[0],
  );

  /* Recherche du premier jour vraiment porteur après la date donnée (jusqu'à 150 jours). */
  function premierJourPorteur(apres: string): { jour: JourConseil; score: number } | null {
    const start = Date.parse(`${apres}T00:00:00Z`) + 86400000;
    let fallback: { jour: JourConseil; score: number } | null = null;
    for (let i = 0; i < 150; i += 1) {
      const iso = new Date(start + i * 86400000).toISOString().slice(0, 10);
      const evaluation = evalueJour(iso, kNaissance, activite);
      if (evaluation.score >= 3) return evaluation;
      if (!fallback || evaluation.score > fallback.score) fallback = evaluation;
    }
    return fallback;
  }

  function consigneReport(reporte: { jour: JourConseil; score: number } | null): string | null {
    if (!reporte) return null;
    return reporte.score >= 3
      ? `Reportez-la au ${formatDateLong(reporte.jour.dateIso)}. ${reporte.jour.note}`
      : `Aucun jour franchement porteur n'arrive avant le ${formatDateLong(reporte.jour.dateIso)}. Si vous ne pouvez pas attendre au-delà, ce jour-là est le moins défavorable. ${reporte.jour.note}`;
  }

  const verdict: ConseilAction["verdict"] =
    meilleur.score >= 3 ? "favorable" : meilleur.score >= 0 ? "conditionne" : "defavorable";
  const verdictLabel =
    verdict === "favorable"
      ? "Favorable"
      : verdict === "conditionne"
        ? "Favorable sous conditions"
        : "Défavorable";

  /* Diagnostic : qui consulte, quelle activité, quel ciel. */
  const diagnosticParts: string[] = [];
  if (decanNaissance && triadeNaissance) {
    diagnosticParts.push(
      `${decanNaissance.plain} ${triadeNaissance.plain}`,
    );
  } else {
    diagnosticParts.push(
      "Vous êtes né un jour à part, hors des trente-six temps de l'année : le conseil se règle alors surtout sur le ciel des jours visés et la nature de l'activité.",
    );
  }
  if (activite.triadesFavorables.length) {
    const domaines = activite.triadesFavorables
      .map((k) => TRIADES[k - 1]?.domaine.toLowerCase())
      .filter(Boolean)
      .join(" ou bien ");
    diagnosticParts.push(
      `Votre activité, ${activite.label.toLowerCase()}, se porte mieux quand le ciel porte ces thèmes : ${domaines}.`,
    );
  }
  diagnosticParts.push(
    `Aujourd'hui, ${formatDateLong(dateConsultation)}, c'est ${statutPhrasePlain(statutCons)}. ${statutConsNote}`,
  );
  diagnosticParts.push(
    debut === fin
      ? `Pour le ${formatDateLong(debut)}, voici ce que dit le ciel. ${meilleur.jour.note}`
      : `Sur la plage du ${formatDateLong(debut)} au ${formatDateLong(fin)}, le jour le plus porteur est le ${formatDateLong(meilleur.jour.dateIso)}. ${meilleur.jour.note}`,
  );
  /* Le verdict se lit dans son bloc dédié et dans la consigne de la
     prescription : le diagnostic ne le répète pas (pas de double emploi). */

  /* Prescription : consigne univoque selon le verdict. */
  const prescriptionParts: string[] = [];
  const joursSecondaires = vises
    .filter((item) => item.jour.dateIso !== meilleur.jour.dateIso && item.score >= 3)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.jour);

  if (verdict === "favorable") {
    if (debut === fin) {
      prescriptionParts.push(
        `Le ${formatDateLong(debut)} vous sert. ${activite.acteFavorable}`,
      );
    } else {
      prescriptionParts.push(
        `Agissez le ${formatDateLong(meilleur.jour.dateIso)}, le jour le plus porteur de votre plage. ${activite.acteFavorable}`,
      );
    }
    if (joursSecondaires.length) {
      prescriptionParts.push(
        `${joursSecondaires.length === 1 ? "Un autre jour vous sert aussi" : `${joursSecondaires.length} autres jours vous servent aussi`} : ${joursSecondaires.map((jour) => formatDateLong(jour.dateIso)).join(", ")}.`,
      );
    }
  } else if (verdict === "conditionne") {
    prescriptionParts.push(
      `Vous pouvez agir le ${formatDateLong(meilleur.jour.dateIso)}, avec une réserve. Faites l'acte simple et réversible, sans rien conclure d'irréversible ce jour-là.`,
    );
    const reporte = premierJourPorteur(meilleur.jour.dateIso);
    if (reporte && reporte.score >= 3) {
      prescriptionParts.push(
        `Si l'acte doit être définitif, gardez-le pour le ${formatDateLong(reporte.jour.dateIso)}. ${reporte.jour.note}`,
      );
    }
  } else {
    prescriptionParts.push(
      `${debut === fin ? `Le ${formatDateLong(debut)}` : `Du ${formatDateLong(debut)} au ${formatDateLong(fin)}`}, n'engagez pas cette activité. ${activite.acteDefavorable}`,
    );
    const consigne = consigneReport(premierJourPorteur(fin));
    if (consigne) prescriptionParts.push(consigne);
  }

  const reportFinal =
    verdict === "favorable"
      ? null
      : premierJourPorteur(verdict === "conditionne" ? meilleur.jour.dateIso : fin);

  /* Prescription rituelle : le rite du jour recommandé, dit simplement. */
  const rituel = rituelForEntite(meilleur.jour.entite) ?? (decanNaissance ? rituelForEntite(decanNaissance.entite) : null);
  if (rituel) {
    prescriptionParts.push(voletRituelTexte(rituel));
  }

  return {
    usage: "conseil" as const,
    activite: { key: activite.key, label: activite.label },
    dateConsultation,
    dateDebut: debut,
    dateFin: fin,
    decanNaissance: decanNaissance
      ? {
          no: decanNaissance.no,
          nom: decanNaissance.nom,
          entite: decanNaissance.entite,
          influenceTexte: decanNaissance.influenceTexte,
          plain: decanNaissance.plain,
          picto: decanNaissance.picto,
        }
      : null,
    epagomeneNaissance: decanNaissance ? null : astroNaissance.jourEpagomene,
    triadeNaissance: triadeNaissance
      ? { nom: triadeNaissance.nom, domaine: triadeNaissance.domaine }
      : null,
    statutConsultation: {
      decanNom: decanCons?.nom ?? "Épagomène",
      decanPicto: decanCons?.picto ?? null,
      statut: statutCons,
      note: statutConsNote,
    },
    verdict,
    verdictLabel,
    verdictPicto: VERDICT_PICTOS[verdict],
    jours: vises.map((item) => item.jour),
    jourRecommande: meilleur.jour,
    joursSecondaires,
    jourReporte: reportFinal?.jour ?? null,
    reportePorteur: (reportFinal?.score ?? 0) >= 3,
    rituel,
    repereTechnique: `Jour de la consultation — ${repereJour(evalueJourCore(dateConsultation, kNaissance, "la consultation", [], []).jour)} Jour recommandé — ${repereJour(meilleur.jour)}${reportFinal ? ` Jour de report — ${repereJour(reportFinal.jour)}` : ""}`,
    diagnostic: diagnosticParts.join(" "),
    prescription: prescriptionParts.join(" "),
    /* Conseil propre au client : il reprend l'activité visée, les dates,
       le verdict et le décan gardien de la personne consultée. */
    conseil: [
      verdict === "favorable"
        ? `Le ciel porte votre activité, ${activite.label.toLowerCase()}. ${debut === fin ? `Engagez-vous le ${formatDateLong(debut)}` : `Engagez-vous le ${formatDateLong(meilleur.jour.dateIso)}, le jour le plus porteur de votre plage`}. Agissez au jour dit et laissez la date faire sa part.`
        : verdict === "conditionne"
          ? `Le ciel ne refuse pas votre activité, ${activite.label.toLowerCase()} : il demande de la retenue. Faites l'acte simple et réversible, et gardez le définitif pour le jour porteur indiqué.`
          : `Le ciel ne sert pas votre activité, ${activite.label.toLowerCase()}, ${debut === fin ? "à cette date" : "à ces dates"} : ce n'est ni l'affaire ni vous, c'est le moment. Le jour de report indiqué remet tout à l'endroit.`,
      reportFinal
        ? `Notez dans votre journal de vie l'acte prévu, le jour choisi et le jour de report (${formatDateLong(reportFinal.jour.dateIso)}) en réserve : si la date change, revenez consulter avant d'engager quoi que ce soit.`
        : "Notez dans votre journal de vie l'acte prévu et sa date : si la date change, revenez consulter avant d'engager quoi que ce soit.",
      decanNaissance
        ? `${decanNaissance.nom}, votre décan gardien, reste votre ancre pour toute décision : le ciel donne le moment, la terre porte l'acte ; agir au bon jour ne remplace pas le travail bien fait.`
        : "Le ciel donne le moment, la terre porte l'acte : agir au bon jour ne remplace pas le travail bien fait.",
    ].join(" "),
    source: STELLOMETRIE_SOURCE,
  };
}

/* ————— Icônes du système d'images : lunes, statuts de jour, verdicts, usages ————— */

export const MOON_PICTOS: Record<string, string> = {
  croissant: `${P}/lune_croissante.png`,
  "premier quartier": `${P}/lune_quartier.png`,
  "pleine lune": `${P}/lune_pleine.png`,
  déclin: `${P}/lune_declin.png`,
};

export const JOUR_PICTOS: Record<string, string> = {
  faste: `${P}/jour_faste.png`,
  névralgique: `${P}/jour_nevralgique.png`,
  funeste: `${P}/jour_funeste.png`,
};

export const VERDICT_PICTOS: Record<string, string> = {
  favorable: `${P}/stello_verdict_favorable.png`,
  conditionne: `${P}/stello_verdict_conditionne.png`,
  defavorable: `${P}/stello_verdict_defavorable.png`,
};

export const ACTIVITE_PICTOS: Record<string, string> = {
  voyage: `${P}/act_voyage.png`,
  commerce: `${P}/act_commerce.png`,
  mariage: `${P}/act_mariage.png`,
  plantation: `${P}/act_plantation.png`,
  construction: `${P}/act_construction.png`,
  demenagement: `${P}/act_demenagement.png`,
  justice: `${P}/act_justice.png`,
  etudes: `${P}/act_etudes.png`,
  sante: `${P}/act_sante.png`,
  spiritualite: `${P}/act_spiritualite.png`,
  negociation: `${P}/act_negociation.png`,
  signature: `${P}/act_signature.png`,
  emploi: `${P}/act_emploi.png`,
  naissance: `${P}/act_naissance.png`,
  cloture: `${P}/act_cloture.png`,
  projet: `${P}/act_projet.png`,
  achat_bien: `${P}/act_achat_bien.png`,
  autre: `${P}/act_autre.png`,
};

export const USAGE_PICTOS = {
  chemin: `${P}/stello_chemin.png`,
  conseil: `${P}/stello_conseil.png`,
  evenement: `${P}/stello_evenement.png`,
  question: `${P}/stello_question.png`,
} as const;

export function lunePictoFor(zone: string): string {
  return MOON_PICTOS[zone] ?? `${P}/decan_epagomene.png`;
}

/* ————— Chemin de vie : les périodes gouvernées par les décans —————
 * Doctrine décanique du Papyrus de Tanis (P. Carlsberg 9, cf. Neugebauer et
 * Parker, Egyptian Astronomical Texts III) : le décan qui règne à la naissance
 * gouverne les douze premières années de vie, puis les décans suivants se
 * relaient de douze années en douze années. */

export const DOCTRINE_PERIODES =
  "Doctrine décanique des périodes de vie (Papyrus de Tanis, P. Carlsberg 9) : le décan qui règne à la naissance gouverne les douze premières années, puis les décans suivants se relaient de douze années en douze années.";

export type PeriodeVie = {
  index: number;
  ageDebut: number;
  ageFin: number;
  decanNo: number;
  decanNom: string;
  entite: string;
  influenceTexte: string;
  /** Ce que la période demande, dit à la personne en français courant. */
  vieTexte: string;
  /** La saison de l'année correspondante, dite simplement. */
  triadePlain: string;
  picto: string;
  triadeNom: string;
  triadeDomaine: string;
  actuelle: boolean;
};

function ageAnnees(dateNaissance: string, dateReference: string): number | null {
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateNaissance);
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateReference);
  if (!n || !r) return null;
  let age = Number(r[1]) - Number(n[1]);
  if (r[2] < n[2] || (r[2] === n[2] && r[3] < n[3])) age -= 1;
  return age >= 0 ? age : null;
}

export function periodesDeVie(
  jourDuCycle: number,
  dateNaissance: string,
  dateReference?: string,
): { age: number | null; periodes: PeriodeVie[]; periodeActuelle: PeriodeVie | null; note: string } {
  const decanNaissance = decanForDay(jourDuCycle);
  const age = ageAnnees(dateNaissance, dateReference ?? dateAujourdhui());
  if (!decanNaissance) {
    return {
      age,
      periodes: [],
      periodeActuelle: null,
      note: "Vous êtes né un jour à part, hors des trente-six temps de l'année : les grandes périodes de douze ans ne s'appliquent pas à votre naissance. Votre chemin se dit surtout par le ciel des jours consultés.",
    };
  }
  const ref = age ?? 0;
  const indexActuel = Math.min(Math.floor(ref / 12), 35);
  const dernier = Math.min(indexActuel + 2, 35);
  const premier = Math.max(0, indexActuel - 2);
  const periodes: PeriodeVie[] = [];
  for (let i = premier; i <= dernier; i += 1) {
    const decanNo = ((decanNaissance.no - 1 + i) % 36) + 1;
    const decan = DECANS[decanNo - 1];
    const triade = triadeForDecan(decanNo);
    periodes.push({
      index: i,
      ageDebut: i * 12,
      ageFin: i * 12 + 11,
      decanNo,
      decanNom: decan.nom,
      entite: decan.entite,
      influenceTexte: decan.influenceTexte,
      vieTexte: decan.vie,
      triadePlain: triade?.plain ?? "",
      picto: decan.picto,
      triadeNom: triade?.nom ?? "",
      triadeDomaine: triade?.domaine ?? "",
      actuelle: i === indexActuel,
    });
  }
  const periodeActuelle = periodes.find((item) => item.actuelle) ?? null;
  return { age, periodes, periodeActuelle, note: "" };
}

export type CheminDeVie = {
  usage: "chemin";
  decan: Decan;
  /** Triade nulle pour une naissance épagomène (hors des 36 décans). */
  triade: Triade | null;
  phase: MoonPhase;
  statut: "faste" | "névralgique" | "funeste";
  dateGregorienne: string;
  jourDuCycle: number;
  moisEgyptien: string;
  decada: string;
  epagomeneNaissance: string | null;
  age: number | null;
  periodes: PeriodeVie[];
  periodeActuelle: PeriodeVie | null;
  periodeNote: string;
  rituel: Rituel;
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/** Premier usage de la Stellométrie : connaître son chemin de vie et tout ce
    qui y est lié — décan de naissance, triade, période de vie actuelle selon
    la doctrine du Papyrus de Tanis, rite de l'entité gardienne. */
export function cheminDeVie(input: {
  birthDate: string;
  celestialEvent?: string;
}): CheminDeVie {
  const astro = computeAstralite(input.birthDate);
  const phase = moonPhase(input.birthDate);
  const decan = decanForDay(astro.jourDuCycle);
  const epagomene = decan ? null : astro.jourEpagomene;

  /* Décan effectif : pour un jour hors des trente-six temps de l'année,
     la naissance reste marquée par ce jour et donne son rite au consultant. */
  const decanEffectif: Decan = decan
    ? decan
    : {
        no: 0,
        nom: astro.jourEpagomene ?? "Jour à part",
        entite: (astro.jourEpagomene?.split("— ")[1] ?? "Nephthys"),
        periode: "Hors des trente-six temps",
        influence: 0,
        influenceTexte: "Jour hors des trente-six temps de l'année, naissance d'une grande figure",
        plain: "Le ciel de votre naissance vous donne une part d'inconnu, d'indépendance et l'accès aux portes rares. Vous êtes né un jour à part, hors des trente-six temps de l'année.",
        vie: "Dans cette période, vivez sur mesure : votre chemin se règle surtout sur le ciel des jours et sur ce que vous engagez.",
        picto: `${P}/decan_epagomene.png`,
      };
  const triade = decan ? triadeForDecan(decan.no) : null;
  const statut = statutDuJour(2 * decanEffectif.influence + phase.IL);
  const rituel = rituelForEntite(decanEffectif.entite) ?? RITUEL_PARTAGE;

  const periodes = periodesDeVie(astro.jourDuCycle, input.birthDate);

  const cielNaissance = [
    decanEffectif.plain,
    triade ? triade.plain : "Votre naissance n'ouvre aucune des douze saisons courantes : elle se dit surtout par ce que vous faites de chaque grande période.",
    statutNaissancePlain(statut),
    momentNaissancePlain(phase.zone),
  ].join(" ");

  const periodeActuelle = periodes.periodeActuelle;
  const cheminParts: string[] = [cielNaissance];
  if (periodeActuelle) {
    cheminParts.push(
      `Aujourd'hui, à ${periodes.age} ans, vous vivez la grande période qui court de vos ${periodeActuelle.ageDebut} à vos ${periodeActuelle.ageFin} ans. ${capPhrase(periodeActuelle.vieTexte)}`,
    );
  } else {
    cheminParts.push(periodes.note);
  }

  const prescriptionParts: string[] = [];
  if (periodeActuelle) {
    /* Le texte de la période se dit au diagnostic : la prescription porte
       seulement la conduite — pas de re-citation (pas de double emploi). */
    prescriptionParts.push(
      `Donnez à cette période de vos ${periodeActuelle.ageDebut} à ${periodeActuelle.ageFin} ans l'ordre et le temps qu'elle demande : engagez vos forces une à une, et consignez chaque étape dans votre journal de vie.`,
    );
  } else {
    prescriptionParts.push(
      "Gardez un registre de vos années : le fil de votre chemin se consigne jour après jour, comme une table que l'on remplit.",
    );
  }
  prescriptionParts.push(voletRituelTexte(rituel));

  /* Conseil propre au client : l'âge du client, le décan qui le garde, la
     période qui court et la transition à préparer si elle est proche. */
  const conseilParts: string[] = [
    periodeActuelle && periodes.age !== null
      ? `À vos ${periodes.age} ans, votre chemin se règle sur ${decanEffectif.nom}, le décan qui vous garde depuis votre naissance, et sur la grande période qui court jusqu'à vos ${periodeActuelle.ageFin} ans.`
      : `Votre chemin se règle sur ${decanEffectif.nom}, le décan qui vous garde depuis votre naissance.`,
  ];
  if (periodeActuelle && periodes.age !== null && periodes.age >= periodeActuelle.ageFin - 1) {
    const suivante = periodes.periodes.find((item) => item.index === periodeActuelle.index + 1);
    if (suivante) {
      conseilParts.push(
        `Votre période actuelle se referme à vos ${periodeActuelle.ageFin} ans ; la suivante, de vos ${suivante.ageDebut} à vos ${suivante.ageFin} ans, s'ouvrira juste après. ${capPhrase(suivante.vieTexte)} Préparez la transition dès maintenant en closant ce qui doit être clos.`,
      );
    }
  }
  conseilParts.push(
    "Consignez chaque étape de cette période dans votre journal de vie : à l'étape suivante, vous relirez ces notes et verrez le fil que votre ciel de naissance a tracé. Cette lecture est un miroir qui éclaire votre chemin : elle ne décide pas à votre place, le choix vous appartient toujours.",
  );

  return {
    usage: "chemin" as const,
    decan: decanEffectif,
    triade,
    phase,
    statut,
    dateGregorienne: astro.dateGregorienne,
    jourDuCycle: astro.jourDuCycle,
    moisEgyptien: astro.moisEgyptien,
    decada: astro.decada,
    epagomeneNaissance: epagomene,
    age: periodes.age,
    periodes: periodes.periodes,
    periodeActuelle,
    periodeNote: periodes.note,
    rituel,
    diagnostic: cheminParts.join(" "),
    prescription: prescriptionParts.join(" "),
    conseil: conseilParts.join(" "),
    source: `${STELLOMETRIE_SOURCE} Périodes de vie : Papyrus de Tanis (P. Carlsberg 9), doctrine des douze ans par décan.`,
  };
}

export function statutNaissancePlain(statut: string): string {
  if (statut === "faste") return "Le jour de votre naissance vous donne de l'aplomb. Vous démarrez ce qui tient debout.";
  if (statut === "funeste") return "Le jour de votre naissance vous donne la force de traverser les épreuves. Vous avez appris à protéger les vôtres.";
  return "Le jour de votre naissance vous donne l'art de la mesure. Vous savez agir au bon moment.";
}

const RITUEL_PARTAGE: Rituel = {
  clef: "Partage",
  titre: "Rite de l'offrande au matin",
  domaine: "offrande générale aux netjerou du jour",
  moment: "au lever du jour, après la toilette",
  offrande: "eau claire, pain, une fleur ouverte",
  encens: "encens doux",
  couleur: "blanc",
  amulette: {
    label: "Amulette ankh (vie)",
    matiere: "or jaune",
    fonction: "porte la vie du jour qui commence",
    picto: `${P}/med_amulette_ankh.png`,
  },
  gestes: "Versez l'eau en filet continu pendant dix respirations. Posez le pain et la fleur sur une natte neuve. Dites la formule une fois, les bras ouverts.",
  incantation: "« Ce que le jour donne, je le reçois ; ce que je donne, qu'il soit reçu. »",
  formule: "« Ce que le jour donne, je le reçois ; ce que je donne, qu'il soit reçu. »",
  source: "Stellométrie, annexe A, ch. 14 — offrande générale des listes de temples.",
  picto: `${P}/decan_epagomene.png`,
};

/* ————— Troisième usage : la consultation sur un événement passé ————— */

export type Deroulement = "bon" | "contrarie" | "mixte" | "inconnu";

export const DEROULEMENTS: { key: Deroulement; label: string }[] = [
  { key: "bon", label: "S'est déroulé comme espéré" },
  { key: "contrarie", label: "S'est déroulé contrarié ou a mal tourné" },
  { key: "mixte", label: "S'est déroulé en partie bien, en partie non" },
  { key: "inconnu", label: "Je préfère une lecture à froid, sans dire le déroulement" },
];

export type EvenementPasse = {
  /** Repères techniques du livre (triplet du ciel, I(j)), à l'usage du praticien. */
  repereTechnique: string;
  usage: "evenement";
  dateEvenement: string;
  dateFin: string;
  activite: { key: string; label: string; picto: string } | null;
  deroulement: Deroulement;
  decanJour: { no: number; nom: string; entite: string; influenceTexte: string; plain: string; picto: string } | null;
  epagomeneJour: string | null;
  triadeJour: { nom: string; domaine: string } | null;
  lune: string;
  lunePicto: string;
  statut: "faste" | "névralgique" | "funeste";
  statutPicto: string;
  affinite: number;
  affinitePhrase: string;
  verdict: "porte" | "contrarie" | "partage";
  verdictLabel: string;
  verdictPicto: string;
  lecture: string;
  diagnostic: string;
  prescription: string;
  conseil: string;
  rituel: Rituel;
  jourRetour: JourConseil | null;
  source: string;
};

/** Consultation divinatoire sur un événement passé : la Stellométrie relit
    le ciel du jour révolu, le confronte au décan de naissance et à la nature
    de l'événement, et dit clairement ce que le ciel portait — puis prescrit
    le rite et, s'il y a lieu, le jour de reprise. */
export function evenementPasse(input: {
  birthDate: string;
  dateEvenement: string;
  dateFin?: string;
  activiteKey?: string;
  deroulement?: Deroulement;
}): EvenementPasse {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)) {
    throw new Error("La date de naissance du client est nécessaire à la lecture.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateEvenement)) {
    throw new Error("Renseignez la date de l'événement passé (jour, mois et année).");
  }
  const aujourdHui = dateAujourdhui();
  if (input.dateEvenement > aujourdHui) {
    throw new Error(
      "L'événement doit être passé : pour une action à venir, choisissez le conseil d'action.",
    );
  }
  const fin = input.dateFin && input.dateFin >= input.dateEvenement && input.dateFin <= aujourdHui
    ? input.dateFin
    : input.dateEvenement;
  const deroulement = input.deroulement ?? "inconnu";

  /* Décan de naissance et triade. */
  const astroNaissance = computeAstralite(input.birthDate);
  const decanNaissance = decanForDay(astroNaissance.jourDuCycle);
  const triadeNaissance = decanNaissance ? triadeForDecan(decanNaissance.no) : null;
  const kNaissance = triadeNaissance?.k ?? null;

  const activite = input.activiteKey
    ? ACTIVITES.find((item) => item.key === input.activiteKey) ?? null
    : null;

  /* Le ciel des jours révolus. */
  const jours = plageJours(input.dateEvenement, fin).map((jour) =>
    evalueJourCore(
      jour,
      kNaissance,
      "l'événement en question",
      activite?.triadesFavorables ?? [],
      activite?.triadesEnTension ?? [],
    ),
  );
  if (!jours.length) {
    throw new Error("La date de l'événement n'est pas valide.");
  }
  const moyenne = jours.reduce((somme, item) => somme + item.score, 0) / jours.length;
  const jourRef = jours.reduce((acc, item) => (item.score > acc.score ? item : acc), jours[0]);
  const jourInfo = jourRef.jour;

  const verdict: EvenementPasse["verdict"] =
    moyenne >= 1.5 ? "porte" : moyenne <= -1.5 ? "contrarie" : "partage";
  const verdictLabel =
    verdict === "porte"
      ? "Le ciel portait l'événement"
      : verdict === "contrarie"
        ? "Le ciel s'opposait à l'événement"
        : "Le ciel restait partagé sur l'événement";

  const phase = moonPhase(jourInfo.dateIso);
  const decanJour = jourInfo.decanNo ? DECANS[jourInfo.decanNo - 1] : null;
  const triadeJour = decanJour ? triadeForDecan(decanJour.no) : null;
  const affinite = kNaissance && triadeJour ? affiniteTriades(kNaissance, triadeJour.k) : 0;
  const affinitePhrase =
    affinite === 2
      ? "Ce jour-là était le même temps de l'année que votre naissance."
      : affinite === 1
        ? "Ce jour-là était un temps voisin du vôtre, dans la continuité de votre chemin."
        : affinite === -2
          ? "Ce jour-là était le temps opposé à votre naissance : les choses y pesaient double."
          : "Ce jour-là était un temps neutre pour votre naissance.";

  const plageDite =
    input.dateEvenement === fin
      ? `Ce jour-là, le ${formatDateLong(jourInfo.dateIso)},`
      : `Sur la période du ${formatDateLong(input.dateEvenement)} au ${formatDateLong(fin)},`;
  const statutPasse =
    jourInfo.statut === "faste"
      ? "le ciel portait un jour porteur, bon pour commencer et pour agir"
      : jourInfo.statut === "funeste"
        ? "le ciel portait un jour pesant, où il valait mieux attendre, observer et se protéger"
        : "le ciel portait un jour partagé, où l'on avançait avec prudence et mesure";
  const activitePasse = activite
    ? triadeJour && activite.triadesFavorables.includes(triadeJour.k)
      ? `Ce jour-là servait votre activité, ${activite.label.toLowerCase()}.`
      : triadeJour && activite.triadesEnTension.includes(triadeJour.k)
        ? `Ce jour-là allait contre votre activité, ${activite.label.toLowerCase()}.`
        : `Ce jour-là ne se prononçait ni pour ni contre votre activité, ${activite.label.toLowerCase()}.`
    : "";
  const lecture = [
    plageDite,
    `${statutPasse}.`,
    affinitePhrase,
    activitePasse,
  ]
    .filter(Boolean)
    .join(" ");

  /* Ce que le ciel expliquait, selon ce que la personne a dit de l'événement. */
  const explicationParts: string[] = [];
  if (deroulement === "inconnu") {
    explicationParts.push(
      verdict === "porte"
        ? "D'après le ciel du jour, l'événement portait des fruits : ce qui y fut engagé partait avec le ciel pour lui."
        : verdict === "contrarie"
          ? "D'après le ciel du jour, l'événement pesait : ce qui y fut engagé partait contre le ciel, et il faut s'attendre à ce qu'il ait coûté plus qu'il ne rapporte."
          : "D'après le ciel du jour, l'événement était partagé : une partie de ce qui y fut engagé tient, l'autre partie demande à être refaite ou abandonnée.",
    );
  } else if (deroulement === "bon" && verdict === "porte") {
    explicationParts.push(
      "L'événement s'est déroulé comme espéré, et le ciel en porte témoignage : le jour vous servait. Ce fil est bon à tenir : consolidez ce qui a été pris ce jour-là.",
    );
  } else if (deroulement === "bon" && verdict === "contrarie") {
    explicationParts.push(
      "L'événement a tenu malgré un ciel opposé : ce qui a été arraché à un jour pesant doit être consolidé. Réitérez l'acte au premier jour porteur pour le fixer, sinon il ne durera pas.",
    );
  } else if (deroulement === "bon" && verdict === "partage") {
    explicationParts.push(
      "L'événement s'est bien déroulé sous un ciel partagé : le réussi vient de vous, l'inachevé vient du jour. Terminez ce qui reste ouvert dans un jour clair.",
    );
  } else if (deroulement === "contrarie" && verdict === "contrarie") {
    explicationParts.push(
      "Ce qui s'est contrarié n'était pas votre faute : le ciel du jour ne portait pas l'événement, et ce qui est commencé dans un jour funeste coûte deux fois plus d'effort. La lecture délivre : ne portez plus la charge du jour, portez seulement la leçon.",
    );
  } else if (deroulement === "contrarie" && verdict === "porte") {
    explicationParts.push(
      "Le jour vous portait, et pourtant l'événement s'est contrarié : la difficulté vient alors de la terre, non du ciel. Elle vient des actes, des mots ou des personnes, et non du moment. Examinez les actes eux-mêmes avant de refaire.",
    );
  } else if (deroulement === "contrarie" && verdict === "partage") {
    explicationParts.push(
      "Sous un ciel partagé, la partie contrariée de l'événement trouvait sa source dans le jour : refaites ce qui a échoué dans un jour clair, la partie réussie tenait déjà.",
    );
  } else if (deroulement === "mixte" && verdict === "partage") {
    explicationParts.push(
      "Le ciel partageait, et l'événement l'a rendu tel : ce qui a réussi portait le jour, ce qui a échoué portait la charge du jour. Séparez les deux comptes dans votre journal.",
    );
  } else if (deroulement === "mixte" && verdict === "porte") {
    explicationParts.push(
      "Le jour portait, et l'essentiel a suivi : la partie contrariée vient d'un détail d'exécution, non du moment. Corrigez le détail et reprenez sans changer de jour.",
    );
  } else {
    explicationParts.push(
      "Le ciel pesait ce jour-là et l'événement l'a rendu : séparez ce qui tenait de ce qui pesait, et reprenez ce qui compte dans un jour clair.",
    );
  }

  /* Prescription : rite de l'entité gardienne du jour + jour de reprise. */
  const rituel = rituelForEntite(jourInfo.entite) ?? RITUEL_PARTAGE;
  const prescriptionParts: string[] = [];
  if (deroulement === "contrarie" || deroulement === "mixte") {
    prescriptionParts.push(
      "Prescription de délivrance : écrivez ce que l'événement a laissé de lourd, une ligne suffit, puis consignez ce que le jour explique. La charge du jour n'est pas la vôtre à porter.",
    );
  } else {
    prescriptionParts.push(
      "Prescription de consolidation : écrivez dans votre journal ce que le jour a porté, et remerciez en une offrande simple.",
    );
  }
  prescriptionParts.push(voletRituelTexte(rituel));
  let jourRetour: JourConseil | null = null;
  if ((deroulement === "contrarie" || deroulement === "mixte") && activite) {
    const reprise = premierJourPorteurPour(aujourdHui, kNaissance, activite.triadesFavorables, activite.triadesEnTension);
    if (reprise) {
      jourRetour = reprise.jour;
      prescriptionParts.push(
        reprise.score >= 3
          ? `Pour reprendre cette affaire, agissez le ${formatDateLong(reprise.jour.dateIso)}. ${reprise.jour.note}`
          : `Si vous devez reprendre cette affaire malgré tout, le ${formatDateLong(reprise.jour.dateIso)} est le jour le moins défavorable des prochains. ${reprise.jour.note}`,
      );
    }
  }

  return {
    usage: "evenement" as const,
    dateEvenement: input.dateEvenement,
    dateFin: fin,
    activite: activite ? { key: activite.key, label: activite.label, picto: ACTIVITE_PICTOS[activite.key] ?? "" } : null,
    deroulement,
    decanJour: decanJour
      ? {
          no: decanJour.no,
          nom: decanJour.nom,
          entite: decanJour.entite,
          influenceTexte: decanJour.influenceTexte,
          plain: decanJour.plain,
          picto: decanJour.picto,
        }
      : null,
    epagomeneJour: decanJour ? null : jourInfo.decanNom,
    triadeJour: triadeJour ? { nom: triadeJour.nom, domaine: triadeJour.domaine } : null,
    lune: jourInfo.lune,
    lunePicto: lunePictoFor(phase.zone),
    statut: jourInfo.statut,
    statutPicto: JOUR_PICTOS[jourInfo.statut] ?? "",
    affinite,
    affinitePhrase,
    verdict,
    verdictLabel,
    verdictPicto: verdict === "porte" ? `${P}/stello_verdict_favorable.png` : verdict === "contrarie" ? `${P}/stello_verdict_defavorable.png` : `${P}/stello_verdict_conditionne.png`,
    lecture,
    diagnostic: [
      activite
        ? `Vous interrogez un événement révolu : votre activité, ${activite.label.toLowerCase()}, du ${formatDateLong(input.dateEvenement)}${fin !== input.dateEvenement ? ` au ${formatDateLong(fin)}` : ""}.`
        : `Vous interrogez un événement révolu, celui du ${formatDateLong(input.dateEvenement)}${fin !== input.dateEvenement ? ` au ${formatDateLong(fin)}` : ""}.`,
      lecture,
      explicationParts.join(" "),
    ].join(" "),
    prescription: prescriptionParts.join(" "),
    rituel,
    jourRetour,
    /* Conseil propre au client : l'événement daté, ce que le ciel en disait,
       le jour de reprise quand il y en a un — pas de maxime identique pour tous. */
    conseil: [
      `Ce que le ciel disait de ${activite ? `votre activité, ${activite.label.toLowerCase()},` : "cet événement"} du ${formatDateLong(input.dateEvenement)} est désormais une leçon à garder${verdict === "contrarie" ? " : ce jour-là n'était pas le bon, ni pour l'affaire ni pour vous" : verdict === "porte" ? " : ce jour portait, retenez-le pour vos prochaines dates" : ""}.`,
      jourRetour
        ? `Si l'affaire doit reprendre, le ${formatDateLong(jourRetour.dateIso)} est le jour où le ciel la servira de nouveau.`
        : "",
      "Consignez l'événement dans votre journal de vie avec sa date et ce que le ciel disait : ce carnet devient votre calendrier des jours, et chaque nouveau jour se juge plus juste. Le moment a ses pouvoirs, l'acte a les siens : l'un ne remplace pas l'autre.",
    ]
      .filter(Boolean)
      .join(" "),
    repereTechnique: `Jour de l'événement — ${repereJour(jourInfo)}${jourRetour ? ` Jour de reprise — ${repereJour(jourRetour)}` : ""}`,
    source: `${STELLOMETRIE_SOURCE} Lecture des jours révolus : calendrier des jours néfastes (P. Caire 86637) et Hérodote, Euterpe II.82.`,
  };
}

function premierJourPorteurPour(
  apres: string,
  kNaissance: number | null,
  triadesFavorables: number[],
  triadesEnTension: number[],
): { jour: JourConseil; score: number } | null {
  const start = Date.parse(`${apres}T00:00:00Z`) + 86400000;
  let fallback: { jour: JourConseil; score: number } | null = null;
  for (let i = 0; i < 150; i += 1) {
    const iso = new Date(start + i * 86400000).toISOString().slice(0, 10);
    const evaluation = evalueJourCore(iso, kNaissance, "votre affaire", triadesFavorables, triadesEnTension);
    if (evaluation.score >= 3) return evaluation;
    if (!fallback || evaluation.score > fallback.score) fallback = evaluation;
  }
  return fallback;
}

/* ————— Quatrième usage : la consultation divinatoire générale ————— */

export type QuestionDivinatoire = {
  /** Repères techniques du livre (triplet du ciel, I(j)), à l'usage du praticien. */
  repereTechnique: string;
  usage: "question";
  theme: { key: string; label: string; picto: string };
  question: string;
  dateConsultation: string;
  decanNaissance: { no: number; nom: string; entite: string; influenceTexte: string; plain: string; picto: string } | null;
  epagomeneNaissance: string | null;
  triadeNaissance: { nom: string; domaine: string } | null;
  decanJour: { no: number; nom: string; entite: string; influenceTexte: string; plain: string; picto: string } | null;
  epagomeneJour: string | null;
  triadeJour: { nom: string; domaine: string } | null;
  lune: string;
  lunePicto: string;
  statut: "faste" | "névralgique" | "funeste";
  statutPicto: string;
  affinite: number;
  affinitePhrase: string;
  verdict: "favorable" | "conditionne" | "defavorable";
  verdictLabel: string;
  verdictPicto: string;
  reponse: string;
  diagnostic: string;
  prescription: string;
  conseil: string;
  rituel: Rituel;
  jourRetour: JourConseil | null;
  source: string;
};

/** Consultation divinatoire générale : toute question peut être portée à la
    Stellométrie. Le ciel du jour de la consultation, confronté au décan de
    naissance et à la nature de la question, donne une réponse claire et une
    prescription rituelle. */
export function questionDivinatoire(input: {
  birthDate: string;
  themeKey: string;
  question?: string;
  dateConsultation?: string;
}): QuestionDivinatoire {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)) {
    throw new Error("La date de naissance du client est nécessaire à la lecture.");
  }
  const dateConsultation = input.dateConsultation && /^\d{4}-\d{2}-\d{2}$/.test(input.dateConsultation)
    ? input.dateConsultation
    : dateAujourdhui();
  const domaine = domaineForQuestion(input.themeKey);
  const question = (input.question ?? "").trim();

  const astroNaissance = computeAstralite(input.birthDate);
  const decanNaissance = decanForDay(astroNaissance.jourDuCycle);
  const triadeNaissance = decanNaissance ? triadeForDecan(decanNaissance.no) : null;
  const kNaissance = triadeNaissance?.k ?? null;

  const evaluation = evalueJourCore(
    dateConsultation,
    kNaissance,
    "votre demande",
    domaine.triadesFavorables,
    domaine.triadesEnTension,
  );
  const jourInfo = evaluation.jour;
  const phase = moonPhase(dateConsultation);
  const decanJour = jourInfo.decanNo ? DECANS[jourInfo.decanNo - 1] : null;
  const triadeJour = decanJour ? triadeForDecan(decanJour.no) : null;
  const affinite = kNaissance && triadeJour ? affiniteTriades(kNaissance, triadeJour.k) : 0;
  const affinitePhrase =
    affinite === 2
      ? "Le jour de la consultation est le même temps de l'année que votre naissance."
      : affinite === 1
        ? "Le jour de la consultation est un temps voisin du vôtre, dans la continuité de votre chemin."
        : affinite === -2
          ? "Le jour de la consultation est le temps opposé à votre naissance : les choses y pèsent double."
          : "Le jour de la consultation est un temps neutre pour votre naissance.";

  const score = evaluation.score;
  const verdict: QuestionDivinatoire["verdict"] = score >= 3 ? "favorable" : score >= 0 ? "conditionne" : "defavorable";
  const verdictLabel =
    verdict === "favorable" ? "Favorable" : verdict === "conditionne" ? "Favorable sous conditions" : "Défavorable";

  const reponse =
    verdict === "favorable"
      ? domaine.reponseFavorable
      : verdict === "defavorable"
        ? domaine.reponseDefavorable
        : `Le ciel reste partagé sur votre demande : avancez pas à pas, faites l'acte simple et réversible, sans rien conclure d'irréversible aujourd'hui. ${domaine.note}`;

  const rituel = rituelForEntite(jourInfo.entite) ?? RITUEL_PARTAGE;
  const prescriptionParts: string[] = [];
  prescriptionParts.push(
    verdict === "favorable"
      ? `La réponse est oui : engagez votre demande ce jour même, et suivez la consigne du domaine. ${domaine.note}`
      : verdict === "defavorable"
        ? `La réponse est non pour aujourd'hui : ne concluez rien de définitif ce jour-là, gardez la demande en préparation et revenez au jour indiqué ci-dessous. ${domaine.note}`
        : `La réponse est oui, avec retenue : avancez d'un pas simple et réversible, et gardez l'acte définitif pour un jour plus clair. ${domaine.note}`,
  );
  prescriptionParts.push(voletRituelTexte(rituel));
  let jourRetour: JourConseil | null = null;
  if (verdict !== "favorable") {
    const retour = premierJourPorteurPour(dateConsultation, kNaissance, domaine.triadesFavorables, domaine.triadesEnTension);
    if (retour) {
      jourRetour = retour.jour;
      prescriptionParts.push(
        retour.score >= 3
          ? `Revenez porter votre demande le ${formatDateLong(retour.jour.dateIso)}. ${retour.jour.note}`
          : `Si vous ne pouvez pas attendre au-delà, le ${formatDateLong(retour.jour.dateIso)} est le jour le moins défavorable des prochains. ${retour.jour.note}`,
      );
    }
  }

  const diagnosticParts: string[] = [];
  if (decanNaissance && triadeNaissance) {
    diagnosticParts.push(
      `${decanNaissance.plain} ${triadeNaissance.plain}`,
    );
  } else {
    diagnosticParts.push(
      "Vous êtes né un jour à part, hors des trente-six temps de l'année : la réponse se règle surtout sur le ciel du jour et la nature de la question.",
    );
  }
  if (domaine.key === "autre") {
    diagnosticParts.push(
      question
        ? `Vous portez la question suivante : ${citationQuestion(question)}`
        : "Vous portez une question générale, qui ne relève d'aucun domaine particulier.",
    );
  } else {
    diagnosticParts.push(
      `Votre question porte sur le domaine suivant : ${domaine.label.toLowerCase()}.${question ? ` Vous l'avez formulée ainsi : ${citationQuestion(question)}` : ""}`,
    );
  }
  diagnosticParts.push(
    `Aujourd'hui, ${formatDateLong(dateConsultation)}, c'est ${statutPhrasePlain(jourInfo.statut)}. ${affinitePhrase}`,
  );
  /* Le verdict se lit dans son bloc dédié et dans la réponse de la
     prescription : le diagnostic ne le répète pas (pas de double emploi). */

  return {
    usage: "question" as const,
    theme: { key: domaine.key, label: domaine.label, picto: domaine.picto },
    question,
    dateConsultation,
    decanNaissance: decanNaissance
      ? {
          no: decanNaissance.no,
          nom: decanNaissance.nom,
          entite: decanNaissance.entite,
          influenceTexte: decanNaissance.influenceTexte,
          plain: decanNaissance.plain,
          picto: decanNaissance.picto,
        }
      : null,
    epagomeneNaissance: decanNaissance ? null : astroNaissance.jourEpagomene,
    triadeNaissance: triadeNaissance ? { nom: triadeNaissance.nom, domaine: triadeNaissance.domaine } : null,
    decanJour: decanJour
      ? {
          no: decanJour.no,
          nom: decanJour.nom,
          entite: decanJour.entite,
          influenceTexte: decanJour.influenceTexte,
          plain: decanJour.plain,
          picto: decanJour.picto,
        }
      : null,
    epagomeneJour: decanJour ? null : jourInfo.decanNom,
    triadeJour: triadeJour ? { nom: triadeJour.nom, domaine: triadeJour.domaine } : null,
    lune: jourInfo.lune,
    lunePicto: lunePictoFor(phase.zone),
    statut: jourInfo.statut,
    statutPicto: JOUR_PICTOS[jourInfo.statut] ?? "",
    affinite,
    affinitePhrase,
    verdict,
    verdictLabel,
    verdictPicto: VERDICT_PICTOS[verdict],
    reponse,
    diagnostic: diagnosticParts.join(" "),
    prescription: prescriptionParts.join(" "),
    /* Conseil propre au client : le thème et la question portés, la réponse
       du ciel, le jour de retour quand il y en a un — jamais une maxime
       identique pour tous. */
    conseil: [
      `${domaine.key === "autre" ? `Votre demande est une question générale${question ? ` : ${citationQuestion(question)}` : "."}` : `Votre demande porte sur le domaine suivant : ${domaine.label.toLowerCase()}.${question ? ` Vous l'avez formulée ainsi : ${citationQuestion(question)}` : ""}`} Le ciel y répond ${verdict === "favorable" ? "par un accord clair" : verdict === "defavorable" ? "par un refus pour aujourd'hui, jamais définitif" : "par un oui prudent"}.`,
      jourRetour
        ? `Reposez la question telle quelle le ${formatDateLong(jourRetour.dateIso)} : quand le ciel dit non, ce n'est jamais définitif. Le jour porteur arrive, et la demande se repose sans se forcer.`
        : "Quand le ciel dit non, ce n'est jamais définitif : le jour porteur arrive, et la demande se repose telle quelle, sans se forcer.",
      "Notez la question avec la date et la réponse du ciel : c'est ainsi que votre journal apprend à lire le ciel pour vous. Le choix final vous appartient toujours.",
    ].join(" "),
    rituel,
    jourRetour,
    repereTechnique: `Jour de la consultation — ${repereJour(jourInfo)}${jourRetour ? ` Jour de retour — ${repereJour(jourRetour)}` : ""}`,
    source: `${STELLOMETRIE_SOURCE} Consultation générale réglée sur les domaines consignés de l'oracle et sur le calendrier des jours (P. Caire 86637).`,
  };
}
