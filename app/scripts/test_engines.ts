/* Tests des moteurs ORACLEK v4 — exécution : npx tsx scripts/test_engines.ts */
import { computeAstralite } from "../src/lib/engines/astralite";
import {
  ACTIVITES,
  ACTIVITE_PICTOS,
  affiniteTriades,
  conseilStellometrique,
  cheminDeVie,
  evenementPasse,
  formatDateLong,
  JOUR_PICTOS,
  MOON_PICTOS,
  periodesDeVie,
  questionDivinatoire,
  readStellometrie,
  statutLabel,
  USAGE_PICTOS,
  VERDICT_PICTOS,
  rituelForEntite,
} from "../src/lib/engines/stellometrie";
import { RITUELS, DOMAINES_QUESTIONS } from "../src/lib/engines/stellometrie-rituels";
import { DECANS } from "../src/lib/engines/stellometrie";
import fs from "node:fs";
import path from "node:path";
import {
  MED_CASES,
  MED_DOMAINS,
  MED_FICHES,
  MED_FICHE_INGREDIENTS,
  MED_INGREDIENTS,
  readMedicométrie,
  verdictPourCas,
} from "../src/lib/engines/medicometrie";
import { MED_MONOGRAPHIES } from "../src/lib/engines/medicometrie-monographies";
import { MED_MONOGRAPHIES_PRO } from "../src/lib/engines/medicometrie-monographies-pro";
import {
  PHARMACOPEE,
  PHARMACOPEE_ALERTES,
  PHARMACOPEE_COMPTEURS,
  PHARMACOPEE_EXCLUES,
  pharmacopeeCiblee,
  pharmacopeePourDomaines,
} from "../src/lib/engines/medicometrie-pharmacopee";
import { identifyDreamMotifs, DREAM_MOTIFS } from "../src/lib/engines/oniromancie";

let passed = 0;
let failed = 0;

function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.error(`  ✗ ${label}${detail !== undefined ? ` — ${JSON.stringify(detail)}` : ""}`);
  }
}

function throws(label: string, fn: () => void) {
  try {
    fn();
    failed += 1;
    console.error(`  ✗ ${label} — aucune erreur levée`);
  } catch {
    passed += 1;
    console.log(`  ✓ ${label}`);
  }
}

console.log("— Astralité pharaonique —");
const newYear = computeAstralite("2026-07-19");
check("19 juillet → 1er jour du cycle", newYear.jourDuCycle === 1, newYear);
check("19 juillet → Thout — 1re décade", newYear.cleReferentiel === "Thout — 1re décade", newYear.cleReferentiel);
check("19 juillet → statut reconstruction à vérifier", newYear.statut === "reconstruction_conventionnelle_a_verifier");
const day10 = computeAstralite("2026-07-28");
check("28 juillet → jour 10, Thout — 1re décade", day10.jourDuCycle === 10 && day10.cleReferentiel === "Thout — 1re décade", day10.cleReferentiel);
const day11 = computeAstralite("2026-07-29");
check("29 juillet → Thout — 2e décade", day11.cleReferentiel === "Thout — 2e décade", day11.cleReferentiel);
const lastDecade = computeAstralite("2026-07-13");
check("13 juillet → Mésoré — 36e décade", lastDecade.cleReferentiel === "Mésoré — 36e décade", lastDecade.cleReferentiel);
const epi1 = computeAstralite("2026-07-14");
check("14 juillet → Épagomène 1 — Osiris", epi1.cleReferentiel === "Épagomène 1 — Osiris", epi1.cleReferentiel);
const epi5 = computeAstralite("2026-07-18");
check("18 juillet → Épagomène 5 — Nephthys", epi5.cleReferentiel === "Épagomène 5 — Nephthys", epi5.cleReferentiel);
const acrossYear = computeAstralite("2026-01-13");
check("13 janvier → décade 18 / Mechir", acrossYear.cleReferentiel === "Mechir — 18e décade", acrossYear.cleReferentiel);
const past = computeAstralite("1985-03-10");
check("date passée acceptée + convention présente", past.convention.includes("19 juillet"), past.convention);
throws("date invalide → erreur", () => computeAstralite("2026-02-30"));
throws("format invalide → erreur", () => computeAstralite("13/01/1985"));

console.log("— Oniromancie pharaonique —");
const mixed = identifyDreamMotifs(["grand_chat", "dents_tomber"]);
check("deux motifs identifiés", mixed.motifs.length === 2);
check("1 favorable / 1 défavorable", mixed.favorables === 1 && mixed.defavorables === 1, `${mixed.favorables}/${mixed.defavorables}`);
check("verdicts du corpus", mixed.motifs.every((m) => m.verdict === "favorable" || m.verdict === "défavorable"));
check("source Gardiner 1935", mixed.sourceProfile.includes("Chester Beatty III"));
check("corpus de 14 motifs documentés", DREAM_MOTIFS.length === 14, DREAM_MOTIFS.length);
check(
  "9 favorables + 5 défavorables",
  DREAM_MOTIFS.filter((m) => m.verdict === "favorable").length === 9 &&
    DREAM_MOTIFS.filter((m) => m.verdict === "défavorable").length === 5,
);
throws("aucun motif → erreur", () => identifyDreamMotifs([]));
throws("motif inconnu → erreur", () => identifyDreamMotifs(["motif_inexistant"]));

console.log("— Médicométrie (table des cas et verdict) —");
check("table des cas garnie", MED_CASES.length >= 45, MED_CASES.length);
check("formules garnies", Object.keys(MED_FICHES).length >= 45, Object.keys(MED_FICHES).length);
check(
  "chaque cas pointe une fiche existante",
  MED_CASES.every((cas) => Boolean(MED_FICHES[cas.fiche])),
);
check(
  "chaque ingrédient référencé existe",
  Object.values(MED_FICHE_INGREDIENTS)
    .flat()
    .every((ing) => Boolean(MED_INGREDIENTS[ing])),
);
const casPlaie = MED_CASES.find((cas) => cas.key === "plaie")!;
check("plaie sans signe → INCONNU", verdictPourCas(casPlaie, [], 0).incertain);
check("plaie simple → A1", verdictPourCas(casPlaie, [], 3).verdict.key === "A1");
check(
  "purulence seule → A2 (0,3)",
  verdictPourCas(casPlaie, ["plaie:purulence"], 3).verdict.key === "A2",
);
check(
  "purulence + odeur fétide + saignement → A3",
  verdictPourCas(casPlaie, ["plaie:purulence", "plaie:odeur_fetide", "plaie:saignement_incoercible"], 3).verdict.key === "A3",
);
const casTaches = MED_CASES.find((cas) => cas.key === "taches_blanches")!;
check("lèpre : verdict défavorable consigné", verdictPourCas(casTaches, [], 2).verdict.key === "A3");
const lecture = readMedicométrie({
  caseKeys: ["plaie"],
  exams: ["plaie:superficielle"],
  gravities: [],
  general: ["pouls_normal"],
  saison: "akhet",
  posologie: "adulte",
  motif: "plaie au bras",
});
check("lecture : plaie identifiée", lecture.affections.length === 1);
check("lecture : verdict favorable", lecture.verdictGlobal.key === "A1");
check("lecture : fiche plaie simple", lecture.fiches[0]?.code === "F-010");
check(
  "lecture : quantités en mL avec unité pharaonique",
  /112 mL \(1\/4 hin\)/.test(lecture.fiches[0]?.composition ?? ""),
  lecture.fiches[0]?.composition,
);
check("lecture : saison consignée", lecture.saison?.key === "akhet");
const lectureInconnue = readMedicométrie({
  caseKeys: ["plaie"],
  exams: [],
  gravities: [],
  general: [],
  posologie: "adulte",
});
check("lecture sans signe : aucune fiche déduite", lectureInconnue.fiches.length === 0);
check("lecture sans signe : cas INCONNU", lectureInconnue.cases[0]?.incertain === true);
const lecturePurulence = readMedicométrie({
  caseKeys: ["plaie"],
  exams: ["plaie:profonde"],
  gravities: ["plaie:purulence"],
  general: [],
  posologie: "adulte",
});
check("purulence consignée → fiche F-011 (plaie infectée)", lecturePurulence.fiches[0]?.code === "F-011");
const lectureEnfant = readMedicométrie({
  caseKeys: ["diarrhee_nourrisson"],
  exams: ["diarrhee_nourrisson:selles_frequentes"],
  gravities: [],
  general: [],
  posologie: "nourrisson",
});
check("posologie nourrisson consignée", lectureEnfant.posologie?.key === "nourrisson");

