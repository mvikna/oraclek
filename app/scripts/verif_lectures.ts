/* Vérification des lectures : diagnostic / prescription / conseil.
 * Script de contrôle manuel — ne fait pas partie des tests automatiques. */
import { readMedicométrie } from "../src/lib/engines/medicometrie";
import { constructionArchi } from "../src/lib/engines/archimetrie";
import { examenEdifice } from "../src/lib/engines/archimetrie-usages";

function afficher(titre: string, r: { diagnostic: string; prescription: string; conseil: string }) {
  const sep = "═".repeat(70);
  console.log(`\n${sep}\n${titre}\n${sep}`);
  console.log(`— DIAGNOSTIC :\n${r.diagnostic}\n`);
  console.log(`— PRESCRIPTION :\n${r.prescription}\n`);
  console.log(`— CONSEIL :\n${r.conseil}`);
}

/* Double parenthèse imbriquée ? */
function parentheseDouble(s: string): boolean {
  return /\([^()]*\([^()]*\)[^()]*\)/.test(s);
}

const med = readMedicométrie({
  caseKeys: ["cephalee", "paludisme"],
  exams: ["cephalee:globale", "cephalee:tempes", "paludisme:fievre_periode", "paludisme:frissons"],
  gravities: ["cephalee:fievre"],
  general: ["fievre"],
  saison: "peret",
  posologie: "adulte",
  motif: "Fièvre depuis trois jours, maux de tête",
});
afficher("MÉDICOMÉTRIE — céphalée + fièvre périodique (Peret)", med);

const archi = constructionArchi({ type: "pyramide", intention: "dynastie", materiau: "gres" });
afficher("ARCHIMÉTRIE — pyramide « Monument dynastique » en grès", archi);

const temple = constructionArchi({
  type: "temple",
  intention: "sanctuaire",
  materiau: "calcaire",
  lumiere: "penombre",
});
afficher("ARCHIMÉTRIE — temple « Sanctuaire de famille », pénombre", temple);

const existant = examenEdifice({
  type: "mur",
  base: "",
  hauteur: "2.6",
  top: "",
  longueur: "31.4",
  largeur: "",
  epaisseur: "1.05",
  materiau: "brique",
  etat: "fissures_leg",
});
afficher("ARCHIMÉTRIE — mur relevé sur site, microfissures", existant);

console.log("\n\n===== CONTRÔLES =====");
for (const [nom, r] of [
  ["medicometrie", med],
  ["construction pyramide", archi],
  ["construction temple", temple],
  ["existant mur", existant],
] as const) {
  const flag = parentheseDouble(r.diagnostic + r.prescription + r.conseil)
    ? "ATTENTION PARENTHESE DOUBLE"
    : "ok";
  console.log(`${nom} : ${flag}`);
}
