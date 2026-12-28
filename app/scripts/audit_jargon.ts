/* Audit du jargon dans tous les textes produits pour le client (quatre
 * systèmes, tous objectifs) : indices, termes de méthode, transcriptions
 * kemit, vocabulaire de pratique non expliqué. Imprime chaque occurrence avec
 * son contexte pour correction. */
import fs from "node:fs";
import {
  cheminDeVie,
  conseilStellometrique,
  evenementPasse,
  questionDivinatoire,
  readStellometrie,
} from "../src/lib/engines/stellometrie";
import {
  conseilOnirographique,
  questionOnirographique,
  readDream,
  readDreamAncien,
} from "../src/lib/engines/onirometrie";
import { readMedicométrie, MED_CASES } from "../src/lib/engines/medicometrie";
import {
  medicometriePasse,
  medicometriePrevention,
  medicometrieSuivi,
} from "../src/lib/engines/medicometrie-usages";
import {
  calendrierArchi,
  examenEdifice,
  fondationArchi,
} from "../src/lib/engines/archimetrie-usages";
import { constructionArchi } from "../src/lib/engines/archimetrie";

type Extrait = { systeme: string; champ: string; texte: string };
const extraits: Extrait[] = [];
const ajouter = (systeme: string, objet: Record<string, unknown>, champs: string[]) => {
  for (const champ of champs) {
    const valeur = objet[champ];
    if (typeof valeur === "string" && valeur.trim()) extraits.push({ systeme, champ, texte: valeur });
  }
  const rites = objet.rites as { label?: string; texte?: string }[] | undefined;
  if (Array.isArray(rites)) {
    extraits.push({ systeme, champ: "rites", texte: rites.map((r) => `${r.label ?? ""} : ${r.texte ?? ""}`).join(" | ") });
  }
  const etapes = objet.etapes as { label?: string; texte?: string }[] | undefined;
  if (Array.isArray(etapes)) {
    extraits.push({ systeme, champ: "etapes", texte: etapes.map((r) => `${r.label ?? ""} : ${r.texte ?? ""}`).join(" | ") });
  }
  const verdict = objet.verdict as { label?: string; phrase?: string } | undefined;
  if (verdict) {
    if (verdict.label) extraits.push({ systeme, champ: "verdict.label", texte: verdict.label });
    if (verdict.phrase) extraits.push({ systeme, champ: "verdict.phrase", texte: verdict.phrase });
  }
  for (const cle of ["verdictLabel", "verdictPasse", "verdictSuivi"]) {
    const v = objet[cle] as { label?: string; phrase?: string } | string | undefined;
    if (typeof v === "string") extraits.push({ systeme, champ: cle, texte: v });
    else if (v && typeof v === "object") {
      if (v.label) extraits.push({ systeme, champ: `${cle}.label`, texte: v.label });
      if (v.phrase) extraits.push({ systeme, champ: `${cle}.phrase`, texte: v.phrase });
    }
  }
};