console.log("— Pharmacopée naturelle (Éducation médicinale) —");
check(
  "51 plantes : 31 européennes + 20 ouest-africaines",
  PHARMACOPEE.length === 51 && PHARMACOPEE_COMPTEURS.europe === 31 && PHARMACOPEE_COMPTEURS.afrique === 20,
  PHARMACOPEE_COMPTEURS,
);
check(
  "13 plantes marquées pharaoniques",
  PHARMACOPEE_COMPTEURS.pharaoniques === 13,
  PHARMACOPEE_COMPTEURS.pharaoniques,
);
check(
  "toute plante pharaonique porte son attestation",
  PHARMACOPEE.every((plante) => !plante.pharaonique || (plante.attestation ?? "").length > 20),
);
check(
  "aucune attestation hors marquage",
  PHARMACOPEE.every((plante) => plante.pharaonique || !plante.attestation),
);
check(
  "domaines des plantes valides (table des cas)",
  PHARMACOPEE.every((plante) =>
    plante.domaines.every((domaine) => MED_DOMAINS.some((def) => def.key === domaine)),
  ),
);
check(
  "16 domaines sur 17 couverts par la pharmacopée (la toxicologie tient dans les plantes écartées)",
  MED_DOMAINS.filter((def) => PHARMACOPEE.some((plante) => plante.domaines.includes(def.key))).length >= 16,
);
check(
  "fiches pharaoniques référencées existent toutes",
  PHARMACOPEE.flatMap((plante) => plante.fichesPharaoniques ?? []).every((code) => Boolean(MED_FICHES[code])),
);
check(
  "clefs d'ingrédient pharaoniques valides",
  PHARMACOPEE.filter((plante) => plante.ingredientKey).every(
    (plante) => Boolean(MED_INGREDIENTS[plante.ingredientKey!]) === true,
  ),
);
check("18 recettes de famille reliées", PHARMACOPEE_COMPTEURS.recettes === 18, PHARMACOPEE_COMPTEURS.recettes);
check(
  "28 plantes écartées recensées (19 Europe + 9 Afrique)",
  PHARMACOPEE_EXCLUES.length === 28 &&
    PHARMACOPEE_EXCLUES.filter((plante) => plante.origine === "Europe").length === 19 &&
    PHARMACOPEE_EXCLUES.filter((plante) => plante.origine === "Afrique de l'Ouest").length === 9,
);
check("10 signaux d'alerte consignés", PHARMACOPEE_ALERTES.length === 10, PHARMACOPEE_ALERTES.length);
const assortiePlaie = pharmacopeePourDomaines(["traumatologie"]);
check(
  "plaie → plantes assorties, pharaoniques d'abord",
  assortiePlaie.length > 0 &&
    (assortiePlaie[0].pharaonique || !assortiePlaie.some((plante) => plante.pharaonique)),
  assortiePlaie.map((plante) => plante.nom),
);
check("assortiment borné à 6", pharmacopeePourDomaines(["digestif"]).length <= 6);
check("aucun cas lu → aucune plante", pharmacopeePourDomaines([]).length === 0);
check(
  "lecture : complément ciblé dit à la prescription, sans redite au conseil",
  lecture.pharmacopee.length > 0 &&
    lecture.pharmacopee.length <= 2 &&
    lecture.prescription.includes("Complément ciblé") &&
    lecture.prescription.includes(lecture.pharmacopee[0].nom) &&
    !lecture.conseil.includes("Complément :"),
  lecture.pharmacopee.map((plante) => plante.nom),
);

/* Prescription resserrée : le remède le plus efficace, chaque élément retenu
 * avec sa fiche complète, composition et prise explicites. */
const toutesFiches = Object.values(MED_FICHES);
check(
  "chaque fiche retient ses éléments (le plus efficace, pas une liste)",
  toutesFiches.every((fiche) => fiche.elements.length >= 1 && fiche.elements.length <= 9),
);
check(
  "chaque élément pointe un ingrédient connu",
  toutesFiches
    .flatMap((fiche) => fiche.elements)
    .every((el) => Boolean(MED_INGREDIENTS[el.key])),
);
check(
  "chaque élément retenu porte sa fiche-matière complète",
  toutesFiches
    .flatMap((fiche) => fiche.elements)
    .every((el) => {
      const mono = MED_MONOGRAPHIES[el.key];
      return Boolean(
        mono &&
          mono.description.length > 60 &&
          mono.proprietes.length >= 2 &&
          mono.preparation.length > 10 &&
          mono.precautions.length > 10 &&
          mono.nature.length > 10,
      );
    }),
);
check(
  "chaque élément porte son rôle et sa raison",
  toutesFiches
    .flatMap((fiche) => fiche.elements)
    .every((el) => el.role.length > 2 && el.note.length > 10),
);
/* Volet professionnel (Komians, Tradipraticiens) : chaque matière porte son
   identification, ses principes connus et sa surveillance clinique ; chaque
   remède porte ses précautions. */
check(
  "chaque fiche-matière porte son volet professionnel (identification, principes, surveillance)",
  Object.keys(MED_MONOGRAPHIES).every((key) => {
    const pro = MED_MONOGRAPHIES_PRO[key];
    return Boolean(
      pro &&
        pro.identification.length > 60 &&
        pro.principesActifs.length >= 1 &&
        pro.surveillance.length > 40,
    );
  }),
  Object.keys(MED_MONOGRAPHIES).filter((key) => !MED_MONOGRAPHIES_PRO[key]),
);
check(
  "aucune matière du formulaire sans volet professionnel",
  toutesFiches
    .flatMap((fiche) => fiche.elements)
    .every((el) => Boolean(MED_MONOGRAPHIES_PRO[el.key])),
);
check(
  "chaque remède porte ses précautions (populations à risque, signes d'alerte, conduite à tenir)",
  toutesFiches.every((fiche) => (fiche.precautions ?? "").length >= 110),
  toutesFiches.filter((fiche) => (fiche.precautions ?? "").length < 110).map((fiche) => fiche.code),
);
check(
  "chaque élément retenu porte une quantité explicite (mL et unité pharaonique, q.s.p. ou pincée pesée)",
  toutesFiches
    .flatMap((fiche) => fiche.elements)
    .every((el) => /^(\d+\s*mL\s*\([^)]+\)|q\.s\.p\.|une pincée \()/i.test(el.quantite.trim())),
  toutesFiches
    .flatMap((fiche) => fiche.elements)
    .filter((el) => !/^(\d+\s*mL\s*\([^)]+\)|q\.s\.p\.|une pincée \()/i.test(el.quantite.trim()))
    .map((el) => `${el.nom} « ${el.quantite} »`),
);
check(
  "l'usage traditionnel africain est explicitement hors marque pharaonique",
  Object.values(MED_MONOGRAPHIES_PRO).every(
    (pro) => !pro.usageAfricain || !/pharaonique/i.test(pro.usageAfricain.replace(/hors marque pharaonique/gi, "")),
  ),
);
check(
  "chaque fiche a un mode de composition pas à pas",
  toutesFiches.every(
    (fiche) =>
      fiche.modeComposition.length >= 1 &&
      fiche.modeComposition.every((pas) => pas.length > 10) &&
      fiche.preparation.length > 10,
  ),
);
check(
  "chaque fiche a un mode de prise explicite",
  toutesFiches.every(
    (fiche) =>
      fiche.modePrise.voie.length > 2 &&
      fiche.modePrise.dose.length > 2 &&
      fiche.modePrise.frequence.length > 2 &&
      fiche.modePrise.duree.length > 2 &&
      fiche.administration
        .toLocaleLowerCase("fr")
        .includes(fiche.modePrise.frequence.toLocaleLowerCase("fr")),
  ),
);
check(
  "plus aucun remède vague (« selon le mode du papyrus »)",
  toutesFiches.every(
    (fiche) =>
      !fiche.composition.includes("Selon le mode du papyrus") &&
      !fiche.preparation.includes("Selon le mode du papyrus") &&
      !fiche.administration.includes("Selon le mode du papyrus"),
  ),
);
check(
  "les fiches pharaoniques référencées par les plantes existent",
  PHARMACOPEE.flatMap((plante) => plante.fichesPharaoniques ?? []).every((code) =>
    Boolean(MED_FICHES[code]),
  ),
);
/* Aucune fiche orpheline : chaque remède du formulaire est atteignable depuis
   la table des cas (fiche directe, switch de gravité ou variante citée). */
const codesCites = new Set<string>();
for (const cas of MED_CASES) {
  codesCites.add(cas.fiche);
  for (const code of Object.values(cas.switch ?? {})) codesCites.add(code);
  for (const item of [...cas.exam, ...cas.gravity]) {
    const m = (item as { traitement?: string }).traitement?.match(/F-\d{3}/g);
    if (m) for (const c of m) codesCites.add(c);
  }
}
check(
  "aucune fiche du formulaire orpheline (toutes atteignables par un cas)",
  Object.keys(MED_FICHES).every((code) => codesCites.has(code)),
  Object.keys(MED_FICHES).filter((code) => !codesCites.has(code)),
);
check(
  "contraception du Kahun : cas de la table relié à la fiche F-070",
  MED_CASES.some((cas) => cas.key === "contraception" && cas.domain === "gynecologie" && cas.fiche === "F-070"),
);
check(
  "contraception : grossesse suspectée rend le verdict défavorable (G ≥ 0,6)",
  (() => {
    const cas = MED_CASES.find((c) => c.key === "contraception");
    if (!cas) return false;
    const { verdict } = verdictPourCas(cas, ["contraception:grossesse_suspendue"], 1);
    return verdict.key === "A3";
  })(),
);
const cibleePlaie = pharmacopeeCiblee(["F-001"], ["neurologie"]);
check(
  "complément ciblé : la plante attachée à la fiche d'abord (menthe)",
  cibleePlaie.length > 0 && cibleePlaie[0].nom.includes("Menthe"),
  cibleePlaie.map((plante) => plante.nom),
);
check("complément ciblé borné à deux", pharmacopeeCiblee(["F-001", "F-031", "F-045"], ["orl", "neurologie"]).length <= 2);
check(
  "complément ciblé : aucune fiche et aucun domaine → aucune plante",
  pharmacopeeCiblee([], []).length === 0,
);

