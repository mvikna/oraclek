/* Audit du formulaire thérapeutique Médicométrie (F-001 à F-090) :
 * couverture des codes cités par les cas, monographie de chaque élément,
 * taille des remèdes, complétude des modes de composition et de prise. */
import { MED_FICHES } from "../src/lib/engines/medicometrie-fiches";
import { MED_MONOGRAPHIES } from "../src/lib/engines/medicometrie-monographies";
import { MED_CASES, MED_INGREDIENTS } from "../src/lib/engines/medicometrie";

const codes = Object.keys(MED_FICHES).sort();
console.log(`Fiches : ${codes.length} ; Monographies : ${Object.keys(MED_MONOGRAPHIES).length}`);

/* Codes cités par les cas (fiche + switch) et par les variantes (texte « fiche F-xxx »). */
const cites = new Set<string>();
for (const cas of MED_CASES) {
  if (cas.fiche) cites.add(cas.fiche);
  for (const code of Object.values(cas.switch ?? {})) cites.add(code as string);
  for (const item of [...cas.exam, ...cas.gravity]) {
    const m = (item as { traitement?: string }).traitement?.match(/F-\d{3}/g);
    if (m) for (const c of m) cites.add(c);
  }
}
const manquantes = [...cites].filter((c) => !MED_FICHES[c]);
console.log(`Codes cités par les cas : ${cites.size} ; manquants dans MED_FICHES : ${manquantes.join(", ") || "aucun"}`);
const orphelines = codes.filter((c) => !cites.has(c));
console.log(`Fiches non citées par un cas : ${orphelines.join(", ") || "aucune"}`);

/* Couverture monographies et ingrédients illustrés. */
const sansMono = new Set<string>();
const sansIng = new Set<string>();
let totalEl = 0;
const tailles: number[] = [];
const problemes: string[] = [];
for (const code of codes) {
  const f = MED_FICHES[code];
  tailles.push(f.elements.length);
  for (const el of f.elements) {
    totalEl++;
    if (!MED_MONOGRAPHIES[el.key]) sansMono.add(el.key);
    if (!MED_INGREDIENTS[el.key]) sansIng.add(el.key);
    if (!el.note?.trim()) problemes.push(`${code} ${el.key} : note vide`);
    if (!el.role?.trim()) problemes.push(`${code} ${el.key} : rôle vide`);
  }
  if (f.modeComposition.length < 2) problemes.push(`${code} : modeComposition < 2 pas`);
  const p = f.modePrise;
  for (const champ of ["voie", "dose", "frequence", "duree"] as const) {
    if (!p[champ]?.trim()) problemes.push(`${code} : modePrise.${champ} vide`);
  }
  if (!f.precautions) problemes.push(`${code} : pas de précautions`);
}
console.log(`Éléments au total : ${totalEl} ; par fiche min ${Math.min(...tailles)} / max ${Math.max(...tailles)} / moy ${(totalEl / codes.length).toFixed(1)}`);
console.log(`Éléments sans monographie : ${[...sansMono].join(", ") || "aucun"}`);
console.log(`Éléments sans picto ingrédient : ${[...sansIng].join(", ") || "aucun"}`);
console.log(`Fiches > 6 éléments : ${codes.filter((c) => MED_FICHES[c].elements.length > 6).join(", ") || "aucune"}`);
console.log("Problèmes :");
for (const p of problemes) console.log("  - " + p);
if (!problemes.length) console.log("  aucun");
