import { MED_CASES } from "../src/lib/engines/medicometrie";
import { MED_FICHES } from "../src/lib/engines/medicometrie-fiches";

const casFiches = new Set<string>();
let switchCount = 0;
for (const cas of MED_CASES) {
  if (cas.fiche) casFiches.add(cas.fiche);
  if (cas.switch) {
    switchCount++;
    Object.values(cas.switch).forEach(v => casFiches.add(v as string));
  }
}
console.log("Nb cas:", MED_CASES.length, "| cas avec switch:", switchCount);
console.log("Codes fiche référencés par les cas:", casFiches.size);
const manquants = [...casFiches].filter(c => !(c in MED_FICHES));
console.log("CODES RÉFÉRENCÉS SANS FICHE:", manquants);
const orphelines = Object.keys(MED_FICHES).filter(c => !casFiches.has(c));
console.log("FICHES ORPHELINES (aucun cas ne les référence):", orphelines);