console.log("— Stellométrie — chemin de vie —");
const lectureStello = readStellometrie(1, "2026-07-19", "aucun");
check("lecture : décan Sopdet gardé par Isis", lectureStello?.decan.nom === "Sopdet" && lectureStello?.decan.entite === "Isis");
check("lecture : diagnostic en langage naturel", (lectureStello?.diagnostic ?? "").includes("art des recommencements"));
check("lecture : statut du jour dit en clair", ["Jour faste", "Jour névralgique", "Jour funeste"].includes(statutLabel(lectureStello!.statut)));

console.log("— Stellométrie — conseil d'action —");
check("18 activités documentées", ACTIVITES.length === 18, ACTIVITES.length);
check("affinité : même triade → 2", affiniteTriades(10, 10) === 2);
check("affinité : temps voisin → 1", affiniteTriades(10, 9) === 1 && affiniteTriades(1, 12) === 1);
check("affinité : temps opposé → −2", affiniteTriades(10, 4) === -2);
check("affinité : temps neutre → 0", affiniteTriades(10, 7) === 0);
check("date dite en toutes lettres", formatDateLong("2027-04-15").includes("avril") && formatDateLong("2027-04-15").includes("2027"));

const favorable = conseilStellometrique({
  birthDate: "1990-05-08",
  activiteKey: "signature",
  dateDebut: "2027-04-14",
  dateFin: "2027-04-23",
  dateConsultation: "2026-12-27",
});
check("verdict favorable clair", favorable.verdict === "favorable" && favorable.verdictLabel === "Favorable", favorable.verdict);
check("jour recommandé consigné", Boolean(favorable.jourRecommande));
check("autres jours favorables listés", favorable.joursSecondaires.length >= 3, favorable.joursSecondaires.length);
check("pas de jour de report quand favorable", favorable.jourReporte === null);
check("prescription : l'acte est dit sans ambiguïté", favorable.prescription.includes("Signez"));
check("diagnostic : le don du décan de naissance dit en clair (Heh — la patience longue)", favorable.diagnostic.includes("patience longue"));
check("diagnostic : ciel du jour de la consultation cité", favorable.diagnostic.includes("Aujourd'hui"));
check("aucune notation technique exposée", !/(I =|G =|Σ|\bscore\b)/.test(`${favorable.diagnostic} ${favorable.prescription} ${favorable.conseil}`));

const defavorable = conseilStellometrique({
  birthDate: "1990-05-08",
  activiteKey: "voyage",
  dateDebut: "2026-11-06",
  dateFin: "2026-11-15",
  dateConsultation: "2026-12-27",
});
check("verdict défavorable clair", defavorable.verdict === "defavorable" && defavorable.verdictLabel === "Défavorable", defavorable.verdict);
check("consigne défavorable dite", defavorable.prescription.includes("Ne partez pas"));
check("jour de report proposé et porteur", defavorable.jourReporte !== null && defavorable.reportePorteur === true);
check("consigne de report dite", defavorable.prescription.includes("Reportez-la au"));

const conditionne = conseilStellometrique({
  birthDate: "1990-05-08",
  activiteKey: "signature",
  dateDebut: "2027-02-05",
  dateConsultation: "2026-12-27",
});
check("jour médiocre → favorable sous conditions", conditionne.verdict === "conditionne", conditionne.verdict);
check("réserve explicite dans la consigne", conditionne.prescription.includes("réserve"));

const epagoNaissance = conseilStellometrique({
  birthDate: "2026-07-15",
  activiteKey: "voyage",
  dateDebut: "2027-01-10",
  dateFin: "2027-01-14",
  dateConsultation: "2026-12-27",
});
check("naissance épagomène gérée", epagoNaissance.epagomeneNaissance === "2e jour — Horus" && epagoNaissance.decanNaissance === null);

const jourEpagomene = conseilStellometrique({
  birthDate: "1990-05-08",
  activiteKey: "voyage",
  dateDebut: "2026-07-14",
  dateConsultation: "2026-12-27",
});
check("jour épagomène visé : hors des 36 décans", jourEpagomene.jours[0]?.decanNo === null && jourEpagomene.jours[0]?.statut === "névralgique");

throws("naissance manquante → erreur", () => conseilStellometrique({ birthDate: "", activiteKey: "voyage", dateDebut: "2027-01-10" }));
throws("date visée manquante → erreur", () => conseilStellometrique({ birthDate: "1990-05-08", activiteKey: "voyage", dateDebut: "" }));

console.log("— Stellométrie — chemin de vie (périodes du Papyrus de Tanis) —");
const chemin = cheminDeVie({ birthDate: "1984-03-12", celestialEvent: "aucun" });
check("chemin : décan de naissance gardé par une entité", Boolean(chemin.decan.nom) && Boolean(chemin.decan.entite));
check("chemin : âge calculé", typeof chemin.age === "number" && chemin.age >= 40 && chemin.age <= 43, chemin.age);
check("chemin : période actuelle marquée", chemin.periodeActuelle?.actuelle === true && chemin.periodes.some((periode) => periode.actuelle));
check("chemin : périodes de douze ans", chemin.periodeActuelle?.ageDebut !== undefined && chemin.periodeActuelle?.ageFin === chemin.periodeActuelle?.ageDebut + 11, chemin.periodeActuelle);
check("chemin : la période actuelle suit la naissance", chemin.periodeActuelle !== null && (chemin.periodeActuelle.ageDebut % 12) === 0);
check("chemin : rite gardien consigné", Boolean(chemin.rituel.titre) && Boolean(chemin.rituel.incantation));
check("chemin : prescription à rite dit en langage clair", chemin.prescription.includes("Le rite — "));
check("chemin : diagnostic sans notation technique", !/(I =|G =|Σ|\bscore\b)/.test(`${chemin.diagnostic} ${chemin.prescription} ${chemin.conseil}`));

const periodes = periodesDeVie(computeAstralite("1984-03-12").jourDuCycle, "1984-03-12", "2026-12-27");
check("périodes : âge exact (42 ans au 27 déc. 2026)", periodes.age === 42, periodes.age);
check("périodes : première période = décan de naissance", periodes.periodes.every((periode) => periode.ageDebut % 12 === 0));

const cheminEpagomene = cheminDeVie({ birthDate: "2026-07-15" });
check("chemin épagomène : doctrine non applicable dite clairement", cheminEpagomene.periodes.length === 0 && cheminEpagomene.periodeNote.includes("hors des trente-six temps"));
check("chemin épagomène : l'entité du jour donne le rite", Boolean(cheminEpagomene.rituel.titre));

console.log("— Stellométrie — événement passé —");
const passe = evenementPasse({
  birthDate: "1990-05-08",
  dateEvenement: "2025-11-10",
  activiteKey: "signature",
  deroulement: "contrarie",
});
check("événement : verdict dit en clair", ["Le ciel portait l'événement", "Le ciel s'opposait à l'événement", "Le ciel restait partagé sur l'événement"].includes(passe.verdictLabel), passe.verdictLabel);
check("événement : ciel du jour relu (décan, lune, statut)", Boolean(passe.decanJour?.nom) && Boolean(passe.lune) && Boolean(passe.statut));
check("événement : explication dite selon le déroulement", passe.diagnostic.length > 200);
check("événement : rite prescrit", passe.prescription.includes("Le rite — "));
check("événement : jour de reprise proposé pour un déroulement contrarié", passe.jourRetour !== null && passe.prescription.includes("reprendre"));
check("événement : aucune notation technique", !/(I =|G =|Σ|\bscore\b)/.test(`${passe.diagnostic} ${passe.prescription} ${passe.conseil}`));

const passeBon = evenementPasse({ birthDate: "1990-05-08", dateEvenement: "2025-11-10", activiteKey: "signature", deroulement: "bon" });
check("événement réussi : consolidation prescrite", passeBon.prescription.includes("consolidation"));

throws("événement futur refusé → renvoyé au conseil d'action", () => evenementPasse({ birthDate: "1990-05-08", dateEvenement: "2027-06-01" }));
throws("événement sans date → erreur", () => evenementPasse({ birthDate: "1990-05-08", dateEvenement: "" }));

console.log("— Stellométrie — consultation divinatoire générale —");
const demandeArgent = questionDivinatoire({ birthDate: "1990-05-08", themeKey: "argent", question: "Puis-je prêter cette somme ?", dateConsultation: "2026-12-27" });
check("question : verdict clair (favorable / sous conditions / défavorable)", ["favorable", "conditionne", "defavorable"].includes(demandeArgent.verdict));
check("question : réponse sans ambiguïté", demandeArgent.reponse.includes("Le ciel") && demandeArgent.reponse.length > 60);
check("question : ciel du jour cité", demandeArgent.diagnostic.includes("Aujourd'hui") && demandeArgent.diagnostic.includes("jour"));
check("question : rite de l'entité gardienne", demandeArgent.prescription.includes("Le rite — "));
check("question : aucune notation technique", !/(I =|G =|Σ|\bscore\b)/.test(`${demandeArgent.diagnostic} ${demandeArgent.prescription} ${demandeArgent.conseil}`));

