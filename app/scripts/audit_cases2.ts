import { MED_CASES } from "../src/lib/engines/medicometrie";
let abst = 0, geste = 0, switch_ = 0, incant = 0;
for (const cas of MED_CASES) {
  if (cas.abstention) abst++;
  if (cas.geste) geste++;
  if (cas.switch) switch_++;
  if (cas.incantation) incant++;
}
console.log({ abstention: abst, geste, switch: switch_, incantation: incant });
