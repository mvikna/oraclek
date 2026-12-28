/* Audit qualité du formulaire : quantités manquantes ou incohérentes avec
 * l'unité pharaonique (1 ro = 14 mL, 1 hin = 450 mL), précautions minces,
 * pas de composition trop peu nombreux. */
import { MED_FICHES } from "../src/lib/engines/medicometrie-fiches";

const RO = 14;
const HIN = 450;
const sansQuantite: string[] = [];
const incoherents: string[] = [];
const precautionsMinces: string[] = [];
const unSeulPas: string[] = [];

for (const [code, f] of Object.entries(MED_FICHES)) {
  if (f.modeComposition.length < 2) unSeulPas.push(code);
  if (!f.precautions || f.precautions.length < 110) precautionsMinces.push(`${code} (${(f.precautions ?? "").length}) : ${f.precautions ?? "—"}`);
  for (const el of f.elements) {
    const q = el.quantite.trim();
    if (!q) {
      sansQuantite.push(`${code} ${el.nom} [${el.role}] ${el.groupe ?? ""}`);
      continue;
    }
    const m = q.match(/^(\d+)\s*mL\s*\(([^)]+)\)/i);
    if (!m) {
      /* Formats galéniques admis : quantité suffisante pour (q.s.p.), pincée pesée. */
      if (/^q\.s\.p\./i.test(q) || /^une pincée \(/i.test(q)) continue;
      incoherents.push(`${code} ${el.nom} : format inattendu « ${q} »`);
      continue;
    }
    const ml = Number(m[1]);
    const unit = m[2].toLowerCase().replace(",", ".");
    let attendu: number | null = null;
    const ro = unit.match(/^(\d+(?:\.\d+)?)\s*ro$/);
    const frac = unit.match(/^(\d+)\/(\d+)\s*hin$/);
    const hin = unit.match(/^(\d+(?:\.\d+)?)\s*hin$/);
    if (ro) attendu = Number(ro[1]) * RO;
    else if (frac) attendu = (Number(frac[1]) / Number(frac[2])) * HIN;
    else if (hin) attendu = Number(hin[1]) * HIN;
    if (attendu !== null && Math.abs(attendu - ml) > Math.max(1.5, attendu * 0.03)) {
      incoherents.push(`${code} ${el.nom} : ${q} → ${attendu.toFixed(1)} mL attendus`);
    }
  }
}

console.log(`== Éléments sans quantité (${sansQuantite.length}) ==`);
for (const l of sansQuantite) console.log("  " + l);
console.log(`== Quantités incohérentes (${incoherents.length}) ==`);
for (const l of incoherents) console.log("  " + l);
console.log(`== Précautions minces (< 110 caractères) (${precautionsMinces.length}) ==`);
for (const l of precautionsMinces) console.log("  " + l);
console.log(`== Un seul pas de composition (${unSeulPas.length}) ==`);
console.log("  " + (unSeulPas.join(", ") || "aucune"));