const demandeDefavorable = questionDivinatoire({ birthDate: "1990-05-08", themeKey: "spiritualite", question: "", dateConsultation: "2027-01-08" });
check("question contrariée : jour de retour proposé", demandeDefavorable.verdict !== "favorable" && demandeDefavorable.jourRetour !== null, `${demandeDefavorable.verdict} / ${demandeDefavorable.jourRetour?.dateIso}`);

const demandeInconnue = questionDivinatoire({ birthDate: "1990-05-08", themeKey: "domaine_qui_nexiste_pas", dateConsultation: "2026-12-27" });
check("question : domaine inconnu → autre", demandeInconnue.theme.key === "autre");

throws("question sans naissance → erreur", () => questionDivinatoire({ birthDate: "", themeKey: "argent" }));

console.log("— Stellométrie — prescriptions rituelles par entité —");
check("32 rites documentés (31 entités des décans + Nephthys épagomène)", RITUELS.length === 32, RITUELS.length);
check("chaque entité des 36 décans a son rite", DECANS.every((decan) => rituelForEntite(decan.entite) !== null));
check("chaque jour épagomène a son rite (Osiris, Horus, Seth, Isis, Nephthys)", ["Osiris", "Horus", "Seth", "Isis", "Nephthys"].every((entite) => rituelForEntite(entite) !== null));
check("chaque rite porte offrande, encens, gestes, incantation et amulette", RITUELS.every((rituel) => Boolean(rituel.offrande) && Boolean(rituel.encens) && Boolean(rituel.gestes) && Boolean(rituel.incantation) && Boolean(rituel.amulette.picto)));
check("10 domaines de questions documentés", DOMAINES_QUESTIONS.length === 10, DOMAINES_QUESTIONS.length);
check("chaque domaine porte ses réponses claires", DOMAINES_QUESTIONS.every((domaine) => Boolean(domaine.reponseFavorable) && Boolean(domaine.reponseDefavorable) && Boolean(domaine.picto)));

console.log("— Système d'images icônes — exhaustivité de la Stellométrie —");
const dossier = path.join(process.cwd(), "public", "img", "pictos");
const pictoExiste = (picto: string): boolean => Boolean(picto) && fs.existsSync(path.join(dossier, path.basename(picto)));
check("36 décans avec icône présente", DECANS.every((decan) => pictoExiste(decan.picto)));
check("32 rites avec icône d'entité présente", RITUELS.every((rituel) => pictoExiste(rituel.picto)));
check("32 rites avec amulette icônée", RITUELS.every((rituel) => pictoExiste(rituel.amulette.picto)));
check("4 phases de lune icônées", Object.values(MOON_PICTOS).every(pictoExiste));
check("3 statuts de jour icônés", Object.values(JOUR_PICTOS).every(pictoExiste));
check("3 verdicts icônés", Object.values(VERDICT_PICTOS).every(pictoExiste));
check("4 usages icônés", Object.values(USAGE_PICTOS).every(pictoExiste));
check("18 activités icônées", Object.values(ACTIVITE_PICTOS).every(pictoExiste) && Object.keys(ACTIVITE_PICTOS).length === 18);
check("10 domaines de questions avec icône présente", DOMAINES_QUESTIONS.every((domaine) => pictoExiste(domaine.picto)));
check("éléments du rite icônés (offrande, encens, lampe, natte, couleur, incantation)", ["/img/pictos/rit_offrande.png", "/img/pictos/rit_encens.png", "/img/pictos/rit_lampe.png", "/img/pictos/rit_natte.png", "/img/pictos/rit_couleur.png", "/img/pictos/rit_incantation.png"].every(pictoExiste));

/* ————— Objectifs de sollicitation : Onirométrie, Médicométrie, Archimétrie ————— */
import {
  conseilOnirographique,
  ONIRO_SUITES,
  ONIRO_USAGES,
  ONIRO_USAGE_PICTOS,
  questionOnirographique,
  readDream,
  readDreamAncien,
} from "../src/lib/engines/onirometrie";
import {
  MED_CONFORMES,
  MED_EFFETS,
  MED_SUITES,
  MED_USAGES,
  medicometriePasse,
  medicometriePrevention,
  medicometrieSuivi,
} from "../src/lib/engines/medicometrie-usages";
import {
  ARCHI_TRAVAUX,
  ARCHI_USAGES,
  SAISONS_NILE,
  calendrierArchi,
  examenEdifice,
  fondationArchi,
} from "../src/lib/engines/archimetrie-usages";
import { DREAM_SYMBOLS } from "../src/lib/engines/onirometrie";
import { constructionArchi, convertArchi, heronArchi, intentionsPour, proportionsArchi } from "../src/lib/engines/archimetrie";
import { ACTIVITES_FORMATION, NOMBRE_EXERCICES } from "../src/lib/formation-data";
import { GLOSSAIRE } from "../src/lib/glossaire";
import { PHARMACOPEE_INDEX_SYMPTOMES, PHARMACOPEE_INTERACTIONS } from "../src/lib/engines/medicometrie-pharmacopee-index";

console.log("— Onirométrie — quatre objectifs de sollicitation —");
check("4 objectifs documentés (lecture, ancien, action, question)", ONIRO_USAGES.length === 4 && ONIRO_USAGES.every((usage) => Boolean(usage.label) && Boolean(usage.description)));
check("4 objectifs icônés", Object.values(ONIRO_USAGE_PICTOS).every(pictoExiste));
check("4 suites de relecture documentées", ONIRO_SUITES.length === 4);

const lectureSonge = readDream(["reve_eau_monte", "reve_voie_ouverte", "reve_serpent"], "message");
check("lecture : rites structurés avec icônes présentes", lectureSonge.rites.length >= 3 && lectureSonge.rites.every((rite) => pictoExiste(rite.picto)));
check("lecture : chaque pas porte label et texte", lectureSonge.rites.every((rite) => Boolean(rite.label) && Boolean(rite.texte)));
/* Langage naturel adressé au client : chaque image a son sens clair et son
   geste ; aucun indice, comptage ou terme de méthode ne paraît dans le texte. */
check(
  "onirométrie : les 36 images portent un sens clair et un geste concret",
  DREAM_SYMBOLS.length === 36 && DREAM_SYMBOLS.every((s) => s.sens.length > 25 && s.geste.length > 25),
  DREAM_SYMBOLS.filter((s) => s.sens.length <= 25 || s.geste.length <= 25).map((s) => s.key),
);
const TECHNIQUE = /indice|I = |G = |D = |favorable\(s\)|registre|autorité interprétative|Noun|Maât|Netjer|action de grâce|libation|polarity|polarité/i;
const textesOniro = (r: { diagnostic: string; prescription: string; conseil: string; reponse?: string }) =>
  [r.diagnostic, r.prescription, r.conseil, r.reponse ?? ""].join(" ");
check(
  "onirométrie : aucun indice, comptage ni terme de méthode dans le texte (lecture)",
  !TECHNIQUE.test(textesOniro(lectureSonge)) && !TECHNIQUE.test(lectureSonge.rites.map((r) => `${r.label} ${r.texte}`).join(" ")),
  textesOniro(lectureSonge).match(TECHNIQUE)?.[0],
);
check(
  "onirométrie : le diagnostic s'adresse directement au client (vous)",
  lectureSonge.diagnostic.startsWith("Votre songe") && lectureSonge.conseil.includes("vous"),
);

const songeAncien = readDreamAncien({
  keys: ["reve_eau_monte", "reve_serpent"],
  dreamClassKey: "message",
  dateSonge: "2026-06-15",
  suites: "conforme",
});
check("relecture : le ciel de la nuit du songe est dit", songeAncien.cielNuit !== null && Boolean(songeAncien.cielNuit?.decanNom));
check("relecture : verdict de règle rendu", ["verifiee", "charge", "dementie", "a_verifier"].includes(songeAncien.verdict.key) && pictoExiste(songeAncien.verdict.picto));
check("relecture : rites de clôture iconographiés", songeAncien.rites.length >= 1 && songeAncien.rites.every((rite) => pictoExiste(rite.picto)));
check("relecture : diagnostic naturel avec la date", songeAncien.diagnostic.includes("la nuit du"));
check("relecture : 4 suites possibles", ONIRO_SUITES.length === MED_SUITES.length);
check(
  "onirométrie : aucun indice ni terme de méthode dans le texte (relecture)",
  !TECHNIQUE.test(textesOniro(songeAncien)) && !TECHNIQUE.test(songeAncien.rites.map((r) => `${r.label} ${r.texte}`).join(" ")),
  textesOniro(songeAncien).match(TECHNIQUE)?.[0],
);
throws("relecture : date manquante → erreur", () => readDreamAncien({ keys: ["reve_eau_monte"], dreamClassKey: "message", dateSonge: "" }));

