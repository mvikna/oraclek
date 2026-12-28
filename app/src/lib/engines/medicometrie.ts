/* Médicométrie — la médecine par les oracles (Prof. Achiepo Yapó,
 * Médicométrie, Maison de Vie IKNA, 2026). Le module applique la démarche du
 * Papyrus Edwin Smith : ME-1 examen (sekhed met) adapté à chaque cas, ME-2
 * verdict lu dans la table des cas (aucune invention, aucun choix de type),
 * ME-4 formulaire thérapeutique et ME-5 posologie, le volet rituel du
 * chapitre 25 (purification, incantation, offrande, amulette) accompagnant
 * toujours le remède. Médecine holistique : le diagnostic ne se devine pas,
 * il se lit ; le traitement agit sur les quatre composantes à la fois.
 */

const P = "/img/pictos";

import { capPhrase } from "./stellometrie-rituels";
import {
  pharmacopeeCiblee,
  PHARMACOPEE_SOURCE,
  type PhPlante,
} from "./medicometrie-pharmacopee";

export type MedVerdict = {
  key: "A1" | "A2" | "A3";
  label: string;
  formule: string;
  seuil: string;
  conduite: string;
  picto: string;
};

export const MED_VERDICTS: MedVerdict[] = [
  {
    key: "A1",
    label: "Ahâ em kherou, favorable",
    formule: "« C'est une maladie que je traiterai. »",
    seuil: "G < 0,3",
    conduite: "traitement curatif possible",
    picto: `${P}/med_verdict_favorable.png`,
  },
  {
    key: "A2",
    label: "Ahâ em âha, incertain",
    formule: "« C'est une maladie que je combattrai. »",
    seuil: "0,3 ≤ G < 0,6",
    conduite: "traitement avec réserve, surveillance rapprochée",
    picto: `${P}/med_verdict_incertain.png`,
  },
  {
    key: "A3",
    label: "Ahâ em djered, défavorable",
    formule: "« C'est une maladie que je ne traiterai pas. »",
    seuil: "G ≥ 0,6",
    conduite: "abstention thérapeutique, renvoi au praticien responsable",
    picto: `${P}/med_verdict_defavorable.png`,
  },
];

export type MedDomain = {
  key: string;
  label: string;
  note: string;
  picto: string;
};

/* Les spécialités du manuel (chapitres 4 à 21). */
export const MED_DOMAINS: MedDomain[] = [
  { key: "traumatologie", label: "Traumatologie, plaies et brûlures", note: "chapitre 4 (Papyrus Edwin Smith, cas 1 à 48)", picto: `${P}/med_plaie.png` },
  { key: "fractures", label: "Chirurgie osseuse, fractures et luxations", note: "chapitre 5 (réduction, attelle sekhem, bandage teb)", picto: `${P}/med_osteo.png` },
  { key: "neurologie", label: "Neurologie et neurochirurgie", note: "chapitre 10 (céphalées, convulsions, paralysies)", picto: `${P}/med_cephalee.png` },
  { key: "digestif", label: "Maladies digestives", note: "chapitre 7 (Ebers 1 à 130 : estomac, ventre, vers)", picto: `${P}/med_digestif.png` },
  { key: "cardiorespiratoire", label: "Maladies cardiorespiratoires", note: "chapitre 8 (seret, shewet nedjem, sekhen)", picto: `${P}/med_toux.png` },
  { key: "parasitaires", label: "Maladies parasitaires et infectieuses", note: "chapitre 9 (paludisme, bilharziose, fièvres)", picto: `${P}/med_parasites.png` },
  { key: "gynecologie", label: "Gynécologie et obstétrique", note: "chapitre 11 (Papyrus Kahun : tests, pessaires)", picto: `${P}/med_contraception.png` },
  { key: "ophtalmologie", label: "Ophtalmologie", note: "chapitre 12 (Ebers 405 à 430, collyres hesmen)", picto: `${P}/med_conjonctivite.png` },
  { key: "dermatologie", label: "Dermatologie", note: "chapitre 13 (dermatoses, gale, ulcères)", picto: `${P}/med_plaie_infectee.png` },
  { key: "urinaire", label: "Urologie et néphrologie", note: "chapitre 14 (Ebers 247 à 275 : vessie, reins, calculs)", picto: `${P}/med_urinaire.png` },
  { key: "orl", label: "Oto-rhino-laryngologie", note: "chapitre 15 (oreille, nez, gorge, larynx)", picto: `${P}/med_otite.png` },
  { key: "stomatologie", label: "Stomatologie et dentisterie", note: "chapitre 16 (Ebers 345 à 370 : dents, gencives)", picto: `${P}/med_carie.png` },
  { key: "rhumatologie", label: "Rhumatologie", note: "chapitre 17 (arthrose, lombalgies, polyarthrite)", picto: `${P}/med_osteo.png` },
  { key: "psychiatrie", label: "Psychiatrie et santé mentale", note: "chapitre 18 (kherou-ib, anxiété, humeur)", picto: `${P}/med_tristesse.png` },
  { key: "pediatrie", label: "Pédiatrie et médecine infantile", note: "chapitre 19 (nourrisson, convulsions fébriles, éruptives)", picto: `${P}/med_lactation.png` },
  { key: "proctologie", label: "Proctologie", note: "chapitre 20 (Ebers 450 à 465 : hémorroïdes, fistule)", picto: `${P}/med_constipation.png` },
  { key: "toxicologie", label: "Serpentologie et toxicologie", note: "chapitre 21 (Papyrus Brooklyn : serpents, scorpions, plantes)", picto: `${P}/med_morsure.png` },
  { key: "neurochirurgie", label: "Chirurgie crânienne et urgences vitales", note: "chapitre 18 (Papyrus Edwin Smith, cas 1 à 10 ; règle ABC)", picto: `${P}/med_nerf.png` },
  { key: "veterinaire", label: "Médecine vétérinaire et Héka", note: "chapitre 27 (Papyrus Kahun : traités vétérinaires)", picto: `${P}/reve_betail.png` },
];

/* Amulettes thérapeutiques (chapitre 25, table documentée). */
export type MedAmulette = { key: string; label: string; matiere: string; fonction: string; picto: string };

export const MED_AMULETTES: Record<string, MedAmulette> = {
  oudjat: { key: "oudjat", label: "Œil d'Horus (oudjat)", matiere: "lapis-lazuli, faïence", fonction: "protection, guérison", picto: `${P}/med_amulette_oudjat.png` },
  djed: { key: "djed", label: "Pilier Djed (djed)", matiere: "or, bois", fonction: "stabilité, santé", picto: `${P}/med_amulette_djed.png` },
  tjet: { key: "tjet", label: "Nœud d'Isis (tjet)", matiere: "cornaline, jaspe", fonction: "protection féminine", picto: `${P}/med_amulette_tjet.png` },
  kheper: { key: "kheper", label: "Scarabée (kheper)", matiere: "pierre, faïence", fonction: "renaissance, guérison", picto: `${P}/med_amulette_kheper.png` },
  ankh: { key: "ankh", label: "Ankh (ânkh)", matiere: "faïence, or", fonction: "vie, santé", picto: `${P}/med_amulette_ankh.png` },
  ouas: { key: "ouas", label: "Bâton (ouas)", matiere: "faïence", fonction: "protection, pouvoir", picto: `${P}/med_amulette_ouas.png` },
};

/* Incantations (hekau) documentées du Papyrus Ebers (chapitre 25). */
export const MED_INCANTATION_REMEDE =
  "« Ce remède est efficace. Il a été préparé par Isis elle-même. Il a été validé par Thot, le seigneur des paroles divines. Qu'il guérisse le malade comme Horus a été guéri. »";
export const MED_INCANTATION_BRULURE =
  "« Ô brûlure, fille du feu, sœur de la flamme, je te conjure par Rê qui te consume, par Isis qui te guérit, par Horus qui te terrasse. Sors de cette chair, retourne au néant ! »";

/* Examen général (sekhed met, chapitre 3) : inspection, palpation, pouls,
 * sécrétions et peau — l'armature commune à tout examen, avec les termes
 * de la sémiologie du manuel. */
export type MedExamItem = {
  key: string;
  label: string;
  kemit?: string;
  dweight?: number;
  traitement?: string;
};

export type MedGravityItem = { key: string; label: string; kemit?: string; weight: number };

export const MED_GENERAL_EXAM: MedExamItem[] = [
  { key: "pouls_normal", label: "Pouls régulier, perçu aux vaisseaux", kemit: "sekhen" },
  { key: "pouls_rapide", label: "Pouls rapide, plus de 100 battements", kemit: "sekhen âa" },
  { key: "pouls_faible", label: "Pouls faible, amplitude diminuée", kemit: "sekhen ouâh" },
  { key: "peau_chaude", label: "Peau chaude, fièvre locale ou générale", kemit: "sekhet" },
  { key: "peau_pale", label: "Peau pâle ou jaunâtre", kemit: "kenem" },
  { key: "secretion_anormale", label: "Sécrétion pathologique : pus verdâtre, urine trouble, selles noires" },
];

/* Le contexte saisonnier du Papyrus Ebers (chapitre 9.4). */
export type MedSaison = { key: string; label: string; note: string; picto: string };

export const MED_SAISONS: MedSaison[] = [
  { key: "akhet", label: "Akhet — l'inondation", note: "maladies intestinales (eau contaminée), fièvres, parasitoses, paludisme" , picto: `${P}/med_saison_akhet.png` },
  { key: "peret", label: "Peret — la germination", note: "maladies oculaires (trachome), infections respiratoires, rhumatismes" , picto: `${P}/med_saison_peret.png` },
  { key: "shemou", label: "Shemou — la récolte", note: "maladies de la peau, déshydratation, coups de chaleur" , picto: `${P}/med_saison_shemou.png` },
];

/* Posologies (chapitre 26.6) : moitié de dose pour l'enfant, quart pour le
 * nourrisson — règle systématique du formulaire. */
export type MedPosologie = { key: string; label: string; note: string };

export const MED_POSOLOGIES: MedPosologie[] = [
  { key: "adulte", label: "Adulte — dose pleine", note: "posologie du formulaire" },
  { key: "enfant", label: "Enfant — moitié de la dose adulte", note: "posologie pédiatrique systématique" },
  { key: "nourrisson", label: "Nourrisson — quart de la dose adulte", note: "posologie pédiatrique systématique" },
  { key: "grossesse", label: "Femme enceinte — éléments à risque signalés", note: "les éléments du remède déconseillés pendant la grossesse sont nommés dans la prescription" },
  { key: "allaitement", label: "Femme qui allaite — éléments à risque signalés", note: "les éléments du remède déconseillés pendant l'allaitement sont nommés dans la prescription" },
];

/* Éléments du formulaire déconseillés pendant la grossesse ou l'allaitement :
 * la prescription les nomme sans les retirer — la décision reste au praticien
 * responsable. Les mentions s'appuient sur les précautions des monographies. */
export const MED_CONTRE_INDICATIONS: Record<string, { grossesse?: string; allaitement?: string }> = {
  myrrhe: { grossesse: "stimulant utérin, à éviter" },
  absinthe: { grossesse: "neurotoxique (thuyone), proscrite", allaitement: "passe dans le lait, proscrite" },
  ricin: { grossesse: "purgatif, contre-indiqué", allaitement: "effet laxatif transmissible, à éviter" },
  pavot: { grossesse: "alcaloïdes opiacés, proscrit", allaitement: "passe dans le lait, proscrit" },
  grenade: { grossesse: "écorce de racine proscrite (alcaloïdes) ; jus et écorce du fruit sans objection" },
  reglisse: { grossesse: "hypertension et œdèmes possibles, à éviter" },
  lotus: { grossesse: "données insuffisantes, à éviter par prudence" },
  menthe: { allaitement: "peut diminuer la sécrétion lactée, à éviter en cure" },
};

/** Contre-indications d'une posologie (grossesse, allaitement) parmi les
 * éléments des fiches prescrites — « Miel — … », sans doublon. */
export function alertesPosologie(posologieKey: string, fiches: MedFiche[]): string[] {
  const cle = posologieKey === "grossesse" || posologieKey === "allaitement" ? posologieKey : null;
  if (!cle) return [];
  const alertes: string[] = [];
  const vues = new Set<string>();
  for (const fiche of fiches) {
    for (const element of fiche.elements) {
      const risque = MED_CONTRE_INDICATIONS[element.key]?.[cle];
      if (risque && !vues.has(element.key)) {
        vues.add(element.key);
        alertes.push(`${element.nom} : ${risque}`);
      }
    }
  }
  return alertes;
}

/* Formulaire thérapeutique : fiches structurées (éléments retenus, mode de
 * composition pas à pas, mode de prise explicite) définies dans
 * medicometrie-fiches.ts — les textes du scribe s'y dérivent des éléments. */
import {
  MED_FICHES,
  MED_FICHE_INGREDIENTS,
  type MedFiche,
  type MedFicheElement,
  type MedPrise,
} from "./medicometrie-fiches";
export { MED_FICHES, MED_FICHE_INGREDIENTS };
export type { MedFiche, MedFicheElement, MedPrise };

export type MedCase = {
  key: string;
  label: string;
  kemit: string;
  domain: string;
  picto: string;
  source: string;
  description: string;
  exam: MedExamItem[];
  gravity: MedGravityItem[];
  baseline: "A1" | "A2" | "A3";
  fiche: string;
  switch?: Record<string, string>;
  geste?: string;
  amulette: string;
  incantation?: string;
  abstention?: string;
};

/* Table des cas — le répertoire pré-calculé du diagnostic (chapitre 27.2).
 * Chaque cas porte son protocole d'examen propre (ME-1), ses signes de
 * gravité avec leurs poids (modèle du chapitre 4 : G = Σ w·σ, verdict
 * favorable si G < 0,3, incertain si 0,3 ≤ G < 0,6, défavorable si G ≥ 0,6),
 * et son verdict de base tel que la table le consigne. */