/* Onirométrie */
for (const classe of ["message", "echo", "cauchemar"]) {
  ajouter("onirométrie/lecture", readDream(["reve_eau_monte", "reve_champ_laboure", "reve_feu_deborde", "reve_parole"], classe) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
}
for (const suites of ["conforme", "contrarie", "mixte", "inconnu"] as const) {
  ajouter("onirométrie/ancien", readDreamAncien({ keys: ["reve_eau_monte", "reve_feu_deborde", "reve_serpent"], dreamClassKey: "message", dateSonge: "2026-06-15", suites }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
}
ajouter("onirométrie/action", conseilOnirographique({ keys: ["reve_voie_ouverte", "reve_moisson"], dreamClassKey: "message", activiteKey: "voyage", dateDebut: "2027-03-10", dateFin: "2027-03-17" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
ajouter("onirométrie/action (cauchemar)", conseilOnirographique({ keys: ["reve_serpent", "reve_feu_deborde"], dreamClassKey: "cauchemar", activiteKey: "voyage", dateDebut: "2027-03-10" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
for (const [classe, cles] of [["message", ["reve_ankh_poing", "reve_lumiere_grandit"]], ["echo", ["reve_silence"]], ["cauchemar", ["reve_serpent"]], ["message", ["reve_balance_penche"]]] as const) {
  ajouter(`onirométrie/question (${classe})`, questionOnirographique({ keys: [...cles], dreamClassKey: classe, themeKey: "argent", question: "Puis-je prêter cette somme ?" }) as unknown as Record<string, unknown>, ["diagnostic", "reponse", "prescription", "conseil"]);
}

/* Stellométrie */
ajouter("stellométrie/lecture", readStellometrie(1, "2026-07-19", "aucun") as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
ajouter("stellométrie/chemin", cheminDeVie({ birthDate: "1984-03-12", celestialEvent: "aucun" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
ajouter("stellométrie/conseil", conseilStellometrique({ birthDate: "1990-05-08", activiteKey: "signature", dateDebut: "2027-04-14", dateFin: "2027-04-23", dateConsultation: "2026-12-27" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
ajouter("stellométrie/événement", evenementPasse({ birthDate: "1990-05-08", dateEvenement: "2025-11-10", activiteKey: "signature", deroulement: "contrarie" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
ajouter("stellométrie/question", questionDivinatoire({ birthDate: "1990-05-08", themeKey: "argent", question: "Puis-je prêter cette somme ?", dateConsultation: "2026-12-27" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);

/* Médicométrie */
const cas = MED_CASES.find((c) => c.key === "cephalee")!;
const examen = `${cas.key}:${cas.exam[0].key}`;
ajouter("médicométrie/examen", readMedicométrie({ caseKeys: [cas.key], exams: [examen], gravities: [], general: [], saison: "akhet" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
const casGrave = MED_CASES.find((c) => c.key === "contraception")!;
ajouter("médicométrie/examen (A3)", readMedicométrie({ caseKeys: [casGrave.key], exams: [`${casGrave.key}:${casGrave.exam[0].key}`], gravities: [`${casGrave.key}:grossesse_suspendue`], general: [], posologie: "enfant" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
for (const suites of ["guerie", "trainee", "revenue", "inconnu"] as const) {
  ajouter(`médicométrie/relecture (${suites})`, medicometriePasse({ caseKeys: [cas.key], exams: [examen], gravities: [], general: [], dateDebut: "2026-05-01", suites }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
}
ajouter("médicométrie/prévention", medicometriePrevention({ saison: "akhet" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
ajouter("médicométrie/suivi", medicometrieSuivi({ caseKeys: [cas.key], exams: [examen], gravities: [], general: [], conforme: "non", effets: "aggravation" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);

/* Archimétrie — construction : toutes intentions, tous types, toutes lumières
   (les cotes se disent en unités actuelles, la mesure du cordeau entre
   parenthèses : l'audit épure les parenthèses avant de juger). */
ajouter("archimétrie/calendrier", calendrierArchi({ travauxKey: "trace", dateDebut: "2027-02-10", dateFin: "2027-02-16" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
for (const intention of ["marqueur", "dynastie", "merveille"]) {
  ajouter(`archimétrie/construction (pyramide · ${intention})`, constructionArchi({ type: "pyramide", intention, materiau: "calcaire" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
}
for (const intention of ["jalon", "aiguille", "signal"]) {
  ajouter(`archimétrie/construction (obélisque · ${intention})`, constructionArchi({ type: "obelisque", intention, materiau: "granite" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
}
for (const intention of ["sanctuaire", "communaute", "assemblee"]) {
  for (const lumiere of ["penombre", "clarte", "jour"]) {
    ajouter(`archimétrie/construction (temple · ${intention} · ${lumiere})`, constructionArchi({ type: "temple", intention, materiau: "gres", lumiere }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
  }
}
for (const intention of ["cloture", "enceinte", "rempart"]) {
  ajouter(`archimétrie/construction (mur · ${intention})`, constructionArchi({ type: "mur", intention, materiau: "brique" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
}
for (const etat of ["aucune", "fissures_leg", "fissures", "penchement"]) {
  ajouter(`archimétrie/examen (${etat})`, examenEdifice({ type: "pyramide", base: "230", hauteur: "146", top: "", longueur: "", largeur: "", epaisseur: "", materiau: "calcaire", etat }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
  ajouter(`archimétrie/examen (temple · ${etat})`, examenEdifice({ type: "temple", base: "", hauteur: "6,8", top: "", longueur: "17,8", largeur: "11", epaisseur: "", materiau: "gres", etat }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil"]);
}
ajouter("archimétrie/fondation", fondationArchi({ type: "temple", intention: "communaute", materiau: "gres", dateRite: "2027-02-15" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil", "etapes"]);
ajouter("archimétrie/fondation (pyramide)", fondationArchi({ type: "pyramide", intention: "marqueur", materiau: "calcaire" }) as unknown as Record<string, unknown>, ["diagnostic", "prescription", "conseil", "etapes"]);

/* Notices de consultation.ts */
const source = fs.readFileSync("src/lib/consultation.ts", "utf-8");
for (const m of source.matchAll(/notice:\s*\n?\s*"([^"]+)"/g)) extraits.push({ systeme: "notice", champ: "notice", texte: m[1] });

/* Les unités pharaoniques réellement utilisées pour les vérifications (coudées,
 * paumes, setjat…) restent lisibles entre parenthèses, à côté de la cote en
 * unités actuelles : l'audit épure ces parenthèses avant de juger le reste de
 * la phrase — le jargon de méthode ne se cache pas plus loin. */
const epurer = (texte: string): string => texte.replace(/\([^)]*\)/g, " ");

const JARGON =
  /indice|\bscore\b|\bI = |\bG = |\bD = |\bpoids\b|polarit|baseline|registre|l'oracle|la table|table des cas|table oniroscopique|sekhed|\bahâ\b|em kherou|em âha|em djered|ME-\d|chapitre \d|annexe [A-Z]|Papyrus|Ebers|\bSmith\b|Kahun|Brooklyn|Hearst|kemit|kherou|Netjer|netjerou|\bNoun\b|Maât|\bka\b|action de grâce|libation|incantation|incubation|volet physique|Aspect physique|Aspect rituel|consign(?:er|é|ée|és|ées|ant|ation|ations)\b|interprétative|divinatoire|oracle|calcul|convention|reconstruction|horloges|zodiaque|Dendérah|\bEsna\b|Tanis|Carlsberg|Senenmut|Assiout|Hérodote|névralgique|épagomène|triade|seked|coudée|\([^)]*\b[a-zéâ]+ en [a-zéâ]+\)|\([^)]*â[^)]*\)|\([^)]*\b(ouâh|senef|setchet|pedjat|heh|mek|khat|ka\b)/gi;

const occurrences: Record<string, { systeme: string; champ: string; motif: string; contexte: string }[]> = {};
let total = 0;
for (const ex of extraits) {
  const epure = epurer(ex.texte);
  for (const m of epure.matchAll(JARGON)) {
    const cle = m[0].toLowerCase();
    occurrences[cle] ??= [];
    if (occurrences[cle].length >= 4) continue;
    const debut = Math.max(0, m.index! - 50);
    occurrences[cle].push({ systeme: ex.systeme, champ: ex.champ, motif: m[0], contexte: epure.slice(debut, m.index! + m[0].length + 50) });
    total += 1;
  }
}
console.log(`${extraits.length} extraits analysés ; ${total} occurrences (tronquées à 4 par motif)\n`);
for (const [cle, liste] of Object.entries(occurrences).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`== « ${cle} » ==`);
  for (const o of liste) console.log(`  [${o.systeme} · ${o.champ}] …${o.contexte.replace(/\s+/g, " ")}…`);
}