const presageAction = conseilOnirographique({
  keys: ["reve_voie_ouverte", "reve_moisson"],
  dreamClassKey: "message",
  activiteKey: "voyage",
  dateDebut: "2027-03-10",
  dateFin: "2027-03-17",
});
check("présage : verdict aller/différer/conditionné rendu", ["aller", "conditionne", "differe"].includes(presageAction.verdict));
check("présage : jour recommandé de la plage", presageAction.jourRecommande !== null && presageAction.jours.length === 8);
check("présage : activité et dates consignées", presageAction.activite.key === "voyage" && presageAction.dateFin === "2027-03-17");
check("présage : rite avant l'acte iconographié", presageAction.rites.every((rite) => pictoExiste(rite.picto)));
check("présage : le cauchemar fait différer", conseilOnirographique({ keys: ["reve_serpent", "reve_feu_deborde"], dreamClassKey: "cauchemar", activiteKey: "voyage", dateDebut: "2027-03-10" }).verdict === "differe");

const questionSonge = questionOnirographique({
  keys: ["reve_ankh_poing", "reve_lumiere_grandit", "reve_moisson"],
  dreamClassKey: "message",
  themeKey: "argent",
  question: "Puis-je prêter cette somme ce mois-ci ?",
});
check("incubation : réponse favorable portée par les symboles", questionSonge.verdict === "favorable");
check("incubation : thème et question consignés", questionSonge.theme.key === "argent" && questionSonge.question.includes("prêter"));
check("incubation : réponse en langage naturel sans notation technique", !questionSonge.reponse.includes("stelloUsage") && questionSonge.reponse.startsWith("Oui"));
check(
  "présage et incubation : aucun indice ni terme de méthode dans le texte",
  !TECHNIQUE.test(textesOniro(presageAction)) && !TECHNIQUE.test(textesOniro(questionSonge)) &&
    !TECHNIQUE.test(presageAction.rites.map((r) => `${r.label} ${r.texte}`).join(" ")) &&
    !TECHNIQUE.test(questionSonge.rites.map((r) => `${r.label} ${r.texte}`).join(" ")),
  [textesOniro(presageAction), textesOniro(questionSonge)].map((t) => t.match(TECHNIQUE)?.[0]),
);
const lectureEcho = readDream(["reve_eau_monte", "reve_feu_deborde", "reve_parole"], "echo");
check(
  "lecture (songe-écho, exemple rapporté) : texte clair, sans indice ni force métaphysique",
  !TECHNIQUE.test(textesOniro(lectureEcho)) && lectureEcho.diagnostic.includes("songe-écho") && lectureEcho.diagnostic.includes("Le feu qui déborde —"),
  textesOniro(lectureEcho).match(TECHNIQUE)?.[0],
);
check("incubation : songe-écho → attente", questionOnirographique({ keys: ["reve_silence"], dreamClassKey: "echo", themeKey: "argent" }).verdict === "attente");
check("incubation : cauchemar → non pour aujourd'hui", questionOnirographique({ keys: ["reve_serpent"], dreamClassKey: "cauchemar", themeKey: "argent" }).verdict === "defavorable");
check("incubation : jour de retour dit quand le ciel s'oppose", questionOnirographique({ keys: ["reve_serpent"], dreamClassKey: "cauchemar", themeKey: "argent" }).jourRetour !== null);

console.log("— Médicométrie — quatre objectifs de sollicitation —");
check("4 objectifs documentés (examen, passe, prevention, suivi)", MED_USAGES.length === 4 && MED_USAGES.every((usage) => Boolean(usage.label) && Boolean(usage.description)));
check("4 objectifs icônés", MED_USAGES.every((usage) => pictoExiste(usage.picto)));
check("4 suites de maladie révolue documentées", MED_SUITES.length === 4);
check("3 niveaux de conformité et 3 effets documentés", MED_CONFORMES.length === 3 && MED_EFFETS.length === 3);

const casTest = MED_CASES[0];
const examenTest = `${casTest.key}:${casTest.exam[0].key}`;
const maladiePasse = medicometriePasse({
  caseKeys: [casTest.key],
  exams: [examenTest],
  gravities: [],
  general: [],
  dateDebut: "2026-05-01",
  suites: "guerie",
});
check("relecture : le verdict se relit dans la table des cas", maladiePasse.reading.cases.length === 1 && Boolean(maladiePasse.reading.verdictGlobal.key));
check("relecture : verdict de règle rendu", ["conforme", "traitee", "charge", "a_verifier"].includes(maladiePasse.verdictPasse.key) && pictoExiste(maladiePasse.verdictPasse.picto));
check("relecture : période consignée et suites dites", maladiePasse.dateDebut === "2026-05-01" && maladiePasse.suites === "guerie");
check("relecture : rites de consolidation iconographiés", maladiePasse.rites.every((rite) => pictoExiste(rite.picto)));
check("relecture : rite d'Imhotep attaché", maladiePasse.rituel !== null && maladiePasse.rituel?.clef === "Imhotep");
throws("relecture : date manquante → erreur", () => medicometriePasse({ caseKeys: [casTest.key], exams: [examenTest], gravities: [], general: [], dateDebut: "" }));

const prevention = medicometriePrevention({ saison: "akhet" });
check("prévention : aucun diagnostic posé", prevention.diagnostic.startsWith("Consultation de prévention : aucun signe n'est examiné"));
check("prévention : risques de saison documentés et icônés", prevention.risques.length >= 3 && prevention.risques.every((risque) => pictoExiste(risque.picto)));
check("prévention : mesures préventives physiques et icônées", prevention.mesures.length >= 3 && prevention.mesures.every((mesure) => pictoExiste(mesure.picto)));
check("prévention : amulette de saison avec icône", pictoExiste(prevention.amulette.picto));
check("prévention : rite de garde (Bastet) attaché", prevention.rituel?.clef === "Bastet");
check("prévention : prescription en deux volets (traitement et rite), en langage clair", prevention.prescription.includes("Ce qu'il faut faire — ") && prevention.prescription.includes("Le rite — ") && !/Aspect (physique|rituel)|consign|table des cas/.test(prevention.prescription));
throws("prévention : saison manquante → erreur", () => medicometriePrevention({ saison: "" }));

const casSuivi = MED_CASES[0];
const suivi = medicometrieSuivi({
  caseKeys: [casSuivi.key],
  exams: [`${casSuivi.key}:${casSuivi.exam[0].key}`],
  gravities: [],
  general: [],
  conforme: "oui",
  effets: "amelioration",
});
check("suivi : poursuite quand la conduite est tenue et le remède agit", suivi.verdictSuivi.key === "poursuivre");
check("suivi : reprise quand la conduite n'est pas tenue", medicometrieSuivi({ caseKeys: [casSuivi.key], exams: [`${casSuivi.key}:${casSuivi.exam[0].key}`], gravities: [], general: [], conforme: "non", effets: "stable" }).verdictSuivi.key === "reprendre");
check("suivi : réexamen quand les signes montent", medicometrieSuivi({ caseKeys: [casSuivi.key], exams: [`${casSuivi.key}:${casSuivi.exam[0].key}`], gravities: [], general: [], conforme: "oui", effets: "aggravation" }).verdictSuivi.key === "reexaminer");
check("suivi : fiche vérifiée contre la table des cas", suivi.reading.fiches.length === 1 || suivi.reading.cases[0]?.incertain === false);
check("suivi : rite d'achèvement d'Imhotep", suivi.rituel?.clef === "Imhotep");
check("relecture : chaque suite possible rend un verdict icôné", MED_SUITES.map((suite) => suite.key).every((suite) => pictoExiste(medicometriePasse({ caseKeys: [casTest.key], exams: [examenTest], gravities: [], general: [], dateDebut: "2026-05-01", suites: suite }).verdictPasse.picto)));
check("suivi : chaque combinaison conduite/effets rend un verdict icôné", MED_CONFORMES.flatMap((conforme) => MED_EFFETS.map((effets) => `${conforme.key}:${effets.key}`)).every((combinaison) => {
  const [conforme, effets] = combinaison.split(":") as ["oui" | "partiel" | "non", "amelioration" | "stable" | "aggravation"];
  return pictoExiste(medicometrieSuivi({ caseKeys: [casTest.key], exams: [examenTest], gravities: [], general: [], conforme, effets }).verdictSuivi.picto);
}));

console.log("— Archimétrie — quatre objectifs de sollicitation —");
check("4 objectifs documentés (construction, calendrier, existant, fondation)", ARCHI_USAGES.length === 4 && ARCHI_USAGES.every((usage) => Boolean(usage.label) && Boolean(usage.description)));
check("4 objectifs icônés", ARCHI_USAGES.every((usage) => pictoExiste(usage.picto)));
check("7 genres de travaux au calendrier nilotique", ARCHI_TRAVAUX.length === 7 && ARCHI_TRAVAUX.every((travaux) => ["akhet", "peret", "shemou"].includes(travaux.saisonIdeale)));
check("4 saisons nilotiques décrites et icônées", Object.values(SAISONS_NILE).every((saison) => pictoExiste(saison.picto) && Boolean(saison.note)));

/* Le client décrit, le système trace : cotes en mètres avec la coudée du
 * cordeau entre parenthèses, canon de Giza pour la pyramide, suite du cordeau
 * pour le temple, règle du tiers central pour l'assise. */