export const MED_CASES: MedCase[] = [
  {
    key: "plaie",
    label: "Plaie, blessure ouverte",
    kemit: "ouâh en her",
    domain: "traumatologie",
    picto: `${P}/med_plaie.png`,
    source: "Smith 1–10 ; cas 1",
    description: "« Si tu examines un homme qui a une plaie ouverte à la tête, pénétrant jusqu'à l'os : palper la plaie, constater ses bords, sonder la profondeur jusqu'à l'os, vérifier la fracture. »",
    exam: [
      { key: "superficielle", label: "Plaie superficielle, la peau seulement", kemit: "ouâh en her" },
      { key: "penetrante", label: "Plaie pénétrante, les tissus sous-cutanés atteints", kemit: "ouâh âa", traitement: "Fermeture par suture (sekhet) : fil de lin passé à l'aiguille, points séparés, puis pansement." },
      { key: "profonde", label: "Plaie profonde, muscles, tendons ou os", kemit: "ouâh âa em âa" },
      { key: "perforante", label: "Plaie perforante, traversée complète d'un membre ou d'une paroi", kemit: "ouâh sekhet" },
      { key: "lineaire", label: "Bords nets, plaie en ligne", kemit: "ouâh setchet" },
      { key: "dechiquetee", label: "Bords irréguliers, déchirure", kemit: "ouâh shes" },
      { key: "corps_etranger", label: "Corps étranger dans la plaie (éclat, pointe de flèche)", traitement: "Extraction en cinq temps : sondage pour localiser, retrait à la pince (maâa), lavage abondant, pansement imprégné d'huile et de miel, surveillance quotidienne." },
      { key: "air_sortant", label: "Air qui sort de la plaie avec un bruit, poitrine (cas 39)", kemit: "shewet", traitement: "Fermer la plaie par suture immédiate et pansement de linge frais (plaie thoracique soufflante)." },
      { key: "sondage_os", label: "Sondage jusqu'à l'os, os intact", kemit: "cas 1" },
      { key: "visage", label: "Plaie du visage, joues, front (cas 22)", traitement: "Suture systématique pour minimiser la cicatrice, approximation précise des bords, surveillance de la symétrie faciale." },
    ],
    gravity: [
      { key: "fievre_locale", label: "Fièvre locale (sekhet)", weight: 0.2 },
      { key: "purulence", label: "Pus, suppuration (ouah)", weight: 0.3 },
      { key: "odeur_fetide", label: "Odeur fétide, putréfaction", weight: 0.4 },
      { key: "saignement_incoercible", label: "Saignement incoercible", weight: 0.5 },
      { key: "douleur_intense", label: "Douleur intense", weight: 0.15 },
      { key: "paralysie", label: "Paralysie en aval", weight: 0.6 },
      { key: "cyanose", label: "Cyanose, trouble circulatoire", weight: 0.45 },
      { key: "oedeme_important", label: "Œdème important", weight: 0.2 },
    ],
    baseline: "A1",
    fiche: "F-010",
    switch: { purulence: "F-011" },
    geste: "Nettoyez la plaie avant tout pansement avec de l'eau, de l'eau salée, de la bière (henket) ou du vinaigre. Arrêtez le saignement par compression directe, bandage compressif (teb), surélévation du membre ou pansement hémostatique (alun, résine). Cautérisation dans les cas graves.",
    amulette: "oudjat",
  },
  {
    key: "brulure",
    label: "Brûlure",
    kemit: "fille du feu",
    domain: "traumatologie",
    picto: `${P}/med_bruleure.png`,
    source: "Ebers ; Hearst",
    description: "La brûlure a son incantation propre, consignée au Papyrus Ebers : elle accompagne le remède pendant la préparation.",
    exam: [
      { key: "rougeur", label: "Rougeur simple sans vésicule" },
      { key: "vesicules", label: "Vésicules en surface" },
      { key: "noircie", label: "Peau noircie, brûlure profonde" },
      { key: "etendue", label: "Étendue large, plus grande que la paume de la main" },
      { key: "solaire", label: "Brûlure solaire" },
    ],
    gravity: [
      { key: "noircie_g", label: "Peau noircie, brûlure profonde", weight: 0.4 },
      { key: "etendue_g", label: "Étendue large", weight: 0.3 },
      { key: "fievre", label: "Fièvre", weight: 0.3 },
      { key: "douleur_intense", label: "Douleur intense", weight: 0.15 },
    ],
    baseline: "A1",
    fiche: "F-012",
    amulette: "kheper",
    incantation: MED_INCANTATION_BRULURE,
  },
  {
    key: "fracture",
    label: "Fracture, luxation",
    kemit: "sedjhem ouâh",
    domain: "fractures",
    picto: `${P}/med_osteo.png`,
    source: "Smith cas 1–33 ; cas 30",
    description: "« Si tu examines un homme qui a une fracture de la clavicule, tu constates que son épaule est tombante et que la fracture est raccourcie et séparée de sa position. Tu poses ta main sur la fracture, tu constates qu'elle est déplacée. » La fonction de diagnostic du manuel confirme la fracture si D(P) ≥ 1,0.",
    exam: [
      { key: "douleur", label: "Douleur locale intense au foyer", kemit: "merer", dweight: 0.3 },
      { key: "deformation", label: "Déformation, axe ou contour modifié", kemit: "sekher", dweight: 0.4 },
      { key: "marche_impossible", label: "Impossibilité de marcher ou d'utiliser le membre", dweight: 0.2 },
      { key: "crepitation", label: "Crépitation à la palpation", kemit: "sedjem", dweight: 0.5 },
      { key: "oedeme", label: "Œdème localisé", kemit: "fetfet", dweight: 0.1 },
      { key: "ecchymose", label: "Ecchymose, coloration bleutée", kemit: "desher" },
      { key: "deplacee", label: "Fragments déplacés", kemit: "sedjhem ouâh shena" },
      { key: "comminutive", label: "Os brisé en plusieurs fragments", kemit: "sedjhem ouâh shes" },
      { key: "clavicule", label: "Fracture de la clavicule, épaule tombante (cas 30)", traitement: "Bras en écharpe, bandage tirant l'épaule en arrière et en haut, immobilisation de trois à quatre semaines." },
      { key: "luxation_epaule", label: "Luxation de l'épaule, tête humérale sortie (cas 29)", traitement: "Réduction par traction vers le bas et rotation, puis remise de la tête de l'os dans sa cavité." },
    ],
    gravity: [
      { key: "ouverte", label: "Fracture ouverte, os traversant la peau", kemit: "peteh", weight: 0.6 },
      { key: "cervicales", label: "Atteinte des vertèbres cervicales ou du cou", weight: 0.9 },
      { key: "paralysie_aval", label: "Paralysie en aval du foyer", weight: 0.6 },
      { key: "raccourcissement", label: "Raccourcissement du membre", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-002",
    geste: "Réduisez la fracture en quatre temps (traction longitudinale, correction du déplacement, maintien, palpation de contrôle), puis immobilisez le membre : attelle (sekhem), bandage rigide (teb) ou écharpe. La consolidation clinique demande environ 3 semaines à 6 semaines (tc ≈ 3τ).",
    amulette: "djed",
  },
  {
    key: "cephalee",
    label: "Céphalée, migraine",
    kemit: "merer en tep",
    domain: "neurologie",
    picto: `${P}/med_cephalee.png`,
    source: "Ebers 625–640",
    description: "« Si tu examines un homme qui souffre d'une douleur dans sa tête, dont les tempes battent, dont la nuque est raide. »",
    exam: [
      { key: "globale", label: "Céphalée globale, douleur de toute la tête", kemit: "cas 625" },
      { key: "hemicranie", label: "Hémicrânie, douleur d'un seul côté", kemit: "cas 628" },
      { key: "tempes", label: "Tempes qui battent" },
      { key: "raideur", label: "Raideur de nuque", kemit: "cas 631" },
      { key: "aura", label: "Troubles visuels, migraine ophtalmique", kemit: "cas 640" },
    ],
    gravity: [
      { key: "fievre", label: "Céphalée fébrile", kemit: "cas 635", weight: 0.3 },
      { key: "lancinante", label: "Douleur lancinante", weight: 0.15 },
      { key: "meningisme", label: "Raideur de nuque, méningisme", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-001",
    amulette: "ankh",
  },
  {
    key: "convulsions",
    label: "Convulsions, épilepsie",
    kemit: "l'homme tombe",
    domain: "neurologie",
    picto: `${P}/med_neuropathie.png`,
    source: "Ebers 641–660",
    description: "« Si tu examines un homme qui tombe soudainement, dont les membres tremblent, dont les yeux sont révulsés, dont la bouche écume. »",
    exam: [
      { key: "debut_brutal", label: "Début brutal" },
      { key: "generalisee", label: "Crise généralisée, tout le corps tremble" },
      { key: "partielle", label: "Crise partielle motrice, un seul membre tremble" },
      { key: "absence", label: "Crise d'absence, immobile, ne répond pas" },
      { key: "revulsion", label: "Révulsion oculaire, écume buccale" },
      { key: "morsure_langue", label: "Morsure de langue, perte d'urines" },
      { key: "post_critique", label: "Période post-critique, fatigue, confusion" },
    ],
    gravity: [
      { key: "etat_mal", label: "État de mal, les tremblements ne cessent pas", weight: 0.6 },
      { key: "fievre", label: "Convulsions fébriles", weight: 0.3 },
      { key: "blessure_crise", label: "Blessure survenue pendant la crise", weight: 0.3 },
    ],
    baseline: "A2",
    fiche: "F-004",
    amulette: "ankh",
  },
  {
    key: "neuropathie",
    label: "Douleur neuropathique",
    kemit: "comme en feu",
    domain: "neurologie",
    picto: `${P}/med_nerf.png`,
    source: "Ebers 686–695",
    description: "Le score de douleur neuropathique du manuel : DN = Σ d·w sur les cinq images cliniques du papyrus (brûlure 0,25 ; fourmillements 0,20 ; décharges 0,25 ; hypersensibilité 0,20 ; anesthésie 0,10).",
    exam: [
      { key: "brulure", label: "Le membre est comme en feu", dweight: 0.25 },
      { key: "fourmillements", label: "Des fourmis courent sur la peau", dweight: 0.2 },
      { key: "decharges", label: "Une douleur qui part comme une flèche", dweight: 0.25 },
      { key: "hypersensibilite", label: "Le simple contact du vêtement fait mal", dweight: 0.2 },
      { key: "anesthesie", label: "Il ne sent rien à cet endroit", dweight: 0.1 },
    ],
    gravity: [
      { key: "paralysie", label: "Paralysie associée", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-003",
    amulette: "ankh",
  },
  {
    key: "paralysie",
    label: "Paralysie, tremblements",
    kemit: "ouhem",
    domain: "neurologie",
    picto: `${P}/med_paralysie.png`,
    source: "Smith 31–48 ; Ebers 661–685",
    description: "« Si tu examines un homme dont les mains tremblent, dont la tête branle, et qui marche penché en avant. » Les paralysies post-traumatiques relèvent des cas 31 à 48 du Papyrus Edwin Smith.",
    exam: [
      { key: "hemiplegie", label: "Hémiplégie, son bras et sa jambe du même côté ne bougent pas" },
      { key: "monoplegie", label: "Monoplégie, son bras ne bouge pas" },
      { key: "faciale", label: "Paralysie faciale, un côté du visage est immobile" },
      { key: "paraparesie", label: "Paraparésie, ses deux jambes ne le portent pas" },
      { key: "tetraplegie", label: "Tétraplégie, bras et jambes ne bougent pas" },
      { key: "tremblement", label: "Tremblement de repos, tête qui branle, posture penchée", kemit: "cas 661–670" },
      { key: "score_moteur", label: "Force musculaire relevée, chaque groupe noté de 0 à 5", kemit: "SM" },
    ],
    gravity: [
      { key: "post_traumatique", label: "Paralysie après un traumatisme", weight: 0.6 },
      { key: "perte_connaissance", label: "Perte de connaissance associée", weight: 0.6 },
    ],
    baseline: "A2",
    fiche: "F-005",
    amulette: "ankh",
  },
  {
    key: "digestif",
    label: "Douleur de ventre, dyspepsie",
    kemit: "merer en khet",
    domain: "digestif",
    picto: `${P}/med_digestif.png`,
    source: "Ebers 1–50 ; 880–890",
    description: "« Remède pour chasser la maladie lorsque l'estomac est gonflé » (cumin, coriandre et bière) ; « remède pour calmer la douleur du ventre » (argile et eau).",
    exam: [
      { key: "douleur_abdominale", label: "Douleur abdominale", kemit: "merer en khet" },
      { key: "gonflement", label: "Estomac ou ventre gonflé, distension", kemit: "fetfet en khet", traitement: "Carminatif documenté : cumin, fenouil, bière." },
      { key: "nausee", label: "Nausée", kemit: "besbet" },
      { key: "vomissement", label: "Vomissement", kemit: "bes" },
      { key: "brulures_estomac", label: "Brûlures d'estomac", kemit: "sekhet en khet", traitement: "Remède pour calmer la douleur du ventre : argile et eau (Ebers 880–890)." },
      { key: "eau_stagne", label: "Eau qui stagne dans le ventre", traitement: "Remède diurétique et purgatif pour expulser l'eau qui stagne (Ebers)." },
    ],
    gravity: [
      { key: "sang_selles", label: "Sang dans les selles", kemit: "senef em pedjat", weight: 0.4 },
      { key: "fievre", label: "Fièvre", weight: 0.3 },
      { key: "vomissements_incoercibles", label: "Vomissements incoercibles", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-020",
    amulette: "ankh",
  },
  {
    key: "diarrhee",
    label: "Diarrhée",
    kemit: "pedjat",
    domain: "digestif",
    picto: `${P}/med_diarrhee.png`,
    source: "Ebers 55–80",
    description: "Les selles sont observées selon la table des sécrétions : pathologiques si noires, liquides ou sanguinolentes. Le sang dans les selles signe la dysenterie.",
    exam: [
      { key: "selles_liquides", label: "Selles liquides fréquentes" },
      { key: "selles_noires", label: "Selles noires ou liquides, pathologiques" },
      { key: "sang_selles", label: "Sang dans les selles, dysenterie", kemit: "senef em pedjat", traitement: "Antiseptique intestinal documenté : miel, encens, résine de térébinthe (fiche F-025)." },
      { key: "vers_selles", label: "Vers visibles dans les selles", traitement: "Protocole vermifuge du manuel : écorce de grenadier dans la bière, absinthe en décoction, graines de courge écrasées (fiche F-023)." },
      { key: "deshydratation", label: "Déshydratation, yeux creux, peau sèche" },
    ],
    gravity: [
      { key: "sang_selles_g", label: "Sang dans les selles avec fièvre", weight: 0.4 },
      { key: "fievre", label: "Fièvre", weight: 0.3 },
      { key: "deshydratation_g", label: "Déshydratation marquée", weight: 0.4 },
      { key: "evolution", label: "Évolution au-delà de trois jours", weight: 0.2 },
    ],
    baseline: "A1",
    fiche: "F-021",
    switch: { sang_selles_g: "F-025" },
    amulette: "ankh",
  },
  {
    key: "constipation",
    label: "Constipation",
    kemit: "hemem",
    domain: "digestif",
    picto: `${P}/med_constipation.png`,
    source: "Ebers 81–100",
    description: "L'hygiène intestinale est un axe thérapeutique à part entière de la diététique kémite.",
    exam: [
      { key: "selles_dures", label: "Selles dures et douloureuses" },
      { key: "frequence", label: "Moins de trois selles par semaine" },
      { key: "distension", label: "Ventre distendu, lourd" },
      { key: "douleur_defecation", label: "Douleur ou effort à la défécation" },
    ],
    gravity: [
      { key: "fievre", label: "Fièvre", weight: 0.3 },
      { key: "vomissements", label: "Vomissements", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-022",
    amulette: "ankh",
  },
  {
    key: "parasites",
    label: "Vers intestinaux",
    kemit: "vers du ventre",
    domain: "digestif",
    picto: `${P}/med_parasites.png`,
    source: "Ebers 101–130 ; chapitre 19",
    description: "Le protocole kémite commence par l'identification : observer les vers dans les selles — c'est le diagnostic de première étape.",
    exam: [
      { key: "vers_selles", label: "Vers visibles dans les selles" },
      { key: "douleurs_abdominales", label: "Douleurs abdominales" },
      { key: "bruxisme", label: "Grincement de dents la nuit", kemit: "bruxisme" },
      { key: "paleur", label: "Pâleur et mauvaise mine" },
      { key: "prurit_anal", label: "Démangeaisons de l'anus" },
      { key: "sommeil", label: "Troubles du sommeil" },
    ],
    gravity: [
      { key: "anemie", label: "Pâleur et fatigue marquées, anémie", weight: 0.3 },
      { key: "fievre", label: "Fièvre", weight: 0.2 },
    ],
    baseline: "A1",
    fiche: "F-023",
    amulette: "kheper",
  },
  {
    key: "foie",
    label: "Affection du foie",
    kemit: "mist",
    domain: "digestif",
    picto: `${P}/med_foie.png`,
    source: "Ebers (pour guérir le foie)",
    description: "Le foie est le siège de la formation du sang ; le Papyrus Ebers prescrit « pour guérir le foie » : miel, huile de ricin et bière douce, assortis d'un régime alimentaire spécifique.",
    exam: [
      { key: "douleur_hypocondre", label: "Douleur sous les côtes, à droite" },
      { key: "teint_jaunatre", label: "Teint jaunâtre", kemit: "kenem" },
      { key: "urines_foncees", label: "Urine foncée" },
      { key: "fatigue", label: "Fatigue chronique" },
    ],
    gravity: [
      { key: "jaunisse", label: "Jaunisse installée", weight: 0.4 },
      { key: "ventre_gonfle", label: "Ventre gonflé et douloureux", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-024",
    amulette: "ankh",
  },
  {
    key: "toux",
    label: "Toux",
    kemit: "seret",
    domain: "cardiorespiratoire",
    picto: `${P}/med_toux.png`,
    source: "Ebers 205–250",
    description: "La toux a une spécialisation des remèdes selon la forme clinique — chaque forme cochée porte son traitement documenté.",
    exam: [
      { key: "seche", label: "Toux sèche", traitement: "Potion chaude : miel, huile, encens." },
      { key: "grasse", label: "Toux grasse avec expectorations", traitement: "Décoction : cumin, fenouil, bière." },
      { key: "avec_fievre", label: "Toux avec fièvre", traitement: "Cataplasme : figues, dattes, miel." },
      { key: "coqueluche", label: "Toux répétée en quintes (coqueluche)", traitement: "Sirop : jus de caroube, miel." },
      { key: "nocturne", label: "Toux nocturne", traitement: "Boisson avant le coucher : lait, miel, anis." },
      { key: "crachats_sang", label: "Crachats de sang", kemit: "senef em shewet" },
      { key: "fievre_vesperale", label: "Fièvre du soir et sueurs nocturnes", kemit: "sekhet en rouh" },
      { key: "amaigrissement", label: "Amaigrissement", kemit: "ouâh en khat" },
    ],
    gravity: [
      { key: "crachats_sang_g", label: "Crachats de sang, hémoptysie", weight: 0.5 },
      { key: "tuberculose", label: "Fièvre vespérale, sueurs nocturnes et amaigrissement, tuberculose", weight: 0.4 },
      { key: "detresse", label: "Détresse respiratoire", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-030",
    amulette: "ankh",
  },
  {
    key: "respiration",
    label: "Respiration difficile",
    kemit: "shewet nedjem",
    domain: "cardiorespiratoire",
    picto: `${P}/med_congestion.png`,
    source: "Ebers (pour calmer la respiration difficile)",
    description: "« Pour calmer la respiration difficile » : encens brûlé et inhalé, plante shepen en petite quantité, huile de ricin chauffée en inhalation.",
    exam: [
      { key: "oppression", label: "Poitrine serrée, souffle court" },
      { key: "sifflements", label: "Respiration sifflante" },
      { key: "crises_nocturnes", label: "Crises nocturnes" },
      { key: "effort", label: "Aggravation à l'effort" },
    ],
    gravity: [
      { key: "detresse", label: "Détresse respiratoire", weight: 0.6 },
      { key: "cyanose", label: "Lèvres bleues, cyanose", weight: 0.45 },
      { key: "parole", label: "Ne peut finir une phrase d'un souffle", weight: 0.6 },
    ],
    baseline: "A2",
    fiche: "F-032",
    amulette: "ankh",
  },
  {
    key: "coeur",
    label: "Cœur battant trop fort",
    kemit: "sekhen âa",
    domain: "cardiorespiratoire",
    picto: `${P}/med_ka.png`,
    source: "Ebers (remèdes cardiaques)",
    description: "Le praticien kémite palpe le pouls aux vaisseaux : tachycardie (sekhen âa) si plus de 100 battements, pouls faible (sekhen ouâh) si l'amplitude tombe sous le seuil — le signe d'un ib en difficulté.",
    exam: [
      { key: "pouls_rapide", label: "Pouls rapide, plus de 100 battements", kemit: "sekhen âa" },
      { key: "pouls_faible", label: "Pouls faible, amplitude diminuée", kemit: "sekhen ouâh" },
      { key: "irreguliers", label: "Battements irréguliers", traitement: "Remède pour les battements irréguliers : coriandre, miel, vin — calmant et régulateur." },
      { key: "coeur_fatigue", label: "Cœur fatigué, lassitude au moindre effort", traitement: "Remède pour le cœur fatigué : fenugrec, miel, huile d'olive — tonique et nutritif." },
      { key: "douleur_thoracique", label: "Douleur thoracique" },
    ],
    gravity: [
      { key: "syncope", label: "Évanouissement", weight: 0.6 },
      { key: "douleur_prolongee", label: "Douleur thoracique prolongée", weight: 0.4 },
      { key: "pouls_filant", label: "Pouls filant, corps froid", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-006",
    amulette: "ankh",
  },
  {
    key: "paludisme",
    label: "Fièvre périodique, paludisme",
    kemit: "sekhet en per",
    domain: "parasitaires",
    picto: `${P}/med_paludisme.png`,
    source: "Ebers (accès fébriles)",
    description: "Les accès dessinent le cycle : fièvre périodique par cycles de 48 h (tierce) ou 72 h (quarte), frissons (ked) au début, sueurs (fa) à la fin.",
    exam: [
      { key: "fievre_periode", label: "Fièvre par accès réguliers, tous les 2 ou 3 jours" },
      { key: "frissons", label: "Frissons au début de l'accès", kemit: "ked" },
      { key: "sueurs", label: "Sueurs à la fin de l'accès", kemit: "fa" },
      { key: "cephalees", label: "Céphalées pendant les accès", kemit: "merer en tep" },
      { key: "rate", label: "Rate augmentée de volume", kemit: "splénomégalie" },
      { key: "anemie", label: "Pâleur, anémie" },
    ],
    gravity: [
      { key: "fievre_continue", label: "Fièvre continue sans rémission", kemit: "sekhet en ahâ", weight: 0.4 },
      { key: "confusion", label: "Confusion, propos incohérents", weight: 0.6 },
      { key: "convulsions", label: "Convulsions", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-007",
    amulette: "kheper",
  },
  {
    key: "bilharziose",
    label: "Sang dans les urines, bilharziose",
    kemit: "senef en utches",
    domain: "parasitaires",
    picto: `${P}/med_urinaire.png`,
    source: "Ebers (remède pour arrêter le sang dans les urines)",
    description: "Parasitose des rivages : hématurie très fréquente, douleur à la miction, infections récurrentes et fatigue chronique.",
    exam: [
      { key: "hematurie", label: "Sang dans les urines" },
      { key: "douleur_miction", label: "Douleur à la miction" },
      { key: "infections_recurrentes", label: "Infections urinaires récurrentes" },
      { key: "fatigue", label: "Fatigue chronique" },
      { key: "baignade", label: "Baignades en rivière ou travaux dans l'eau" },
    ],
    gravity: [
      { key: "fievre", label: "Fièvre", weight: 0.3 },
      { key: "anemie", label: "Anémie marquée", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-042",
    amulette: "kheper",
  },
  {
    key: "pertes",
    label: "Pertes vaginales, vaginite",
    kemit: "écoulement anormal",
    domain: "gynecologie",
    picto: `${P}/med_pertes.png`,
    source: "Kahun",
    description: "Examen documenté du Papyrus Kahun : interrogatoire sur les menstruations, inspection externe, observation des écoulements (couleur, consistance, odeur), test olfactif.",
    exam: [
      { key: "ecoulement", label: "Écoulement anormal, couleur, consistance" },
      { key: "odeur", label: "Odeur détectée au test olfactif" },
      { key: "demangeaisons", label: "Démangeaisons, vaginite", traitement: "Lavage antiseptique documenté (table du Kahun)." },
      { key: "douleur_bas_ventre", label: "Douleur du bas-ventre", traitement: "Fumigation et application documentées (table du Kahun)." },
      { key: "menstruations", label: "Menstruations perturbées ou douloureuses" },
    ],
    gravity: [
      { key: "fievre", label: "Fièvre", weight: 0.3 },
      { key: "saignement_abondant", label: "Saignement abondant", weight: 0.4 },
      { key: "douleur_intense", label: "Douleur pelvienne intense", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-072",
    amulette: "tjet",
  },
  {
    key: "fertilite",
    label: "Grossesse, fécondité, tests du Kahun",
    kemit: "tests du Kahun",
    domain: "gynecologie",
    picto: `${P}/med_taweret.png`,
    source: "Kahun cas 18–19",
    description: "Les examens documentés sont les tests eux-mêmes : le test à l'ail (cas 18), le test vomitif (cas 19) et le test des deux sachets (orge et épeautre).",
    exam: [
      { key: "test_ail", label: "Test à l'ail, odeur d'ail dans l'haleine le matin" },
      { key: "test_vomition", label: "Test vomitif, bière et plante amère" },
      { key: "deux_sachets", label: "Test des deux sachets, orge et épeautre humidifiés d'urine" },
      { key: "cycles", label: "Cycles irréguliers, absence de grossesse attendue" },
    ],
    gravity: [
      { key: "douleur_intense", label: "Douleur pelvienne intense", weight: 0.3 },
      { key: "saignement_abondant", label: "Saignement abondant", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-073",
    amulette: "tjet",
  },
  {
    key: "contraception",
    label: "Contraception, espacement des naissances",
    kemit: "empêcher la conception",
    domain: "gynecologie",
    picto: `${P}/med_contraception.png`,
    source: "Kahun (pessaires contraceptifs)",
    description:
      "Examen documenté du Papyrus Kahun : interrogatoire sur les cycles et le délai depuis le dernier rapport, vérification qu'aucune grossesse n'est suspectée (retard de règles), puis choix de la matière du pessaire — gomme d'acacia, miel et natron, la gomme fermentant en acide lactique qui arrête les semences.",
    exam: [
      { key: "cycles_reguliers", label: "Cycles réguliers, femme en âge de procréer" },
      { key: "demande_espacement", label: "Demande d'espacement des naissances", traitement: "Pessaire contraceptif (fiche F-070) : gomme d'acacia, miel et natron, posé avant le rapport." },
      { key: "rapport_recent", label: "Rapport récent sans protection, délai à préciser" },
      { key: "intolerance", label: "Irritation ou brûlure après un pessaire, intolérance connue", traitement: "Changer de matière : pessaire au miel et au natron sans gomme (autre recette du Kahun) ; irritation persistante : renvoyer à la praticienne." },
    ],
    gravity: [
      { key: "grossesse_suspendue", label: "Retard de règles ou grossesse suspectée", weight: 0.6 },
      { key: "saignement", label: "Saignement inexpliqué", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-070",
    amulette: "tjet",
  },
  {
    key: "lactation",
    label: "Allaitement, lactation",
    kemit: "lait",
    domain: "gynecologie",
    picto: `${P}/med_lactation.png`,
    source: "Ebers ; Kahun",
    description: "Le lait est observé selon la table des sécrétions : pathologique s'il devient jaune ou grumeleux.",
    exam: [
      { key: "insuffisante", label: "Lait en quantité insuffisante" },
      { key: "lait_anormal", label: "Lait jaune ou grumeleux, pathologique" },
      { key: "douleur_sein", label: "Douleur au sein" },
      { key: "crevasses", label: "Crevasses du mamelon" },
    ],
    gravity: [
      { key: "mastite", label: "Sein rouge, dur, avec fièvre", weight: 0.4 },
      { key: "pus_sein", label: "Écoulement de pus par le mamelon", weight: 0.5 },
    ],
    baseline: "A1",
    fiche: "F-071",
    amulette: "tjet",
  },
  {
    key: "conjonctivite",
    label: "Inflammation de l'œil",
    kemit: "setchet en irt",
    domain: "ophtalmologie",
    picto: `${P}/med_conjonctivite.png`,
    source: "Ebers 405–430",
    description: "Les maladies oculaires se classent par leurs symptômes : inflammation (setchet en irt), écoulement (fa en irt), démangeaison (ked en irt), paupière gonflée (shep en irt), granulations (aat en irt — trachome).",
    exam: [
      { key: "rougeur", label: "Œil rouge ou sanglant", kemit: "senef en irt" },
      { key: "larmoiement", label: "Larmoiement" },
      { key: "ecoulement", label: "Écoulement de l'œil", kemit: "fa en irt" },
      { key: "demangeaison", label: "Démangeaison oculaire", kemit: "ked en irt" },
      { key: "paupiere", label: "Paupière gonflée, orgelet", kemit: "shep en irt" },
      { key: "granulations", label: "Granulations conjonctivales, trachome", kemit: "aat en irt", traitement: "Collyre au sulfate de cuivre (hesmen) broyé et au miel, appliqué quotidiennement." },
      { key: "obscurcissement", label: "Obscurcissement de la vue, cataracte", kemit: "ouhem en irt", traitement: "Collyre documenté pour chasser l'obscurcissement : sulfate de cuivre broyé très fin et miel pur." },
      { key: "douleur", label: "Douleur oculaire", kemit: "merer en irt" },
    ],
    gravity: [
      { key: "opacification", label: "Opacification de la cornée", weight: 0.6 },
      { key: "baisse_vision", label: "Baisse de la vision", weight: 0.4 },
      { key: "douleur_intense", label: "Douleur oculaire intense", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-060",
    amulette: "oudjat",
  },
  {
    key: "dermatite",
    label: "Inflammation de la peau, eczéma",
    kemit: "setchet en enek",
    domain: "dermatologie",
    picto: `${P}/med_plaie_infectee.png`,
    source: "Ebers (inflammations cutanées)",
    description: "Dermatose documentée selon la classification cutanée : inflammation (setchet), rougeur (desher), démangeaison (heh), desquamation (shen).",
    exam: [
      { key: "rougeur", label: "Rougeur de la peau", kemit: "desher en enek" },
      { key: "demangeaison", label: "Démangeaison", kemit: "heh en enek" },
      { key: "squames", label: "Desquamation, peau qui pèle", kemit: "shen en enek" },
      { key: "suintement", label: "Suintement, suintement de liquide" },
      { key: "secheresse", label: "Peau sèche et rugueuse" },
    ],
    gravity: [
      { key: "suppuration", label: "Suppuration cutanée", kemit: "ouah en enek", weight: 0.3 },
      { key: "fievre", label: "Fièvre", weight: 0.3 },
      { key: "extension", label: "Extension généralisée", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-013",
    amulette: "kheper",
  },
  {
    key: "gale",
    label: "Démangeaison persistante, gale",
    kemit: "heh en enek",
    domain: "dermatologie",
    picto: `${P}/med_gale.png`,
    source: "Ebers (remède pour chasser la démangeaison)",
    description: "Le remède du papyrus à la pommade soufrée — le soufre est encore employé aujourd'hui dans le traitement de la gale.",
    exam: [
      { key: "prurit_nocturne", label: "Démangeaisons surtout la nuit" },
      { key: "sillons", label: "Petits sillons entre les doigts" },
      { key: "boutons", label: "Petits boutons, croûtes" },
      { key: "entourage", label: "Cas similaires dans l'entourage, contagion" },
    ],
    gravity: [
      { key: "surinfection", label: "Zones surinfectées, pus", weight: 0.4 },
      { key: "fievre", label: "Fièvre", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-014",
    amulette: "kheper",
  },
  {
    key: "taches_blanches",
    label: "Taches blanches, perte de sensibilité",
    kemit: "aat en enek",
    domain: "dermatologie",
    picto: `${P}/med_taches_blanches.png`,
    source: "Ebers (la lèpre)",
    description: "« Maladie de la peau qui mange la chair, avec taches blanches et perte de sensibilité. C'est une affection que je ne traiterai pas » — verdict ahâ em djered consigné, avec isolement des malades.",
    exam: [
      { key: "taches", label: "Taches blanches sur la peau" },
      { key: "sensibilite", label: "Perte de sensibilité des zones atteintes" },
      { key: "epaississement", label: "Épaississement de la peau" },
      { key: "deformations", label: "Déformations des extrémités" },
    ],
    gravity: [],
    baseline: "A3",
    fiche: "F-014",
    abstention: "Aucun remède ne s'administre : abstention thérapeutique et isolement des malades, information du patient et de sa famille.",
    amulette: "ankh",
  },
  {
    key: "ulcere",
    label: "Ulcère, plaie qui ne guérit pas",
    kemit: "seker en enek",
    domain: "dermatologie",
    picto: `${P}/med_ulcere.png`,
    source: "Ebers (ulcères cutanés)",
    description: "« Remède pour guérir une plaie qui suppure et ne guérit pas » : miel et graisse, résine de térébinthe, huile de ricin, pansement changé quotidiennement.",
    exam: [
      { key: "plaie_persistante", label: "Plaie ouverte qui ne cicatrise pas" },
      { key: "bords", label: "Bords surélevés, épais" },
      { key: "exsudat", label: "Exsudat, suintement permanent" },
      { key: "granulation", label: "Fond de granulation observé au nettoyage" },
      { key: "douleur_contact", label: "Douleur au contact et au nettoyage" },
    ],
    gravity: [
      { key: "odeur_fetide", label: "Odeur fétide", weight: 0.4 },
      { key: "os_visible", label: "Os visible dans le fond de la plaie", weight: 0.6 },
      { key: "extension", label: "Extension rapide en quelques jours", weight: 0.3 },
    ],
    baseline: "A2",
    fiche: "F-015",
    amulette: "oudjat",
  },
  {
    key: "cystite",
    label: "Infection urinaire, vessie malade",
    kemit: "la vessie est malade",
    domain: "urinaire",
    picto: `${P}/med_vessie.png`,
    source: "Ebers 247–260 ; cas 250",
    description: "« Si tu examines un homme dont la vessie est malade, qui urine avec douleur et dont l'urine est chaude. »",
    exam: [
      { key: "brulure_mictionnelle", label: "Brûlure en urinant" },
      { key: "pollakiurie", label: "Il urine souvent, peu à la fois", kemit: "pollakiurie" },
      { key: "urine_trouble", label: "Urine trouble ou purulente, « comme du pus »" },
      { key: "douleur_suspubienne", label: "Douleur dans le bas du ventre" },
      { key: "urine_chaude", label: "Urine chaude" },
    ],
    gravity: [
      { key: "fievre", label: "Fièvre, corps chaud", weight: 0.3 },
      { key: "urine_sanglante", label: "Urine sanglante", weight: 0.4 },
      { key: "douleur_lombaire", label: "Douleur des reins, pyélonéphrite", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-040",
    amulette: "ankh",
  },
  {
    key: "pyelonephrite",
    label: "Reins enflammés",
    kemit: "les reins enflammés",
    domain: "urinaire",
    picto: `${P}/med_reins.png`,
    source: "Ebers 255 ; 258",
    description: "« Si tu examines un homme dont les reins sont enflammés, qui a de la fièvre, dont les urines sont purulentes et qui a mal au côté. »",
    exam: [
      { key: "douleur_lombaire", label: "Douleur lombaire d'un ou des deux côtés" },
      { key: "fievre_frissons", label: "Fièvre élevée avec frissons" },
      { key: "urines_purulentes", label: "Urines purulentes et/ou sanglantes" },
      { key: "nausees", label: "Nausées et vomissements" },
      { key: "abattement", label: "Fatigue et abattement" },
    ],
    gravity: [
      { key: "fievre_elevee", label: "Fièvre élevée persistante", weight: 0.4 },
      { key: "confusion", label: "Confusion, abattement extrême", weight: 0.6 },
      { key: "vomissements_incoercibles", label: "Vomissements incoercibles", weight: 0.3 },
    ],
    baseline: "A2",
    fiche: "F-043",
    amulette: "ankh",
  },
  {
    key: "lithiase",
    label: "Calculs urinaires, colique",
    kemit: "douleur aiguë du bas-ventre",
    domain: "urinaire",
    picto: `${P}/med_lithiase.png`,
    source: "Ebers 261–275 ; 265 ; 270",
    description: "« Si tu examines un homme qui souffre d'une douleur aiguë dans son bas-ventre, qui urine difficilement et dont l'urine est parfois sanglante. »",
    exam: [
      { key: "douleur_paroxystique", label: "Douleur aiguë par poussées, colique" },
      { key: "irradiation", label: "Douleur irradiant vers les organes génitaux" },
      { key: "jet_intermittent", label: "Jet urinaire intermittent, difficile" },
      { key: "urine_sanglante", label: "Urine sanglante" },
      { key: "retention", label: "Rétention d'urine, impossibilité d'uriner" },
    ],
    gravity: [
      { key: "retention_aigue", label: "Rétention aiguë d'urine, calcul enclavé", weight: 0.6 },
      { key: "fievre", label: "Infection urinaire associée avec fièvre", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-044",
    amulette: "ankh",
  },
  {
    key: "oedemes",
    label: "Œdèmes, rétention d'eau",
    kemit: "eau qui stagne",
    domain: "urinaire",
    picto: `${P}/med_oedemes.png`,
    source: "Berlin 3038",
    description: "La rétention d'eau se lit dans les membres et l'abdomen : gonflement mou qui garde la marque du doigt, urine diminuée.",
    exam: [
      { key: "chevilles", label: "Gonflement des chevilles et des jambes" },
      { key: "prise_poids", label: "Prise de poids rapide" },
      { key: "urine_diminuee", label: "Urine diminuée, concentrée" },
      { key: "essoufflement", label: "Essoufflement en position couchée" },
    ],
    gravity: [
      { key: "essoufflement_repos", label: "Essoufflement au moindre effort, au repos", weight: 0.5 },
      { key: "urine_absente", label: "Plus d'urine du tout", weight: 0.6 },
      { key: "oedeme_visage", label: "Œdème du visage et des paupières", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-041",
    amulette: "ankh",
  },
  {
    key: "otite",
    label: "Otite, douleur d'oreille",
    kemit: "l'oreille est douloureuse",
    domain: "orl",
    picto: `${P}/med_otite.png`,
    source: "Ebers 290–310 ; 295",
    description: "« Si tu examines un homme dont l'oreille est douloureuse et dont l'ouïe est diminuée. » L'oreille qui coule reçoit son pansement propre.",
    exam: [
      { key: "douleur_profonde", label: "Douleur profonde à l'oreille" },
      { key: "ouie_diminuee", label: "Ouïe diminuée" },
      { key: "otorrhee", label: "Écoulement purulent par l'oreille, otorrhée", traitement: "Pansement auriculaire documenté (fiche F-045) : mèche de lin imprégnée d'huile de moringa, myrrhe et miel, renouvelée chaque jour." },
      { key: "retroauriculaire", label: "Douleur derrière l'oreille, mastoïdite" },
      { key: "fievre_locale", label: "Fièvre" },
    ],
    gravity: [
      { key: "mastoidite", label: "Douleur rétro-auriculaire avec fièvre élevée, mastoïdite", weight: 0.6 },
      { key: "otorrhee_persistante", label: "Écoulement persistant au-delà de sept jours", weight: 0.3 },
      { key: "fievre", label: "Fièvre", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-051",
    switch: { otorrhee_persistante: "F-045" },
    amulette: "oudjat",
  },
  {
    key: "surdite",
    label: "Surdité, oreilles bouchées",
    kemit: "oreilles comme bouchées",
    domain: "orl",
    picto: `${P}/med_surdite.png`,
    source: "Ebers 305–310 ; 308",
    description: "L'audition était évaluée par quatre tests empiriques documentés : voix chuchotée, voix normale, claquement de mains, son du sistre — le score A va de 0 (surdité totale) à 4 (audition normale).",
    exam: [
      { key: "test_chuchotee", label: "Test 1, réponse à la voix chuchotée" },
      { key: "test_voix", label: "Test 2, réponse à la voix normale" },
      { key: "test_claquement", label: "Test 3, réponse au claquement de mains" },
      { key: "test_sistre", label: "Test 4, réponse au sistre ou à la clochette" },
      { key: "bouchées", label: "Sensation d'oreilles comme bouchées", traitement: "Le natron dissout le cérumen — action céruménolytique documentée (fiche F-046)." },
      { key: "acouphenes", label: "Bruits qui n'existent pas, acouphènes" },
    ],
    gravity: [
      { key: "post_traumatique", label: "Après un coup sur la tête", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-046",
    amulette: "oudjat",
  },
  {
    key: "rhinite",
    label: "Nez bouché, rhinite",
    kemit: "le nez est bouché",
    domain: "orl",
    picto: `${P}/med_rhinite.png`,
    source: "Ebers 311–330 ; 315",
    description: "« Si tu examines un homme dont le nez est bouché, qui éternue et dont le mucus coule. »",
    exam: [
      { key: "obstruction", label: "Obstruction nasale" },
      { key: "ecoulement", label: "Écoulement nasal" },
      { key: "eternuements", label: "Éternuements répétés" },
      { key: "larmoiement", label: "Larmoiement associé" },
      { key: "odorat", label: "Odorat diminué" },
    ],
    gravity: [
      { key: "fievre", label: "Fièvre", weight: 0.2 },
      { key: "purulence", label: "Mucosités purulentes", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-031",
    amulette: "oudjat",
  },
  {
    key: "sinusite",
    label: "Sinusite, visage douloureux",
    kemit: "le front est lourd",
    domain: "orl",
    picto: `${P}/med_sinusite.png`,
    source: "Ebers 325",
    description: "« Si tu examines un homme dont le visage est douloureux sous les yeux, dont le front est lourd et dont le nez est bouché. »",
    exam: [
      { key: "douleur_sous_orbites", label: "Douleur du visage sous les yeux, sinus maxillaires" },
      { key: "cephalee_frontale", label: "Céphalée frontale, sinus frontaux" },
      { key: "obstruction", label: "Obstruction nasale" },
      { key: "mucosites", label: "Mucosités purulentes" },
      { key: "haleine", label: "Fétidité de l'haleine" },
    ],
    gravity: [
      { key: "fievre_elevee", label: "Fièvre élevée", weight: 0.3 },
      { key: "gonflement_oeil", label: "Gonflement autour de l'œil", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-047",
    amulette: "oudjat",
  },
  {
    key: "epistaxis",
    label: "Saignement de nez",
    kemit: "senef em fened",
    domain: "orl",
    picto: `${P}/med_epistaxis.png`,
    source: "Ebers 330 ; 333",
    description: "« Si tu examines un homme dont le nez saigne et ne s'arrête pas. » Les méthodes hémostatiques : compression des ailes du nez, tamponnement de lin imprégné, position tête penchée en avant.",
    exam: [
      { key: "unilateral", label: "Saignement d'une seule narine" },
      { key: "prolonge", label: "Le saignement ne s'arrête pas" },
      { key: "apres_coup", label: "Après un coup sur le nez" },
      { key: "repetition", label: "Saignements répétés" },
    ],
    gravity: [
      { key: "incoercible", label: "Saignement incoercible malgré les méthodes", weight: 0.5 },
      { key: "repetition_g", label: "Saignements répétés chaque jour", weight: 0.3 },
      { key: "paleur", label: "Pâleur, fatigue", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-048",
    amulette: "oudjat",
  },
  {
    key: "angine",
    label: "Angine, gorge rouge",
    kemit: "la gorge est rouge",
    domain: "orl",
    picto: `${P}/med_angine.png`,
    source: "Ebers 335–340 ; 338",
    description: "« Si tu examines un homme dont la gorge est rouge et douloureuse, qui a de la fièvre et qui ne peut avaler. »",
    exam: [
      { key: "gorge_rouge", label: "Gorge rouge et douloureuse" },
      { key: "dysphagie", label: "Ne peut avaler, dysphagie" },
      { key: "fievre", label: "Fièvre" },
      { key: "ganglions", label: "Ganglions du cou gonflés" },
      { key: "voix", label: "Voix modifiée" },
      { key: "enduit", label: "Enduit blanc sur les amygdales, angine blanche" },
    ],
    gravity: [
      { key: "salive", label: "Ne peut plus avaler sa salive", weight: 0.5 },
      { key: "respiration", label: "Respiration bruyante, voix étouffée", weight: 0.6 },
      { key: "fievre_elevee", label: "Fièvre élevée", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-050",
    amulette: "ankh",
  },
  {
    key: "enrouement",
    label: "Enrouement, voix éteinte",
    kemit: "la voix est éteinte",
    domain: "orl",
    picto: `${P}/med_enrouement.png`,
    source: "Ebers 340 ; 342",
    description: "« Si tu examines un homme dont la voix est éteinte ou enrouée. » Le traitement impose le silence : ne pas parler pendant le traitement.",
    exam: [
      { key: "enrouement", label: "Voix enrouée après froid ou effort vocal" },
      { key: "rauque", label: "Voix rauque persistante, laryngite chronique" },
      { key: "aphonie", label: "Perte totale de la voix, aphonie" },
      { key: "profession", label: "Orateur ou chanteur, surmenage de la voix" },
    ],
    gravity: [
      { key: "respiration", label: "Difficulté à respirer", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-049",
    amulette: "ankh",
  },
  {
    key: "carie",
    label: "Carie, dent trouée",
    kemit: "la dent est trouée",
    domain: "stomatologie",
    picto: `${P}/med_carie.png`,
    source: "Ebers 345–370 ; 350 ; 355",
    description: "« Si tu examines un homme dont la dent est trouée et qui souffre. » La dent irrécupérable reçoit l'extraction documentée du papyrus.",
    exam: [
      { key: "tache", label: "Tâche brune ou noire sur la dent" },
      { key: "chaud_froid", label: "Douleur au chaud, au froid, au sucré" },
      { key: "spontanee", label: "Douleur spontanée, pulpite" },
      { key: "gencive_gonflee", label: "Gencive adjacente gonflée, abcès" },
      { key: "fistule", label: "Fistule avec écoulement purulent" },
      { key: "halitose", label: "Mauvaise haleine" },
      { key: "mobile", label: "Dent très mobile" },
    ],
    gravity: [
      { key: "abces_fievre", label: "Abcès avec fièvre", weight: 0.4 },
      { key: "fistule_g", label: "Fistule purulente installée", weight: 0.3 },
      { key: "mobile_g", label: "Dent très mobile, extraction probable", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-052",
    amulette: "ankh",
  },
  {
    key: "gingivite",
    label: "Gencives rouges, qui saignent",
    kemit: "gencives gonflées",
    domain: "stomatologie",
    picto: `${P}/med_gingivite.png`,
    source: "Ebers 360–370 ; 365",
    description: "« Si tu examines un homme dont les gencives sont rouges, gonflées et saignent. »",
    exam: [
      { key: "rouges", label: "Gencives rouges et œdémateuses" },
      { key: "saignement", label: "Saignement au brossage ou au toucher" },
      { key: "halitose", label: "Mauvaise haleine" },
      { key: "recession", label: "Dents qui semblent plus longues, récession" },
      { key: "mobilité", label: "Mobilité dentaire" },
      { key: "pus", label: "Pus au niveau du collet, poche parodontale" },
    ],
    gravity: [
      { key: "pus_g", label: "Pus au collet des dents", weight: 0.3 },
      { key: "mobilite_g", label: "Dents qui bougent", weight: 0.3 },
      { key: "fievre", label: "Fièvre", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-053",
    amulette: "ankh",
  },
  {
    key: "arthrose",
    label: "Articulations raides, usure",
    kemit: "genoux raides le matin",
    domain: "rhumatologie",
    picto: `${P}/med_arthrose.png`,
    source: "Ebers 380–400 ; 385",
    description: "« Si tu examines un homme âgé dont les genoux sont raides le matin et qui a du mal à marcher. »",
    exam: [
      { key: "douleur_effort", label: "Douleur à l'effort, soulagée par le repos" },
      { key: "raideur_matinale", label: "Raideur matinale de moins de 30 minutes" },
      { key: "crepitation", label: "Crépitation articulaire à la mobilisation" },
      { key: "nodosites", label: "Nodosités des doigts" },
      { key: "localisation", label: "Genoux, hanches, colonne ou mains atteintes" },
    ],
    gravity: [
      { key: "gonflement_chaud", label: "Articulation chaude et gonflée, inflammation", weight: 0.3 },
      { key: "fievre", label: "Fièvre", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-002",
    geste: "Appliquez les recommandations documentées (Ebers 385) : exercices de mobilisation douce, bains chauds, repos articulaire en période de douleur aiguë.",
    amulette: "djed",
  },
  {
    key: "lombalgie",
    label: "Lombalgie, dos courbé",
    kemit: "le bas du dos",
    domain: "rhumatologie",
    picto: `${P}/med_lombalgie.png`,
    source: "Ebers 390 ; Smith 40–42",
    description: "« Si tu examines un homme qui a une douleur dans le bas de son dos, qui ne peut se pencher et qui marche courbé. » Le cas 42 du Smith décrit la première sciatique connue.",
    exam: [
      { key: "douleur_bas_dos", label: "Douleur du bas du dos" },
      { key: "pencher", label: "Ne peut se pencher" },
      { key: "marche_courbé", label: "Marche courbé" },
      { key: "irradiation", label: "Douleur irradiant dans la jambe, sciatique", kemit: "cas 42" },
      { key: "port_charge", label: "Après un port de charge ou un faux mouvement" },
    ],
    gravity: [
      { key: "faiblesse_membre", label: "Faiblesse ou paralysie d'une jambe", weight: 0.6 },
      { key: "sensibilite_perdue", label: "Perte de sensibilité des jambes, atteinte vertébrale", kemit: "Smith 29–33", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-054",
    amulette: "djed",
  },
  {
    key: "polyarthrite",
    label: "Mains et pieds gonflés et douloureux",
    kemit: "articulations raides le matin",
    domain: "rhumatologie",
    picto: `${P}/med_polyarthrite.png`,
    source: "Ebers 400–410 ; 405",
    description: "« Si tu examines un homme dont les mains et les pieds sont gonflés et douloureux, dont les articulations sont raides le matin. »",
    exam: [
      { key: "symetrique", label: "Petites articulations atteintes symétriquement, mains, poignets, pieds" },
      { key: "raideur_prolongee", label: "Raideur matinale de plus d'une heure" },
      { key: "chaudes", label: "Articulations gonflées, chaudes et douloureuses" },
      { key: "deviations", label: "Déviations progressives des doigts" },
      { key: "fatigue", label: "Fatigue générale" },
      { key: "poussees", label: "Poussées et rémissions" },
    ],
    gravity: [
      { key: "fievre", label: "Fièvre", weight: 0.3 },
      { key: "articulation_rouge", label: "Une articulation rouge, très chaude, goutte", weight: 0.4 },
    ],
    baseline: "A2",
    fiche: "F-055",
    amulette: "djed",
  },
  {
    key: "tristesse",
    label: "Tristesse du cœur",
    kemit: "kherou-ib",
    domain: "psychiatrie",
    picto: `${P}/med_tristesse.png`,
    source: "Ebers 696–698",
    description: "« Si tu examines un homme dont le cœur est triste, qui ne veut plus rien faire, qui ne mange pas, qui ne dort pas, qui ne veut voir personne. »",
    exam: [
      { key: "coeur_triste", label: "Son cœur est triste", kemit: "kherou-ib" },
      { key: "anhedonie", label: "Il ne trouve de plaisir à rien, anhédonie" },
      { key: "anorexie", label: "Il ne mange pas, sa nourriture n'a pas de goût" },
      { key: "sommeil", label: "Il ne dort pas la nuit, ou dort tout le temps" },
      { key: "repli", label: "Il ne veut voir personne" },
      { key: "pensees_lentes", label: "Ses pensées sont lentes" },
      { key: "corps_lourd", label: "Son corps est lourd, fatigue" },
      { key: "idees_noires", label: "Il désire mourir" },
    ],
    gravity: [
      { key: "idees_noires_g", label: "Il désire mourir, idées noires", weight: 0.6 },
      { key: "anorexie_g", label: "Ne mange plus du tout", weight: 0.4 },
      { key: "isolement_g", label: "Isolement complet depuis plusieurs jours", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-081",
    amulette: "ankh",
  },
  {
    key: "anxiete",
    label: "Peur et anxiété",
    kemit: "le cœur bat fort",
    domain: "psychiatrie",
    picto: `${P}/med_anxiete.png`,
    source: "Ebers 699",
    description: "« Si tu examines un homme dont le cœur bat fort, qui a peur sans raison, qui tremble et qui a des sueurs. » Le score d'anxiété SA du manuel : palpitations 0,25 ; tremblements 0,20 ; sueurs 0,15 ; peur intense 0,25 ; oppression 0,15.",
    exam: [
      { key: "palpitations", label: "Palpitations, le cœur bat très fort", dweight: 0.25 },
      { key: "tremblements", label: "Tremblements des mains, de la voix", dweight: 0.2 },
      { key: "sueurs", label: "Sueurs excessives", dweight: 0.15 },
      { key: "peur_intense", label: "Peur intense sans raison, sensation de mourir", dweight: 0.25 },
      { key: "oppression", label: "Poitrine serrée", dweight: 0.15 },
      { key: "insomnie", label: "Ne peut s'endormir à cause de ses pensées" },
    ],
    gravity: [
      { key: "crises_repetees", label: "Attaques répétées", weight: 0.3 },
      { key: "incapable_sortir", label: "Ne sort plus de chez lui", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-080",
    amulette: "ankh",
  },
  {
    key: "convulsions_febri",
    label: "Convulsions fébriles de l'enfant",
    kemit: "l'enfant tremble et a chaud",
    domain: "pediatrie",
    picto: `${P}/med_convulsions_enfant.png`,
    source: "Ebers 415–420",
    description: "« Si tu examines un enfant qui tremble, qui a chaud, dont les yeux se révulsent et qui écume. » Posologie pédiatrique : moitié de dose pour l'enfant.",
    exam: [
      { key: "fievre_elevee", label: "Fièvre élevée, plus de 39°" },
      { key: "convulsions", label: "Convulsions généralisées" },
      { key: "revulsion", label: "Révulsion oculaire, écume" },
      { key: "perte_brève", label: "Perte de connaissance brève" },
      { key: "somnolence", label: "Somnolence après la crise" },
    ],
    gravity: [
      { key: "crise_longue", label: "Crise de plus de 5 minutes ou répétée, pronostic incertain", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-056",
    amulette: "ankh",
  },
  {
    key: "diarrhee_nourrisson",
    label: "Diarrhée du nourrisson",
    kemit: "le ventre coule",
    domain: "pediatrie",
    picto: `${P}/med_nourrisson_soins.png`,
    source: "Ebers 425–430 ; 428",
    description: "« Si tu examines un enfant dont le ventre coule, qui maigrit et qui ne tète plus. » Posologie du nourrisson : quart de la dose adulte.",
    exam: [
      { key: "selles_frequentes", label: "Selles liquides fréquentes" },
      { key: "perte_poids", label: "Il maigrit, perte de poids" },
      { key: "refus_tetee", label: "Refus de tétée" },
      { key: "fievre", label: "Fièvre possible" },
      { key: "deshydratation", label: "Yeux creux, peau sèche, fontanelle déprimée" },
    ],
    gravity: [
      { key: "fontanelle", label: "Fontanelle déprimée, déshydratation grave", weight: 0.5 },
      { key: "refus_boire", label: "Refuse aussi de boire", weight: 0.5 },
      { key: "pas_amelioration", label: "Pas d'amélioration en 24 heures", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-057",
    amulette: "ankh",
  },
  {
    key: "eruptives",
    label: "Éruption fébrile de l'enfant",
    kemit: "la peau est couverte de boutons",
    domain: "pediatrie",
    picto: `${P}/med_eruptive.png`,
    source: "Ebers ; Hearst 435",
    description: "« Si tu examines un enfant dont la peau est couverte de boutons rouges, qui a chaud et qui tousse. » L'isolement des autres enfants est consigné par la source — la contagiosité est reconnue.",
    exam: [
      { key: "boutons", label: "Boutons rouges sur tout le corps" },
      { key: "toux_fievre", label: "Fièvre, toux et éruption, rougeole" },
      { key: "vesicules", label: "Vésicules à différents stades, varicelle" },
      { key: "langue_rouge", label: "Fièvre élevée, langue rouge rugueuse, scarlatine" },
      { key: "ganglions_retro", label: "Ganglions derrière les oreilles, rubéole" },
    ],
    gravity: [
      { key: "convulsions", label: "Convulsions", weight: 0.6 },
      { key: "somnolence_anormale", label: "Somnolence anormale, enfant éteint", weight: 0.5 },
      { key: "fievre_persistante", label: "Fièvre élevée persistante", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-058",
    amulette: "kheper",
  },
  {
    key: "hemorroides",
    label: "Hémorroïdes",
    kemit: "boules au toucher",
    domain: "proctologie",
    picto: `${P}/med_hemorroides.png`,
    source: "Ebers 450–458 ; 455",
    description: "« Si tu examines un homme qui a une douleur à l'anus en allant à la selle, qui sent des boules au toucher. »",
    exam: [
      { key: "saignement_rouge", label: "Sang rouge vif à la selle" },
      { key: "boules", label: "Boules senties au toucher, prolapsus" },
      { key: "tumefactions", label: "Tuméfactions visibles à la marge anale" },
      { key: "douleur_defecation", label: "Douleur exacerbée par la défécation" },
      { key: "thrombose", label: "Tuméfaction bleutée dure et douloureuse, thrombose" },
      { key: "prurit", label: "Démangeaisons de la marge" },
    ],
    gravity: [
      { key: "thrombose_g", label: "Thrombose bleutée très douloureuse", weight: 0.4 },
      { key: "saignement_abondant", label: "Saignement abondant à chaque selle", weight: 0.5 },
      { key: "fievre", label: "Fièvre", weight: 0.3 },
    ],
    baseline: "A1",
    fiche: "F-059",
    amulette: "ankh",
  },
  {
    key: "fistule_anale",
    label: "Fistule, abcès anal",
    kemit: "l'anus a un trou",
    domain: "proctologie",
    picto: `${P}/med_fistule.png`,
    source: "Ebers 460 ; 462",
    description: "« Si tu examines un homme dont l'anus a un trou qui coule du pus et du sang. »",
    exam: [
      { key: "ouverture", label: "Ouverture cutanée péri-anale" },
      { key: "ecoulement", label: "Écoulement purulent ou sérosanglant" },
      { key: "douleur_intermittente", label: "Douleur intermittente" },
      { key: "chaleur", label: "Réchauffement cutané local" },
      { key: "fievre_possible", label: "Fièvre possible" },
    ],
    gravity: [
      { key: "fievre", label: "Fièvre installée", weight: 0.4 },
      { key: "abces_chaud", label: "Gonflement chaud et très douloureux, abcès à drainer", weight: 0.5 },
    ],
    baseline: "A2",
    fiche: "F-061",
    amulette: "ankh",
  },
  {
    key: "fissure",
    label: "Fissure, prurit anal",
    kemit: "douleur à la selle",
    domain: "proctologie",
    picto: `${P}/med_pommade.png`,
    source: "Ebers 465",
    description: "La fissure se soigne par la pommade cicatrisante du papyrus et par la suppression de sa cause mécanique : l'effort de défécation.",
    exam: [
      { key: "douleur_brule", label: "Douleur brûlante à la selle" },
      { key: "stries_sang", label: "Stries de sang rouge sur les selles" },
      { key: "fissure_visible", label: "Fissure visible à la marge" },
      { key: "prurit", label: "Démangeaisons de la marge" },
      { key: "constipation", label: "Constipation associée" },
    ],
    gravity: [
      { key: "saignement_abondant", label: "Saignement abondant", weight: 0.4 },
    ],
    baseline: "A1",
    fiche: "F-062",
    amulette: "ankh",
  },
  {
    key: "morsure",
    label: "Morsure de serpent",
    kemit: "venin",
    domain: "toxicologie",
    picto: `${P}/med_morsure.png`,
    source: "Brooklyn (traitement des morsures)",
    description: "Le Papyrus Brooklyn classe les venins : neurotoxiques (cobra), hémotoxiques (vipères) et cytotoxiques. Les soins d'urgence précèdent le remède.",
    exam: [
      { key: "cobra", label: "Cobra identifié, venin neurotoxique" },
      { key: "vipere", label: "Vipère identifiée, venin hémotoxique, saignements", traitement: "Antihémorragique documenté du Brooklyn (fiche F-016) : gomme d'acacia, miel, natron — appliquer sur la morsure et boire 112 mL (1/4 hin)." },
      { key: "douleur_locale", label: "Douleur et gonflement au point de morsure" },
      { key: "saignement", label: "Saignement prolongé au point de morsure" },
      { key: "somnolence", label: "Somnolence, vision trouble" },
      { key: " especie_inconnue", label: "Serpent non identifié" },
    ],
    gravity: [
      { key: "neurotoxique", label: "Somnolence, vision double, membres mollets, venin neurotoxique", weight: 0.6 },
      { key: "saignement_incoercible", label: "Saignement incoercible, venin hémotoxique", weight: 0.6 },
      { key: "choc", label: "Abattement extrême, pouls filant", weight: 0.6 },
    ],
    baseline: "A2",
    fiche: "F-090",
    switch: { saignement_incoercible: "F-016" },
    geste: "Appliquez les soins d'urgence du Papyrus Brooklyn, dans l'ordre : rassurez le patient (l'anxiété aggrave l'envenimation), immobilisez le membre mordu, nettoyez à l'eau et au natron, incisez légèrement si le venin est coagulant, aspirez le venin (bouche ou ventouse), puis posez un pansement compressif.",
    amulette: "ouas",
  },
  {
    key: "scorpion",
    label: "Piqûre de scorpion",
    kemit: "piqûre",
    domain: "toxicologie",
    picto: `${P}/med_scorpion.png`,
    source: "Brooklyn (traitement antiscorpion)",
    description: "Le Papyrus Brooklyn classe les scorpions selon leur dangerosité et prescrit le remède correspondant : ail et oignon broyés au miel et à l'huile.",
    exam: [
      { key: "douleur_brule", label: "Douleur en brûlure au point de piqûre" },
      { key: "oedeme", label: "Œdème local" },
      { key: "hypersalivation", label: "Hypersalivation, larmoiement" },
      { key: "palpitations", label: "Palpitations, tension" },
      { key: "convulsions_enfant", label: "Convulsions chez l'enfant" },
      { key: "respiration", label: "Respiration difficile" },
    ],
    gravity: [
      { key: "convulsions_g", label: "Convulsions", weight: 0.6 },
      { key: "oedeme_pulmonaire", label: "Respiration très difficile, œdème pulmonaire", weight: 0.6 },
      { key: "palpitations_g", label: "Palpitations fortes et prolongées", weight: 0.4 },
    ],
    baseline: "A2",
    fiche: "F-063",
    amulette: "ouas",
  },
  {
    key: "intoxication",
    label: "Intoxication par plante vénéneuse",
    kemit: "poison",
    domain: "toxicologie",
    picto: `${P}/med_intoxication.png`,
    source: "Ebers (émétique)",
    description: "« La dose fait le poison, la préparation élimine la toxicité, l'identification précise de la plante est essentielle » — trois principes de la toxicologie kémite. L'émétique du papyrus ouvre la conduite à tenir.",
    exam: [
      { key: "ingestion_recente", label: "Ingestion récente d'une plante ou d'une substance" },
      { key: "plante_identifiee", label: "Plante identifiée, pavot, colchique, ricin cru, mandragore, if, jonquille" },
      { key: "nausees_vomissements", label: "Nausées et vomissements" },
      { key: "douleurs_abdominales", label: "Douleurs abdominales" },
      { key: "somnolence", label: "Somnolence, respiration lente" },
      { key: "battements_irreguliers", label: "Battements du cœur irréguliers" },
    ],
    gravity: [
      { key: "respiration_lente", label: "Respiration très lente, dépression respiratoire (pavot)", weight: 0.6 },
      { key: "battements_g", label: "Battements du cœur très irréguliers (colchique, if)", weight: 0.6 },
      { key: "grande_quantite", label: "Ingestion en grande quantité", weight: 0.4 },
    ],
    baseline: "A2",
    fiche: "F-064",
    amulette: "ouas",
  },

  /* ————— Chapitre 18 : chirurgie crânienne et urgences vitales ————— */
  {
    key: "plaie_cuir_velu",
    label: "Plaie du cuir chevelu, os intact (degré 1)",
    kemit: "plaie de la tête, os intact",
    domain: "neurochirurgie",
    picto: `${P}/med_plaie.png`,
    source: "Smith cas 1–2 ; chapitre 18",
    description: "Degré 1 des blessures crâniennes : la peau est ouverte, l'os est intact à la palpation, aucun enfoncement. La gravité dépend de l'atteinte du cerveau, non de la taille de la plaie : la surveillance des 48 heures décide.",
    exam: [
      { key: "saignement", label: "Saignement de la plaie du cuir chevelu" },
      { key: "os_intact", label: "Os intact à la palpation, pas d'enfoncement" },
      { key: "bords_rapprochables", label: "Plaie propre, bords rapprochables", traitement: "Nettoyage à l'eau bouillie refroidie, rapprochement des bords, pansement au miel et au lin, surveillance 48 heures (fiche F-091)." },
    ],
    gravity: [
      { key: "fievre", label: "Fièvre dans les heures qui suivent", weight: 0.3 },
      { key: "saignement_incoercible", label: "Saignement qui ne s'arrête pas sous la compression", weight: 0.4 },
      { key: "raideur_nuque", label: "Raideur de la nuque, mal de tête intense", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-091",
    geste: "Ne pas raser la plaie sans eau bouillie ; surveiller 48 heures (fièvre, raideur de nuque, somnolence, vomissements) : le moindre signe neurologique fait renvoyer.",
    amulette: "oudjat",
  },
  {
    key: "fracture_voute",
    label: "Fracture de la voûte sans dépression (degré 2)",
    kemit: "fissure de la boîte du crâne",
    domain: "neurochirurgie",
    picto: `${P}/med_cephalee.png`,
    source: "Smith cas 3–6 ; chapitre 18",
    description: "Degré 2 : l'os est fissuré mais les fragments ne s'enfoncent pas. Repos strict, tête surélevée, surveillance de la conscience, des pupilles, de la motricité, de la sensibilité et de la respiration.",
    exam: [
      { key: "choc_direct", label: "Choc direct sur le crâne consigné" },
      { key: "douleur_pression", label: "Douleur vive à la pression de la voûte, gonflement sans enfoncement" },
      { key: "conscience_preservee", label: "Patient éveillé, répond aux questions, pupilles égales", traitement: "Repos strict, tête surélevée, surveillance horaire des pupilles et de la respiration ; rien par la bouche si somnolence (fiche F-092)." },
    ],
    gravity: [
      { key: "somnolence", label: "Somnolence croissante, réveil difficile", weight: 0.4 },
      { key: "vomissements", label: "Vomissements répétés", weight: 0.3 },
      { key: "pupilles_inegales", label: "Pupilles inégales ou fixes", weight: 0.6 },
      { key: "ecoulement_clair", label: "Écoulement clair par le nez ou l'oreille (liquide céphalorachidien)", weight: 0.6 },
    ],
    baseline: "A2",
    fiche: "F-092",
    geste: "Installer demi-assis, tête tournée sur le côté en cas de vomissement ; ne rien donner à boire si le patient somnole ; noter l'heure du choc et l'état des pupilles pour le praticien.",
    amulette: "oudjat",
  },
  {
    key: "fracture_deprimee",
    label: "Fracture avec dépression ou plaie pénétrante (degrés 3 et 4)",
    kemit: "os enfoncé vers le cerveau",
    domain: "neurochirurgie",
    picto: `${P}/med_nerf.png`,
    source: "Smith cas 7–10 ; chapitre 18",
    description: "Degrés 3 et 4 : un fragment s'enfonce vers le cerveau, ou la plaie traverse l'os et les méninges. La table dit de ne pas traiter : urgence vitale, avis chirurgical, transport sans délai. Ne pas tenter une plaie pénétrante avec écoulement : l'intervention aggraverait le patient.",
    exam: [
      { key: "fragment_enfonce", label: "Fragment osseux enfoncé, palpable ou visible" },
      { key: "plaie_penetrante", label: "Plaie pénétrante : l'os et les méninges sont ouverts" },
      { key: "lcr", label: "Écoulement de liquide clair (céphalorachidien) par la plaie, le nez ou l'oreille" },
    ],
    gravity: [
      { key: "coma", label: "Patient comateux ou réactif seulement à la douleur", weight: 0.6 },
      { key: "pupilles_fixes", label: "Pupilles inégales ou fixes", weight: 0.6 },
      { key: "hemiplegie", label: "Paralysie d'un côté, perte de la parole", weight: 0.5 },
    ],
    baseline: "A3",
    fiche: "F-093",
    geste: "Règle ABC : libérer les voies aériennes, vérifier la respiration, comprimer les hémorragies ; position latérale de sécurité ; couvrir la plaie d'un linge propre sans toucher l'enfoncement ; transport sans délai.",
    amulette: "oudjat",
    abstention: "Degrés 3 et 4 : c'est une urgence vitale. Ne tentez pas de relever le fragment, n'introduisez rien dans la plaie, ne nettoyez pas en profondeur. La trépanation est un geste de chirurgie moderne (neurochirurgien, anesthésie, imagerie) : aucune pratique traditionnelle ne doit l'imiter. En cas de traumatisme crânien, l'urgence est le transport, pas l'intervention.",
  },
  {
    key: "urgence_vitale",
    label: "Blessé inconscient, urgence vitale (règle ABC)",
    kemit: "l'homme gît sans répondre",
    domain: "neurochirurgie",
    picto: `${P}/med_convulsions_enfant.png`,
    source: "Chapitre 18 (les urgences vitales)",
    description: "La règle ABC précède tout geste traditionnel. A — airway : libérer les voies aériennes, vérifier que la personne respire. B — breathing : regarder, écouter, sentir la respiration ; si elle est absente, commencer la ventilation. C — circulation : vérifier le pouls, comprimer les hémorragies, surélever les jambes.",
    exam: [
      { key: "inconscient", label: "Patient inconscient, ne répond pas à l'appel ni à la douleur" },
      { key: "voitures_aeriennes", label: "Voies aériennes libres ou à libérer (dentier, sang, vomissement)", traitement: "Dégager les voies aériennes, position latérale de sécurité, ventilation au besoin ; ne rien introduire dans la bouche (fiche F-093)." },
      { key: "hemorragie", label: "Hémorragie externe à comprimer" },
    ],
    gravity: [
      { key: "respiration_absente", label: "Respiration absente ou agonique", weight: 0.6 },
      { key: "pas_de_pouls", label: "Pouls non perçu", weight: 0.6 },
      { key: "hemorragie_abondante", label: "Hémorragie abondante, peau froide, lèvres pâles", weight: 0.5 },
    ],
    baseline: "A3",
    fiche: "F-093",
    geste: "Appeler à l'aide ; ABC ; position latérale de sécurité si le patient respire ; comprimer toute hémorragie ; couvrir, ne pas donner à boire ; transport.",
    amulette: "ankh",
    abstention: "C'est une urgence vitale : la règle ABC précède tout geste traditionnel. Dégagez les voies aériennes, appelez à l'aide, comprimez l'hémorragie, mettez en position latérale de sécurité, puis transportez. Les plantes, les prières et les gestes traditionnels viennent après, jamais avant.",
  },
  /* ————— Chapitre 27 : médecine vétérinaire et Héka ————— */
  {
    key: "betail_fievre",
    label: "Bétail fiévreux qui ne mange pas",
    kemit: "la bête ne mange pas",
    domain: "veterinaire",
    picto: `${P}/reve_betail.png`,
    source: "Kahun (traités vétérinaires) ; chapitre 27",
    description: "Le Papyrus Kahun décrit les maladies des bovins, des ovins, des caprins et des équidés. Une bête qui ne mange pas, qui ne se lève pas, qui a une fièvre élevée ou qui avorte demande un avis : isolement, soins, alimentation, plantes, pansements, vaccination.",
    exam: [
      { key: "isolement", label: "Bête isolée du troupeau, eau et ombre à disposition" },
      { key: "refus_manger", label: "Refus de manger, abattement, tête basse" },
      { key: "fievre_bete", label: "Fièvre, museau chaud et sec, respiration rapide", traitement: "Boisson aromatisée à l'ail et au natron, fourrage frais, repos à l'ombre (fiche F-094)." },
    ],
    gravity: [
      { key: "avortement", label: "Avortement ou misère chez la vache", weight: 0.6 },
      { key: "ne_se_leve_pas", label: "La bête ne se lève plus", weight: 0.6 },
      { key: "diarrhee_sang", label: "Diarrhée sanglante, fièvre très élevée (peste bovine, péripneumonie)", weight: 0.6 },
    ],
    baseline: "A1",
    fiche: "F-094",
    geste: "Isolement immédiat ; laver mains et bottes entre les animaux ; signaler les cas au vétérinaire ; vérifier la vaccination du troupeau.",
    amulette: "kheper",
  },
  {
    key: "betail_plaie",
    label: "Plaie ou abcès du bétail",
    kemit: "plaie de la bête",
    domain: "veterinaire",
    picto: `${P}/med_plaie_infectee.png`,
    source: "Kahun ; chapitre 27",
    description: "Plaies, fractures et abcès figurent parmi les maladies courantes du bétail : tondre, laver au natron, panser au miel, surveiller ; l'abcès fluctuant et les abcès multiples demandent le vétérinaire.",
    exam: [
      { key: "plaie_bete", label: "Plaie ou abcès constaté sur la bête" },
      { key: "pus", label: "Écoulement de pus, chaleur, douleur à la pression", traitement: "Tondre autour, laver au natron dissous, rincer, panser au miel et à la myrrhe (fiche F-095)." },
    ],
    gravity: [
      { key: "fievre_bete", label: "Fièvre, refus de manger", weight: 0.3 },
      { key: "boiterie", label: "Boiterie, refus de se déplacer", weight: 0.3 },
      { key: "abcès_multiples", label: "Ganglions enflés, abcès multiples, maigreur", weight: 0.5 },
    ],
    baseline: "A1",
    fiche: "F-095",
    geste: "Contenir la bête sans cruauté (licol, aide) ; porter des gants ; ne pas inciser un abcès fluctuant sans le vétérinaire.",
    amulette: "kheper",
  },
  {
    key: "cheval_sabot",
    label: "Cheval ou âne : blessure du sabot, boiterie",
    kemit: "la bête boite",
    domain: "veterinaire",
    picto: `${P}/med_osteo.png`,
    source: "Chapitre 27",
    description: "Chevaux et ânes sont des animaux de travail : leur médecine comporte la ferrure, les pansements, les vermifuges et les soins des plaies et des sabots.",
    exam: [
      { key: "boiterie", label: "Boiterie constatée, appui diminué" },
      { key: "sabot", label: "Blessure, corps étranger superficiel ou infection du sabot", traitement: "Nettoyer le sabot, bain de natron tiède, sécher, miel puis cataplasme d'argile, bandage (fiche F-096)." },
    ],
    gravity: [
      { key: "fievre_bete", label: "Fièvre, abattement", weight: 0.3 },
      { key: "jambe_gonflee", label: "Jambe enflée, chaude, douleur forte", weight: 0.5 },
    ],
    baseline: "A1",
    fiche: "F-096",
    geste: "Contenir l'animal, lever le pied avec précaution ; vérifier la ferrure avec le maréchal-ferrant ; ne pas bander trop serré.",
    amulette: "ouas",
  },
];

/* Le rang du verdict : A1 favorable, A2 incertain, A3 défavorable. */
const VERDICT_RANK: Record<string, number> = { A1: 0, A2: 1, A3: 2 };

export type MedCaseRead = {
  cas: MedCase;
  domainLabel: string;
  examConsignes: MedExamItem[];
  gravityConsignes: MedGravityItem[];
  score: number;
  dScore: number | null;
  verdict: MedVerdict;
  incertain: boolean;
  fiches: MedFiche[];
  variantes: string[];
};

/** ME-2 (chapitre 3 et 27) : le verdict se lit dans la table des cas.
 * Score de gravité G = Σ w·σ (modèle du chapitre 4) ; verdict par seuils
 * G < 0,3 favorable, 0,3 ≤ G < 0,6 incertain, G ≥ 0,6 défavorable ; le
 * verdict de base documenté du cas s'applique s'il est plus sévère. */
export function verdictPourCas(
  cas: MedCase,
  gravityKeys: string[],
  examCount: number,
): { verdict: MedVerdict; score: number; incertain: boolean } {
  const gravityConsignes = cas.gravity.filter((item) => gravityKeys.includes(`${cas.key}:${item.key}`));
  const score = Math.min(
    1,
    gravityConsignes.reduce((sum, item) => sum + item.weight, 0),
  );
  if (examCount === 0) {
    return { verdict: MED_VERDICTS[2], score, incertain: true };
  }
  const parScore = score < 0.3 ? "A1" : score < 0.6 ? "A2" : "A3";
  const key = VERDICT_RANK[cas.baseline] >= VERDICT_RANK[parScore] ? cas.baseline : parScore;
  const verdict = MED_VERDICTS.find((item) => item.key === key) ?? MED_VERDICTS[0];
  return { verdict, score, incertain: false };
}

export type MedReading = {
  cases: MedCaseRead[];
  general: MedExamItem[];
  saison: MedSaison | null;
  posologie: MedPosologie | null;
  motif: string;
  affections: string[];
  verdictGlobal: MedVerdict;
  fiches: MedFiche[];
  /** Pharmacopée naturelle assortie aux domaines lus (Éducation médicinale) :
   * les plantes du corpus pharaonique portent la marque, les autres relèvent
   * des traditions européennes et ouest-africaines. Complément — jamais un
   * diagnostic. */
  pharmacopee: PhPlante[];
  pharmacopeeSource: string;
  /** Éléments des fiches prescrites déconseillés pour la posologie (grossesse, allaitement). */
  alertesPosologie: string[];
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

export type MedInput = {
  caseKeys: string[];
  exams: string[];
  gravities: string[];
  general: string[];
  saison?: string;
  posologie?: string;
  motif?: string;
};

/* ME-6 : le verdict dit en langage clair, sans score — l'indice de gravité
 * reste calculé (structure du résultat) mais ne paraît pas dans le texte. */
function verdictDit(key: "A1" | "A2" | "A3"): string {
  return key === "A1"
    ? "Le verdict est favorable : le traitement peut être entrepris."
    : key === "A2"
      ? "Le verdict est incertain : il faut traiter avec réserve et surveiller de près."
      : "Le verdict est défavorable : il ne faut pas entreprendre le traitement et il faut renvoyer au praticien responsable.";
}

/* Un libellé d'alerte se lit « Myrrhe : stimulant utérin, à éviter » ; dans une
 * phrase, on l'écrit « Myrrhe (stimulant utérin, à éviter) ». */
function alerteDite(alerte: string): string {
  const i = alerte.indexOf(" : ");
  return i > 0 ? `${alerte.slice(0, i)} (${alerte.slice(i + 3)})` : alerte;
}

/* La durée d'une fiche, dite en phrase complète — « pendant 7 jours »,
 * « selon l'évolution », ou la conduite d'urgence. */
function dureePhrase(duree: string): string {
  const bas = duree.charAt(0).toLocaleLowerCase("fr") + duree.slice(1);
  if (/urgence/i.test(duree)) {
    const suite = duree.replace(/^urgence\s*[—–-]\s*/i, "").trim();
    if (/praticien/i.test(suite)) return "C'est une urgence : adressez la personne au praticien.";
    if (/transport/i.test(suite)) return "C'est une urgence : le transport se fait sans délai.";
    return `C'est une urgence : ${suite}.`;
  }
  if (/^[\d]/.test(duree) || /^le temps/i.test(duree)) return `Poursuivez ce traitement pendant ${bas}.`;
  return `Poursuivez ce traitement ${bas}.`;
}

/** Lecture médicale par l'oracle : examen adapté consigné, verdict lu dans
 * la table des cas, formulaire thérapeutique et volet rituel (ME-1 à ME-6). */
export function readMedicométrie(input: MedInput): MedReading {
  const cases = MED_CASES.filter((cas) => input.caseKeys.includes(cas.key));
  const general = MED_GENERAL_EXAM.filter((item) => input.general.includes(item.key));
  const saison = MED_SAISONS.find((item) => item.key === input.saison) ?? null;
  const posologie = MED_POSOLOGIES.find((item) => item.key === input.posologie) ?? MED_POSOLOGIES[0];

  const reads: MedCaseRead[] = cases.map((cas) => {
    const examConsignes = cas.exam.filter((item) => input.exams.includes(`${cas.key}:${item.key}`));
    const { verdict, score, incertain } = verdictPourCas(
      cas,
      input.gravities,
      examConsignes.length,
    );
    const gravityConsignes = cas.gravity.filter((item) =>
      input.gravities.includes(`${cas.key}:${item.key}`),
    );
    const codeFiche =
      cas.switch &&
      gravityConsignes.find((item) => cas.switch && cas.switch[item.key]) &&
      cas.switch[gravityConsignes.find((item) => cas.switch && cas.switch[item.key])!.key]
        ? cas.switch[gravityConsignes.find((item) => cas.switch && cas.switch[item.key])!.key]
        : cas.fiche;
    const variantes =
      verdict.key === "A3"
        ? []
        : examConsignes
            .filter((item) => item.traitement)
            .map((item) => item.traitement as string);
    const dScore = examConsignes.some((item) => typeof item.dweight === "number")
      ? examConsignes.reduce((sum, item) => sum + (item.dweight ?? 0), 0)
      : null;
    /* Garde-fou ME-2 : un cas sans signe consigné est INCONNU — aucune fiche
       n'est déduite, l'automate ne devine jamais. Verdict défavorable (A3) :
       la table dit de ne pas traiter — le remède n'est pas affiché ni prescrit. */
    const fiches =
      !incertain && verdict.key !== "A3" && MED_FICHES[codeFiche] ? [MED_FICHES[codeFiche]] : [];
    return {
      cas,
      domainLabel: MED_DOMAINS.find((domain) => domain.key === cas.domain)?.label ?? cas.domain,
      examConsignes,
      gravityConsignes,
      score,
      dScore,
      verdict,
      incertain,
      fiches,
      variantes,
    };
  });

  const affections = reads.map((read) => read.cas.label);
  const verdictGlobal = reads.reduce<MedVerdict>((worst, read) => {
    if (read.incertain) return worst;
    return VERDICT_RANK[read.verdict.key] > VERDICT_RANK[worst.key] ? read.verdict : worst;
  }, MED_VERDICTS[0]);
  const incertains = reads.filter((read) => read.incertain);
  const fiches = Array.from(
    new Map(reads.flatMap((read) => read.fiches).map((fiche) => [fiche.code, fiche])).values(),
  );

  /* Complément ciblé : le remède le plus efficace se complète au plus direct —
     d'abord les plantes du corpus pharaonique attachées aux fiches prescrites,
     puis celles des domaines lus ; deux plantes au plus. Aucun cas lu → aucune
     plante. */
  const pharmacopee =
    verdictGlobal.key === "A3"
      ? []
      : pharmacopeeCiblee(
          fiches.map((fiche) => fiche.code),
          reads.map((read) => read.cas.domain),
        );

  /* Posologie à risque (grossesse, allaitement) : les éléments déconseillés
     des fiches prescrites sont nommés — la décision reste au praticien. */
  const alertes = alertesPosologie(posologie.key, fiches);

  /* Le diagnostic se lit dans la table des cas et le verdict se calcule au
     score consigné : la lecture rend les réponses pour les cas examinés. */
  const diagnosticParts: string[] = [
    reads.length
      ? `Les affections identifiées par l'examen sont les suivantes : ${affections.map((affection) => `« ${affection} »`).join(", ")}.`
      : "Aucun cas n'a été coché : aucune affection ne peut être identifiée. Reprenez l'examen adapté.",
  ];
  for (const read of reads) {
    const signes = read.examConsignes.map((item) => `« ${item.label} »`).join(", ");
    diagnosticParts.push(
      signes
        ? `Pour « ${read.cas.label} », l'examen a relevé les signes suivants : ${signes}.`
        : `Pour « ${read.cas.label} », aucun signe n'a été relevé.`,
    );
    if (read.incertain) {
      diagnosticParts.push(
        "Sans signe relevé, le verdict reste indécidable pour ce cas. Reprenez l'examen adapté.",
      );
    } else {
      diagnosticParts.push(`${verdictDit(read.verdict.key)} ${read.verdict.formule}`);
      if (read.dScore !== null) {
        diagnosticParts.push(
          read.dScore >= 1
            ? "Les signes relevés confirment ce diagnostic."
            : "Les signes relevés ne confirment pas encore ce diagnostic.",
        );
      }
    }
  }
  if (general.length)
    diagnosticParts.push(
      `L'examen général a relevé les signes suivants : ${general.map((item) => `« ${item.label} »`).join(", ")}.`,
    );
  if (saison) {
    const [nomSaison, sousSaison] = saison.label.split(" — ");
    diagnosticParts.push(
      `La saison en cours est ${nomSaison}${sousSaison ? `, ${sousSaison}` : ""}. Les affections qu'elle porte surtout sont les suivantes : ${saison.note}.`,
    );
  }

  /* Prescription : volet physique (remèdes et gestes) puis volet rituel —
     les deux plans agissent en même temps. */
  const prescriptionParts: string[] = [];
  if (fiches.length) {
    for (const fiche of fiches) {
      prescriptionParts.push(
        `Pour « ${fiche.indication} », la fiche ${fiche.code} donne la préparation suivante. Elle comprend les éléments suivants. ${fiche.composition.charAt(0).toLocaleUpperCase("fr") + fiche.composition.slice(1)}. Voici comment la préparer. ${fiche.preparation} Voici comment l'utiliser : ${fiche.administration} ${dureePhrase(fiche.duree)}${fiche.precautions ? ` Précautions à respecter : ${fiche.precautions}` : ""}`,
      );
    }
    if (pharmacopee.length) {
      prescriptionParts.push(
        `Complément ciblé du remède. ${pharmacopee
          .map((plante) => `Pour ${plante.nom}, voici l'essentiel. ${plante.retenir}`)
          .join(" ")}`,
      );
    }
    if (posologie.key !== "adulte") {
      prescriptionParts.push(
        posologie.key === "enfant"
          ? "Pour un enfant, la posologie est diminuée de moitié par rapport à la dose de l'adulte : c'est la règle pédiatrique appliquée systématiquement."
          : posologie.key === "nourrisson"
            ? "Pour un nourrisson, la posologie est réduite au quart de la dose de l'adulte : c'est la règle pédiatrique appliquée systématiquement."
            : posologie.key === "grossesse"
              ? "La posologie est adaptée à la grossesse : les éléments du remède déconseillés pendant la grossesse sont signalés ci-dessous."
              : "La posologie est adaptée à l'allaitement : les éléments du remède déconseillés pendant l'allaitement sont signalés ci-dessous.",
      );
    }
    if (alertes.length) {
      prescriptionParts.push(
        `Précaution particulière${posologie.key === "grossesse" ? " pendant la grossesse" : " pendant l'allaitement"} : ${alertes.map(alerteDite).join(", ")}. Ne dispensez pas ces éléments sans l'avis du praticien responsable.`,
      );
    }
  } else if (reads.length) {
    prescriptionParts.push(
      "Aucune prescription ne peut être déduite : les signes de l'examen adapté ne sont pas encore relevés.",
    );
  }
  for (const read of reads) {
    if (read.variantes.length) {
      prescriptionParts.push(
        `Voici les traitements propres aux formes relevées de « ${read.cas.label} ». ${read.variantes.join(" ")}`,
      );
    }
    if (read.cas.geste) {
      prescriptionParts.push(
        `Pour « ${read.cas.label} », voici le geste à faire. ${capPhrase(read.cas.geste)}`,
      );
    }
    if (read.cas.abstention) {
      prescriptionParts.push(
        `Pour « ${read.cas.label} », il faut s'abstenir. ${capPhrase(read.cas.abstention)}`,
      );
    }
    if (read.verdict.key === "A3" && !read.incertain && !read.cas.abstention) {
      prescriptionParts.push(
        `Pour « ${read.cas.label} », le verdict est défavorable : n'entreprenez pas le traitement. Informez le patient et sa famille, et renvoyez-les au praticien responsable.`,
      );
    }
  }
  /* Le cas le plus sévère (verdict le plus lourd) conduit le rite : son
     amulette et son incantation sont retenues — jamais le premier cas coché. */
  const casDirecteur =
    reads
      .filter((read) => !read.incertain)
      .sort((a, b) => VERDICT_RANK[b.verdict.key] - VERDICT_RANK[a.verdict.key])[0] ?? reads[0];
  const amulette = casDirecteur ? casDirecteur.cas.amulette : "ankh";
  const amuletteDef = MED_AMULETTES[amulette] ?? MED_AMULETTES.ankh;
  const incantation = casDirecteur ? casDirecteur.cas.incantation ?? MED_INCANTATION_REMEDE : MED_INCANTATION_REMEDE;
  if (reads.some((read) => !read.incertain)) {
    prescriptionParts.push(
      "Le rite accompagne le remède, dans cet ordre. Purifiez le soignant et le patient par le bain et le natron. Pendant la préparation du remède, récitez : " +
        incantation +
        " Donnez ensuite le remède. Faites une offrande d'encens et d'eau versée. Enfin, portez en protection l'amulette " +
        amuletteDef.label.replace(/\s*\([^)]*\)\s*$/, "") +
        " en " +
        amuletteDef.matiere.replace(", ", " ou ") +
        ". Elle apporte " +
        amuletteDef.fonction.split(", ").join(" et ") +
        ".",
    );
  }
  if (incertains.length) {
    prescriptionParts.push(
      "Pour les cas sans signe relevé, aucun remède ni rite ne peut être déduit. Reprenez l'examen adapté.",
    );
  }
  if (verdictGlobal.key === "A3" && !incertains.length) {
    prescriptionParts.push(
      "Le verdict dominant est défavorable : n'entreprenez pas le traitement jugé vain. Informez le patient et renvoyez-le au praticien responsable.",
    );
  }

  /* Conseil propre au patient : les affections relevées chez LUI, la durée de
     SON traitement, SA posologie, SA saison et les garde-fous — le verdict ne
     se répète pas (il se lit au diagnostic et dans la prescription). */
  const conseilParts: string[] = [];
  if (!reads.some((read) => !read.incertain)) {
    conseilParts.push(
      "Aucun verdict ne peut être lu : relevez les signes de l'examen adapté avant de conduire le traitement.",
    );
  } else {
    const casRefuses = reads.filter((read) => !read.incertain && read.verdict.key === "A3");
    if (casRefuses.length) {
      conseilParts.push(
        `Pour ${casRefuses.map((read) => `« ${read.cas.label} »`).join(" et ")}, le traitement jugé vain ne se commence pas : dites-le au patient et à sa famille avec des mots simples, et gardez la porte ouverte. Un cas relu plus tard avec de nouveaux signes peut changer de verdict.`,
      );
    }
    if (verdictGlobal.key === "A2") {
      conseilParts.push(
        "Le verdict reste sous réserve : conduisez avec prudence, surveillez de près, et au moindre signe nouveau reprenez l'examen avant de prolonger quoi que ce soit.",
      );
    }
    if (fiches.length) {
      const durees = fiches
        .map((fiche) => fiche.duree)
        .filter(Boolean)
        .map((duree) => {
          if (/urgence/i.test(duree)) return "en urgence, sans attendre";
          return duree.charAt(0).toLocaleLowerCase("fr") + duree.slice(1).replace(/\s*[—–]\s*/g, " ");
        })
        .join(", ");
      conseilParts.push(
        `Le traitement de ${affections.map((affection) => `« ${affection} »`).join(" et ")} se mène jusqu'au bout de la durée indiquée${durees ? `, ${durees},` : ""} même si l'amélioration vient vite : un traitement coupé tôt laisse la charge revenir. Chaque jour, notez sur la fiche du malade ce qui change : douleur, sommeil, appétit, fièvre.`,
      );
    } else if (!casRefuses.length && verdictGlobal.key !== "A2") {
      conseilParts.push(
        "Conduisez avec réserve et surveillez de près : si les signes s'aggravent, reprenez l'examen. Le traitement ne se prolonge pas à l'aveugle.",
      );
    }
    if (posologie.key !== "adulte") {
      conseilParts.push(
        posologie.key === "enfant"
          ? "La posologie d'un enfant est diminuée de moitié par rapport à la dose de l'adulte. N'appliquez jamais la dose de l'adulte à un corps plus petit."
          : posologie.key === "nourrisson"
            ? "La posologie d'un nourrisson est réduite au quart de la dose de l'adulte. N'appliquez jamais la dose de l'adulte à un corps plus petit."
            : posologie.key === "grossesse"
              ? "Pendant la grossesse, les éléments du remède déconseillés sont signalés : ne les dispensez pas sans l'avis du praticien responsable."
              : "Pendant l'allaitement, les éléments du remède déconseillés sont signalés : ne les dispensez pas sans l'avis du praticien responsable.",
      );
    }
    if (alertes.length) {
      conseilParts.push(
        `${posologie.key === "grossesse" ? "Pendant la grossesse" : "Pendant l'allaitement"}, certains éléments de ce remède demandent précaution : ${alertes.map(alerteDite).join(", ")}. Ne les dispensez pas sans l'avis du praticien responsable.`,
      );
    }
    if (saison) {
      const [nomSaison, sousSaison] = saison.label.split(" — ");
      conseilParts.push(
        `La saison du moment est ${nomSaison}${sousSaison ? `, ${sousSaison}` : ""}. Les affections qu'elle porte surtout sont les suivantes : ${saison.note}.`,
      );
    }
    conseilParts.push(
      "Au premier signe qui s'aggrave (fièvre qui monte, douleur qui s'accroît, force qui baisse), renvoyez sans délai à l'agent de santé : le remède sert ce qui est bénin, il ne remplace ni le praticien ni la santé publique.",
    );
  }

  return {
    cases: reads,
    general,
    saison,
    posologie,
    motif: input.motif ?? "",
    affections,
    verdictGlobal,
    fiches,
    pharmacopee,
    pharmacopeeSource: pharmacopee.length ? PHARMACOPEE_SOURCE : "",
    alertesPosologie: alertes,
    diagnostic: diagnosticParts.join(" "),
    prescription: prescriptionParts.join(" "),
    conseil: conseilParts.join(" "),
    source: MEDICOMETRIE_SOURCE,
  };
}


/* Matière médicale illustrée — une image par ingrédient prescrit
 * (public/img/ing). Le nom kémite est conservé entre parenthèses. */
export type MedIngredient = { key: string; label: string; picto: string };

export const MED_INGREDIENTS: Record<string, MedIngredient> = {
  miel: { key: "miel", label: "Miel (bit)", picto: "/img/ing/miel.png" },
  ricin: { key: "ricin", label: "Huile de ricin (djam)", picto: "/img/ing/ricin.png" },
  grenade: { key: "grenade", label: "Grenade (nehmet)", picto: "/img/ing/grenade.png" },
  aloe: { key: "aloe", label: "Aloès", picto: "/img/ing/aloe.png" },
  encens: { key: "encens", label: "Encens (senetjer)", picto: "/img/ing/encens.png" },
  myrrhe: { key: "myrrhe", label: "Myrrhe (bity)", picto: "/img/ing/myrrhe.png" },
  menthe: { key: "menthe", label: "Menthe (menout)", picto: "/img/ing/menthe.png" },
  cumin: { key: "cumin", label: "Cumin (tepnen)", picto: "/img/ing/cumin.png" },
  coriandre: { key: "coriandre", label: "Coriandre", picto: "/img/ing/coriandre.png" },
  natron: { key: "natron", label: "Natron (netjery)", picto: "/img/ing/natron.png" },
  biere: { key: "biere", label: "Bière (henequet)", picto: "/img/ing/biere.png" },
  ail: { key: "ail", label: "Ail (hedj)", picto: "/img/ing/ail.png" },
  oignon: { key: "oignon", label: "Oignon (hedj)", picto: "/img/ing/oignon.png" },
  soufre: { key: "soufre", label: "Soufre (setjer)", picto: "/img/ing/soufre.png" },
  argile: { key: "argile", label: "Argile (seth)", picto: "/img/ing/argile.png" },
  acacia: { key: "acacia", label: "Gomme d'acacia (senout)", picto: "/img/ing/acacia.png" },
  saule: { key: "saule", label: "Feuilles de saule (art)", picto: "/img/ing/saule.png" },
  genievre: { key: "genievre", label: "Baies de genièvre", picto: "/img/ing/genievre.png" },
  reglisse: { key: "reglisse", label: "Réglisse (sous)", picto: "/img/ing/reglisse.png" },
  lotus: { key: "lotus", label: "Lotus (seshen)", picto: "/img/ing/lotus.png" },
  fenugrec: { key: "fenugrec", label: "Fenugrec (hemayt)", picto: "/img/ing/fenugrec.png" },
  moringa: { key: "moringa", label: "Huile de moringa (bag)", picto: "/img/ing/moringa.png" },
  cuivre: { key: "cuivre", label: "Sulfate de cuivre (hesmen)", picto: "/img/ing/cuivre.png" },
  cire: { key: "cire", label: "Cire d'abeille", picto: "/img/ing/cire.png" },
  graisse: { key: "graisse", label: "Graisse animale (merhet)", picto: "/img/ing/graisse.png" },
  farine_orge: { key: "farine_orge", label: "Farine d'orge", picto: "/img/ing/farine_orge.png" },
  farine_bled: { key: "farine_bled", label: "Farine de blé (bout)", picto: "/img/ing/farine_bled.png" },
  vinaigre: { key: "vinaigre", label: "Vinaigre (shedeh)", picto: "/img/ing/vinaigre.png" },
  pavot: { key: "pavot", label: "Pavot (shepen)", picto: "/img/ing/pavot.png" },
  eau: { key: "eau", label: "Eau (mou)", picto: "" },
  sel: { key: "sel", label: "Sel marin (hedj)", picto: "/img/ing/sel.png" },
  absinthe: { key: "absinthe", label: "Absinthe (Artemisia)", picto: "/img/ing/absinthe.png" },
  resine: { key: "resine", label: "Résine de térébinthe", picto: "/img/ing/resine.png" },
  olive: { key: "olive", label: "Huile d'olive (djet)", picto: "/img/ing/olive.png" },
};


export const MEDICOMETRIE_SOURCE =
  "Médicométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026.";