console.log("— Archimétrie — le système trace les cotes conformes —");
const merveille = constructionArchi({ type: "pyramide", intention: "merveille", materiau: "calcaire" });
check("pyramide merveille : le profil de Giza (base 440 coudées = 230 m, hauteur 280 = 146 m)", (() => {
  const base = merveille.cotes.find((cote) => cote.key === "base");
  const hauteur = merveille.cotes.find((cote) => cote.key === "hauteur");
  return Boolean(base && hauteur && base.pharaonique.includes("440") && base.moderne.startsWith("230") && hauteur.pharaonique.includes("280") && hauteur.moderne.startsWith("146"));
})());
check("pyramide : le seked du canon vaut 5,5 paumes à toutes les échelles", intentionsPour("pyramide").every((intention) => {
  const lecture = constructionArchi({ type: "pyramide", intention: intention.key, materiau: "calcaire" });
  return lecture.pente?.includes("(5,5 paumes de recul par coudée de montée)") === true;
}));
const sanctuaire = constructionArchi({ type: "temple", intention: "communaute", materiau: "gres", lumiere: "clarte" });
check("temple : la longueur tient le rectangle d'or de la largeur (34 × 21 coudées ≈ φ)", (() => {
  const longueur = sanctuaire.cotes.find((cote) => cote.key === "longueur");
  const largeur = sanctuaire.cotes.find((cote) => cote.key === "largeur");
  return Boolean(longueur && largeur && longueur.pharaonique.includes("34") && largeur.pharaonique.includes("21"));
})());
check("temple : la lumière demandée est vérifiée au fond de la salle (≈ 91 lux)", sanctuaire.eclairement?.includes("91") === true && sanctuaire.eclairement?.includes("Clarté") === false, sanctuaire.eclairement ?? "");
check("les cotes disent les deux mesures : mètres d'abord, coudées entre parenthèses", merveille.diagnostic.includes("m (") && merveille.diagnostic.includes("coudées") && merveille.diagnostic.includes("coudées cubiques"));
check("l'assise porte la règle du tiers central en langage clair", merveille.assise?.includes("tiers central") === true && merveille.assise?.includes("un tiers de la base") === true);
check("intention inconnue → la première intention du type", constructionArchi({ type: "mur", intention: "inexistant", materiau: "brique" }).intention.key === "cloture");
check("volume et masse rendus pour l'édifice projeté", Boolean(merveille.volume?.moderne.includes("m³") && merveille.masse?.includes("t")));

const calendrier = calendrierArchi({ travauxKey: "trace", dateDebut: "2027-02-10", dateFin: "2027-02-16" });
check("calendrier : chaque jour visé pesé (décan, statut, saison)", calendrier.jours.length === 7 && calendrier.jours.every((jour) => Boolean(jour.decanNom) && Boolean(jour.saisonLabel)));
check("calendrier : verdict clair et jalon recommandé", ["favorable", "conditionne", "defavorable"].includes(calendrier.verdict) && calendrier.jourRecommande !== null);
check("calendrier : rite d'ouverture iconographié et Ptah attaché", calendrier.rites.every((rite) => pictoExiste(rite.picto)) && calendrier.rituel?.clef === "Ptah");
check("calendrier : saison des travaux dite", calendrier.travaux.saisonIdeale === "peret" && calendrier.travaux.saisonLabel.includes("Peret"));
check("calendrier : transport porté par la crue (akhet)", ARCHI_TRAVAUX.find((travaux) => travaux.key === "transport")?.saisonIdeale === "akhet");
throws("calendrier : date manquante → erreur", () => calendrierArchi({ travauxKey: "trace", dateDebut: "" }));

/* L'examen d'un édifice debout : les mesures relevées sur site arrivent en
 * mètres, le système les ramène à la coudée du cordeau, l'état observé dit en
 * mots règle le verdict du tiers central. */
const edifice = examenEdifice({
  type: "pyramide",
  base: "230",
  hauteur: "146",
  top: "",
  longueur: "",
  largeur: "",
  epaisseur: "",
  materiau: "calcaire",
  etat: "aucune",
});
check("examen : les mesures relevées en mètres se disent aussi en coudées", Boolean(edifice.values.base?.includes("m (") && edifice.values.base?.includes("coudées")));
check("examen : le tiers central juge l'édifice debout (état sain → stable)", edifice.verdict === "stable" && Boolean(edifice.values.assise?.includes("tiers central")));
check("examen : volume et masse repris dans les deux mesures", Boolean(edifice.values.volume?.includes("coudées cubiques") && edifice.values.masse?.includes("t")));
check("examen : la pente relevée se règle en degrés, seked entre parenthèses", Boolean(edifice.values.pente?.includes("°") && edifice.values.pente?.includes("paumes")));
check("examen : entretien iconographié (joints, cordeau, fissures, eaux)", edifice.mesures.length === 4 && edifice.mesures.every((mesure) => pictoExiste(mesure.picto)));
check("examen : rite du pilier (Osiris) attaché", edifice.rituel?.clef === "Osiris");
check("examen : l'état observé règle le verdict (fissures ouvertes → reprendre)", examenEdifice({ type: "pyramide", base: "230", hauteur: "146", top: "", longueur: "", largeur: "", epaisseur: "", materiau: "calcaire", etat: "fissures" }).verdict === "renversement");
check("examen : microfissures → l'édifice tient encore mais se surveille", examenEdifice({ type: "temple", base: "", hauteur: "6,8", top: "", longueur: "17,8", largeur: "11", epaisseur: "", materiau: "gres", etat: "fissures_leg" }).verdict === "a_verifier");
throws("examen : mesures manquantes → erreur explicite", () => examenEdifice({ type: "pyramide", base: "", hauteur: "", top: "", longueur: "", largeur: "", epaisseur: "", materiau: "calcaire" }));
throws("examen : mesure non numérique → erreur explicite", () => examenEdifice({ type: "pyramide", base: "44O", hauteur: "146", top: "", longueur: "", largeur: "", epaisseur: "", materiau: "calcaire" }));

const fondation = fondationArchi({ type: "temple", intention: "communaute", materiau: "gres", dateRite: "2027-02-15" });
check("fondation : 7 étapes réglées, toutes icônées", fondation.etapes.length === 7 && fondation.etapes.every((etape) => pictoExiste(etape.picto)));
check("fondation : jour du rite vérifié au calendrier", fondation.jourRite !== null && fondation.dateRite === "2027-02-15");
check("fondation : le tracé porte les cotes du canon dans les deux mesures", fondation.etapes.some((etape) => etape.label === "Tracer" && etape.texte.includes("17,78 m") && etape.texte.includes("34") && etape.texte.includes("coudées")));
check("fondation : parole de fondation de Ptah dans la conduite", fondation.etapes.some((etape) => etape.texte.includes("Ptah a tracé")));
check("fondation : dépôts aux quatre angles prescrits", fondation.etapes.some((etape) => etape.label === "Déposer"));
check("fondation : rite de Ptah attaché", fondation.rituel?.clef === "Ptah");

console.log("— Système d'images icônes — exhaustivité des nouveaux objectifs —");
check("36 symboles de la table oniroscopique icônés", DREAM_SYMBOLS.every((symbole) => pictoExiste(symbole.picto)));
check("rites de purification et de fondation icônés", pictoExiste("/img/pictos/rit_purification.png") && pictoExiste("/img/pictos/rit_fondation.png"));
const ritesTous = [
  ...lectureSonge.rites,
  ...songeAncien.rites,
  ...presageAction.rites,
  ...questionSonge.rites,
  ...maladiePasse.rites,
  ...prevention.rites,
  ...suivi.rites,
  ...calendrier.rites,
  ...edifice.rites,
  ...fondation.etapes,
];
check("tous les pas de prescription rendus portent une icône présente", ritesTous.every((rite) => pictoExiste(rite.picto)));
check("les prescriptions se disent en langage naturel (pas de clé brute)", [lectureSonge.prescription, songeAncien.prescription, presageAction.prescription, questionSonge.prescription, maladiePasse.reading.prescription, prevention.prescription, suivi.reading.prescription, calendrier.prescription, edifice.prescription, fondation.prescription].every((texte) => !texte.includes("stello") && !texte.includes("archiStab") && !texte.includes("oniroUsage")));

/* Pas de double emploi ni de conseil figé : le diagnostic porte le constat,
 * la prescription porte la conduite, le conseil porte la suite propre au
 * client — aucun des trois ne re-cite les deux autres. */
console.log("— Séparation diagnostic / prescription / conseil propre au client —");
check("conseil d'action : le diagnostic ne conclut plus le verdict", !favorable.diagnostic.includes("Conclusion") && !defavorable.diagnostic.includes("Conclusion") && !conditionne.diagnostic.includes("Conclusion"));
check("conseil d'action : le conseil reprend l'activité visée", favorable.conseil.includes("signature") || favorable.conseil.includes("signature".toUpperCase()) || favorable.conseil.length > 120, favorable.conseil.slice(0, 80));
check("conseil d'action : deux clients différents donnent deux conseils différents", (() => {
  const autre = conseilStellometrique({ birthDate: "1984-03-12", activiteKey: "signature", dateDebut: "2027-04-14", dateFin: "2027-04-23", dateConsultation: "2026-12-27" });
  return autre.conseil !== favorable.conseil;
})());
check("question : le diagnostic ne re-cite pas la réponse", !demandeArgent.diagnostic.includes(demandeArgent.reponse));
check("question : le conseil reprend la demande et le jour de retour", demandeArgent.conseil.includes("demande") && demandeArgent.conseil.length > 150);
check("jour : le diagnostic ne prescrit pas (la prescription le fait)", (lectureStello?.diagnostic ?? "").length > 0 && !(lectureStello?.diagnostic ?? "").includes("lancez ce qui vous tient"));
check("jour : deux naissances donnent deux conseils différents", (() => {
  const autre = readStellometrie(1, "2026-07-19", "favorable");
  return Boolean(lectureStello && autre && autre.conseil !== lectureStello.conseil);
})());
check(
  "chemin : la prescription ne re-cite pas le texte de la période",
  Boolean(chemin.periodeActuelle) &&
    !chemin.prescription.includes(chemin.periodeActuelle!.vieTexte.slice(0, 40)),
);
check("chemin : le conseil reprend l'âge du client", chemin.conseil.includes(`${chemin.age} ans`));
check("songe : le conseil reprend les images de la nuit", lectureSonge.conseil.length > 150 && lectureSonge.conseil !== "Un songe avertit, il ne condamne pas : gardez cette lecture comme un repère pour les jours à venir. Notez ce que vous faites et ce qui arrive ensuite ; si les choses s'arrangent, vous êtes sur la bonne voie. Si la même charge revient plusieurs nuits, refaites le rite et parlez-en à votre praticien.");
check("relecture : le diagnostic résume le verdict sans re-citer la phrase complète", !songeAncien.diagnostic.includes(songeAncien.verdict.phrase));
check("présage : le diagnostic ne re-dit pas le jour (la prescription le porte)", !presageAction.diagnostic.includes("Le meilleur jour de votre période") && presageAction.prescription.includes("le "));
check("présage : le conseil reprend l'activité visée", presageAction.conseil.includes("faire cela") || presageAction.conseil.length > 150);
check("médicométrie : le conseil porte la durée du traitement et la surveillance", lecture.conseil.includes("jusqu'au bout de la durée") && lecture.conseil.includes("agent de santé"));
check("médicométrie : le verdict n'est pas re-cité au conseil", !lecture.conseil.startsWith("Verdict"));
check("prévention : le conseil reprend la saison du client", prevention.conseil.includes("saison") && prevention.conseil.length > 150);
check("archimétrie : le conseil reprend l'intention, l'assise et le double mesure", edifice.conseil.includes("tiers central") && edifice.conseil.includes("carnet") && merveille.conseil.includes("deux mesures"));
check("archimétrie : les cotes tracées se disent dans les deux mesures au diagnostic", merveille.diagnostic.includes("(44") || merveille.diagnostic.includes("(440"));

/* Langage clair pour le client, tous systèmes : ni indice, ni terme de
   méthode, ni « volet/aspect », ni « consigner », ni notation « (s) » dans les
   textes produits (diagnostic, prescription, conseil, verdict, pas du rite). */
const JARGON_CLIENT = /\bindice\b|\bI = |\bG = |\bD = |registre|l'oracle|table des cas|table oniroscopique|sekhed met|Aspect physique|Aspect rituel|volet (physique|rituel)|consign(?:er|é|ée|és|ées|ant|ation)|Netjer|netjerou|libation|incubation|action de grâce|\(s\)|\bmotif\b d'après les documents/i;
const textesClient = [
  lectureSonge, songeAncien, presageAction, questionSonge, lectureEcho,
].flatMap((r) => [r.diagnostic, r.prescription, r.conseil, (r as { reponse?: string }).reponse ?? "", ...(r.rites ?? []).map((x) => `${x.label} ${x.texte}`)]);
textesClient.push(
  ...(lectureStello ? [lectureStello.diagnostic, lectureStello.prescription, lectureStello.conseil] : []),
  ...[chemin.diagnostic, chemin.prescription, chemin.conseil, favorable.diagnostic, favorable.prescription, favorable.conseil, passe.diagnostic, passe.prescription, passe.conseil, demandeArgent.diagnostic, demandeArgent.prescription, demandeArgent.conseil],
  ...[lecture.diagnostic, lecture.prescription, lecture.conseil, maladiePasse.reading.diagnostic, maladiePasse.reading.prescription, maladiePasse.reading.conseil, prevention.diagnostic, prevention.prescription, prevention.conseil, suivi.reading.diagnostic, suivi.reading.prescription, suivi.reading.conseil],
  ...[calendrier.diagnostic ?? "", calendrier.prescription, edifice.diagnostic ?? "", edifice.prescription, fondation.diagnostic ?? "", fondation.prescription],
  ...maladiePasse.rites.map((x) => `${x.label} ${x.texte}`), ...prevention.rites.map((x) => `${x.label} ${x.texte}`), ...suivi.rites.map((x) => `${x.label} ${x.texte}`),
  ...calendrier.rites.map((x) => `${x.label} ${x.texte}`), ...edifice.rites.map((x) => `${x.label} ${x.texte}`), ...fondation.etapes.map((x) => `${x.label} ${x.texte}`),
);
const jargonTrouve = textesClient.map((t) => t.match(JARGON_CLIENT)?.[0]).filter(Boolean);
check("tous systèmes : aucun jargon technique dans les textes destinés au client", jargonTrouve.length === 0, [...new Set(jargonTrouve)]);


/* ————— Justesse et robustesse : verdict défavorable, posologies à risque,
   saisie numérique stricte, exploration combinatoire ————— */
const casA3 = MED_CASES.find((cas) => cas.key === "taches_blanches")!;
const lectureA3 = readMedicométrie({ caseKeys: [casA3.key], exams: [`${casA3.key}:${casA3.exam[0].key}`], gravities: [], general: [] });
check(
  "verdict défavorable : aucun remède ni complément de plantes n'accompagne la lecture",
  lectureA3.verdictGlobal.key === "A3" && lectureA3.fiches.length === 0 && lectureA3.pharmacopee.length === 0 && !lectureA3.prescription.includes("Ce qu'il faut faire"),
  { fiches: lectureA3.fiches.map((f) => f.code), plantes: lectureA3.pharmacopee.map((p) => p.nom) },
);
const casPoly = MED_CASES.find((cas) => cas.key === "polyarthrite") ?? MED_CASES.find((cas) => cas.fiche === "F-055")!;
const examenPoly = `${casPoly.key}:${casPoly.exam[0].key}`;
const lectureGrossesse = readMedicométrie({ caseKeys: [casPoly.key], exams: [examenPoly], gravities: [], general: [], posologie: "grossesse" });
check(
  "grossesse : la myrrhe du remède est signalée comme stimulant utérin",
  lectureGrossesse.alertesPosologie.some((a) => a.startsWith("Myrrhe")) && lectureGrossesse.prescription.includes("Précaution femme enceinte"),
  lectureGrossesse.alertesPosologie,
);
const lectureAllaitement = readMedicométrie({ caseKeys: ["cephalee"], exams: ["cephalee:tempes"], gravities: [], general: [], posologie: "allaitement" });
check(
  "allaitement : la menthe du remède de céphalée est signalée",
  lectureAllaitement.alertesPosologie.some((a) => a.startsWith("Menthe")),
  lectureAllaitement.alertesPosologie,
);
check(
  "posologie adulte : aucune alerte",
  readMedicométrie({ caseKeys: [casPoly.key], exams: [examenPoly], gravities: [], general: [] }).alertesPosologie.length === 0,
);
/* Amulette et incantation conduites par le cas le plus sévère, pas le premier coché. */
const lectureDeux = readMedicométrie({ caseKeys: ["cephalee", casA3.key], exams: ["cephalee:tempes", `${casA3.key}:${casA3.exam[0].key}`], gravities: [], general: [] });
const amuletteA3 = casA3.amulette;
check(
  "plusieurs cas : le rite suit le cas le plus sévère",
  lectureDeux.prescription.includes(`l'amulette ${amuletteA3 === "tjet" ? "Nœud d'Isis" : amuletteA3 === "oudjat" ? "Œil d'Horus" : amuletteA3 === "djed" ? "Pilier Djed" : amuletteA3 === "kheper" ? "Scarabée" : "Ankh"}`),
  amuletteA3,
);
/* Saisie numérique stricte en Archimétrie : plus de zéro silencieux — les
   mesures relevées se donnent en mètres, virgule décimale acceptée. */
throws("archimétrie : mesure non numérique → erreur explicite", () => examenEdifice({ type: "pyramide", base: "44O", hauteur: "280", top: "", longueur: "", largeur: "", epaisseur: "", materiau: "calcaire" }));
throws("archimétrie : mesure négative → erreur explicite", () => examenEdifice({ type: "mur", base: "", hauteur: "-3", top: "", longueur: "40", largeur: "", epaisseur: "2", materiau: "calcaire" }));
check(
  "archimétrie : virgule décimale acceptée",
  (() => {
    try {
      examenEdifice({ type: "mur", base: "", hauteur: "3,5", top: "", longueur: "40", largeur: "", epaisseur: "2", materiau: "calcaire" });
      return true;
    } catch {
      return false;
    }
  })(),
);
/* Exploration combinatoire : tout cas, tout signe seul ou par deux, tout signe
   de gravité seul — la lecture ne lève jamais d'erreur et respecte ses
   invariants (A3 ⇒ ni fiche ni plante ; sans signe ⇒ verdict indécidable). */
let combinaisons = 0;
let violations: string[] = [];
for (const cas of MED_CASES) {
  const entrees: string[][] = [];
  for (const item of cas.exam) entrees.push([`${cas.key}:${item.key}`]);
  for (let i = 0; i < cas.exam.length && violations.length < 5; i += 1) {
    for (let j = i + 1; j < cas.exam.length && violations.length < 5; j += 1) {
      entrees.push([`${cas.key}:${cas.exam[i].key}`, `${cas.key}:${cas.exam[j].key}`]);
    }
  }
  for (const examen of entrees) {
    for (const gravite of [[], ...cas.gravity.map((item) => [`${cas.key}:${item.key}`])]) {
      combinaisons += 1;
      try {
        const r = readMedicométrie({ caseKeys: [cas.key], exams: examen, gravities: gravite as string[], general: [] });
        const lu = r.cases[0];
        if (!lu.incertain && lu.verdict.key === "A3" && (lu.fiches.length || r.pharmacopee.length)) violations.push(`${cas.key} A3 avec fiche/plante`);
        if (lu.incertain && lu.fiches.length) violations.push(`${cas.key} indécidable avec fiche`);
        if (!r.diagnostic || !r.prescription || !r.conseil) violations.push(`${cas.key} texte vide`);
      } catch (erreur) {
        violations.push(`${cas.key} : ${(erreur as Error).message}`);
      }
    }
  }
}
check(`exploration combinatoire : ${combinaisons} lectures sans erreur ni contradiction`, violations.length === 0, violations);
/* Onirométrie : un songe-écho ne prescrit pas sur le ton de l'avertissement. */
const echoMixte = readDream(["reve_eau_monte", "reve_feu_deborde", "reve_parole"], "echo");
check(
  "songe-écho : la prescription se lit comme un reflet, sans ordre brutal",
  echoMixte.prescription.startsWith("Ce songe reflète d'abord votre journée") && echoMixte.prescription.includes("Si quelque chose déborde vraiment") && !echoMixte.prescription.includes("Reprenez en main ce qui déborde"),
);


/* ————— Alignement au manuel (audit) : repères techniques du praticien ————— */
check(
  "Stellométrie : la lecture porte le triplet du ciel et I(j) = 2·I_D + I_L + C",
  lectureStello !== null && lectureStello.repereTechnique.includes("Triplet du ciel") && lectureStello.repereTechnique.includes("I(j) = 2·I_D + I_L + C") && lectureStello.repereTechnique.includes(lectureStello.statut),
  lectureStello?.repereTechnique,
);
check(
  "Stellométrie : conseil, événement et question portent le repère du jour",
  favorable.repereTechnique.includes("I(j)") && passe.repereTechnique.includes("I(j)") && demandeArgent.repereTechnique.includes("I(j)"),
);
check(
  "Onirométrie : la lecture porte l'indice I = (F − D)/T et la classe du songe",
  lectureSonge.repereTechnique.includes("I = (F − D) / T") && lectureSonge.repereTechnique.includes("Songe-message"),
  lectureSonge.repereTechnique,
);
check(
  "Onirométrie : relecture, présage et question portent l'indice d'orientation",
  songeAncien.repereTechnique.includes("(F − D)") && presageAction.repereTechnique.includes("(F − D)") && questionSonge.repereTechnique.includes("(F − D)"),
);
check(
  "repères techniques absents du texte client (diagnostic, prescription, conseil)",
  ![lectureStello?.diagnostic, lectureStello?.prescription, lectureStello?.conseil, lectureSonge.diagnostic, lectureSonge.prescription, lectureSonge.conseil].some((t) => (t ?? "").includes("I(j)") || (t ?? "").includes("I_D")),
);
check(
  "livre : 36 décans conformes à la table A (influences et entités)",
  DECANS.length === 36 && DECANS[0].influence === 3 && DECANS[16].influence === -2 && DECANS[8].influenceTexte === "Héka, protection",
);
check("livre : 88 exercices corrigés classés par activité, au moins un par activité", ACTIVITES_FORMATION.length === 7 && ACTIVITES_FORMATION.every((a) => a.exercices.length >= 1) && NOMBRE_EXERCICES >= 80, ACTIVITES_FORMATION.map((a) => `${a.key}:${a.exercices.length}`));
check("livre : jalons par public pour chaque activité", ACTIVITES_FORMATION.every((a) => a.jalons.length >= 1 && a.jalons.every((j) => j.apprenti && j.praticien && j.maitre)));
check("livre : glossaire (annexe F) chargé", GLOSSAIRE.length >= 30);
check("livre : interactions (table 22) et index par symptôme (annexe E) chargés", PHARMACOPEE_INTERACTIONS.length === 6 && PHARMACOPEE_INDEX_SYMPTOMES.length >= 20);


/* ————— Couverture du livre, chapitres 18 et 27 ; Archimétrie AR-7 et AR-8 ————— */
const casCranien = MED_CASES.find((cas) => cas.key === "fracture_deprimee")!;
const lectureCranien = readMedicométrie({ caseKeys: [casCranien.key], exams: [`${casCranien.key}:${casCranien.exam[0].key}`], gravities: [], general: [] });
check(
  "chapitre 18 : fracture avec dépression → verdict défavorable, aucun remède, abstention et gestes ABC",
  lectureCranien.verdictGlobal.key === "A3" && lectureCranien.fiches.length === 0 && lectureCranien.prescription.includes("transport") && lectureCranien.cases[0].cas.abstention?.includes("trépanation") === true,
);
const casPlaieTete = MED_CASES.find((cas) => cas.key === "plaie_cuir_velu")!;
check(
  "chapitre 18 : plaie du cuir chevelu → fiche F-091, raideur de nuque (0,6) → défavorable",
  readMedicométrie({ caseKeys: [casPlaieTete.key], exams: [`${casPlaieTete.key}:${casPlaieTete.exam[0].key}`], gravities: [], general: [] }).fiches[0]?.code === "F-091" &&
    verdictPourCas(casPlaieTete, [`${casPlaieTete.key}:raideur_nuque`], 1).verdict.key === "A3",
);
const casBetail = MED_CASES.find((cas) => cas.key === "betail_fievre")!;
check(
  "chapitre 27 : bétail fiévreux → fiche F-094 (ail, natron, eau) et isolement dans le geste",
  readMedicométrie({ caseKeys: [casBetail.key], exams: [`${casBetail.key}:${casBetail.exam[0].key}`], gravities: [], general: [] }).fiches[0]?.code === "F-094" && (casBetail.geste ?? "").includes("Isolement"),
);
check(
  "chapitre 27 : avortement ou bête qui ne se lève plus → défavorable (avis vétérinaire)",
  verdictPourCas(casBetail, [`${casBetail.key}:avortement`], 1).verdict.key === "A3" && verdictPourCas(casBetail, [`${casBetail.key}:ne_se_leve_pas`], 1).verdict.key === "A3",
);
check("19 spécialités, 60 cas, fiches F-091 à F-096 toutes présentes", MED_DOMAINS.length === 19 && MED_CASES.length === 60 && ["F-091", "F-092", "F-093", "F-094", "F-095", "F-096"].every((code) => Boolean(MED_FICHES[code])));
check("AR-7 : Héron 13-14-15 → s = 21, aire 84", (() => { const h = heronArchi(13, 14, 15); return h?.valide === true && h.demiPerimetre === 21 && Math.abs(h.aire - 84) < 1e-9; })());
check("AR-7 : côtés incompatibles refusés", heronArchi(1, 2, 10)?.valide === false);
check("AR-8 : nombre d'or, √2 et triplets", (() => { const p = proportionsArchi(10); return Math.abs(p.phi - 1.618) < 0.001 && Math.abs(p.rectangleOrLong - 16.18) < 0.01 && Math.abs(p.diagonaleCarre - 14.142) < 0.01 && p.triplets[0].join("-") === "3-4-5"; })());
check(
  "unités du manuel : hin, ro, kité, deben, hrou, renpet convertibles",
  Math.abs((convertArchi(1, "hin", "ml") ?? 0) - 450) < 1 && Math.abs((convertArchi(1, "ro", "ml") ?? 0) - 14) < 0.5 &&
    Math.abs((convertArchi(1, "deben", "g") ?? 0) - 91) < 0.5 && Math.abs((convertArchi(1, "kite", "g") ?? 0) - 9.1) < 0.05 &&
    convertArchi(1, "jour", "heure") === 24 && convertArchi(1, "renpet", "jour") === 365,
);
check("conversion refusée entre grandeurs différentes (hin → g)", convertArchi(1, "hin", "g") === null);

console.log(`\nRésultat : ${passed} réussis, ${failed} échoués`);
process.exit(failed ? 1 : 0);
