"""Archimétrie : saisie numérique stricte (plus de zéro silencieux sur une valeur
fausse), codes de méthode (AR-n) retirés du texte client, coquille du conseil."""
import re
import sys

E = "/home/z/my-project/oraclek-v4/src/lib/engines/"

# ————— archimetrie.ts —————
p = E + "archimetrie.ts"
s = open(p, encoding="utf-8").read()

ancien_num = '''function num(value: string | number | undefined | null): number {
  const parsed = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : 0;
}'''
nouveau_num = '''/** Nombre lu d'un champ de formulaire : vide → 0 (ou erreur si requis), valeur
 * non numérique ou négative → erreur explicite — jamais un zéro silencieux qui
 * fausserait la mesure. La virgule décimale est acceptée. */
export function numOuErreur(
  value: string | number | undefined | null,
  label: string,
  requis = false,
): number {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`Valeur non numérique pour ${label}.`);
    if (value < 0) throw new Error(`${label} ne peut pas être négatif.`);
    return value;
  }
  const brut = String(value ?? "").trim().replace(",", ".");
  if (!brut) {
    if (requis) throw new Error(`Renseignez ${label}.`);
    return 0;
  }
  const parsed = Number.parseFloat(brut);
  if (!Number.isFinite(parsed)) throw new Error(`Valeur non numérique pour ${label} : « ${String(value).trim()} ».`);
  if (parsed < 0) throw new Error(`${label} ne peut pas être négatif : « ${String(value).trim()} ».`);
  return parsed;
}'''
if ancien_num not in s:
    print("fonction num introuvable"); sys.exit(1)
s = s.replace(ancien_num, nouveau_num)

LABELS = {
    "base": "la base (coudées)",
    "hauteur": "la hauteur (coudées)",
    "top": "le sommet (coudées)",
    "longueur": "la longueur (coudées)",
    "largeur": "la largeur (coudées)",
    "epaisseur": "l'épaisseur (coudées)",
    "convertValue": "la valeur à convertir",
    "stabB": "la largeur du noyau central B (m)",
    "stabN": "l'effort normal N (t)",
    "stabM": "le moment fléchissant M (t·m)",
    "lumL0": "la luminosité d'entrée L0 (lux)",
    "lumLambda": "la profondeur de décroissance λ (m)",
    "lumX": "la profondeur x (m)",
}
s, n = re.subn(r"num\(input\.(\w+)\)", lambda m: f'numOuErreur(input.{m.group(1)}, "{LABELS[m.group(1)]}")' if m.group(1) in LABELS else m.group(0), s)
print("archimetrie.ts : num → numOuErreur :", n)
if "num(input." in s:
    print("reste num(input.", re.findall(r"num\(input\.\w+\)", s)); sys.exit(1)

for a, b in [
    ("`Conversion (AR-1) : ${values.conversion}.`", "`Conversion : ${values.conversion}.`"),
    ("`Stabilité (AR-5) : |M|/N = ", "`Stabilité : |M|/N = "),
    ("`Luminosité (AR-6) : L(x) = L0·exp(−x/λ) donne ", "`Luminosité : la lumière décroît avec la profondeur et donne "),
    ('"Tracé (AR-2) : cordeau à treize nœuds', '"Tracé : cordeau à treize nœuds'),
    ("pour vérificationr le seked — l'architecte responsable porte la décision.", "pour vérifier la pente — l'architecte responsable porte la décision."),
]:
    if a not in s:
        print("introuvable :", a[:60]); sys.exit(1)
    s = s.replace(a, b)
open(p, "w", encoding="utf-8").write(s)
print("ok archimetrie.ts")

# ————— archimetrie-usages.ts —————
p = E + "archimetrie-usages.ts"
s = open(p, encoding="utf-8").read()
a = '''  stabiliteArchi,
  volumeArchi,
} from "./archimetrie";'''
b = '''  numOuErreur,
  stabiliteArchi,
  volumeArchi,
} from "./archimetrie";'''
assert a in s
s = s.replace(a, b)

a = '''  const num = (value: string | undefined): number => {
    const parsed = Number.parseFloat(String(value ?? ""));
    return Number.isFinite(parsed) ? parsed : 0;
  };
  const base = num(input.base);
  const hauteur = num(input.hauteur);
  const top = num(input.top) || base * 0.6;'''
b = '''  /* Saisie stricte : une valeur fausse ou négative arrête la lecture avec un
     message clair — jamais un zéro silencieux qui fausserait l'examen. */
  const num = (value: string | undefined, label: string, requis = false): number =>
    numOuErreur(value, label, requis);
  const base = num(input.base, "la base de l'édifice examiné (coudées)", true);
  const hauteur = num(input.hauteur, "la hauteur de l'édifice examiné (coudées)", true);
  const top = num(input.top, "le sommet de l'édifice (coudées)") || base * 0.6;'''
assert a in s
s = s.replace(a, b)

paires = [
    ("num(input.longueur), num(input.largeur), num(input.epaisseur)",
     'num(input.longueur, "la longueur (coudées)"), num(input.largeur, "la largeur (coudées)"), num(input.epaisseur, "l\'épaisseur (coudées)")'),
    ("stabiliteArchi(num(input.stabB), num(input.stabN), num(input.stabM))",
     'stabiliteArchi(num(input.stabB, "la largeur du noyau central B (m)", true), num(input.stabN, "l\'effort normal N (t)", true), num(input.stabM, "le moment fléchissant M (t·m)", true))'),
    ("luminositeArchi(num(input.lumL0), num(input.lumLambda), num(input.lumX))",
     'luminositeArchi(num(input.lumL0, "la luminosité d\'entrée L0 (lux)"), num(input.lumLambda, "la profondeur de décroissance λ (m)"), num(input.lumX, "la profondeur x (m)"))'),
    ("à ${num(input.lumX)} m de l'entrée (L0 = ${num(input.lumL0)} lux, λ = ${num(input.lumLambda)} m)",
     "à ${num(input.lumX, \"la profondeur x (m)\")} m de l'entrée (L0 = ${num(input.lumL0, \"la luminosité d'entrée L0 (lux)\")} lux, λ = ${num(input.lumLambda, \"la profondeur de décroissance λ (m)\")} m)"),
]
for a, b in paires:
    if a not in s:
        print("introuvable usages :", a[:70]); sys.exit(1)
    s = s.replace(a, b)
reste = re.findall(r"num\(input\.\w+\)", s)
if reste:
    print("reste :", reste); sys.exit(1)
open(p, "w", encoding="utf-8").write(s)
print("ok archimetrie-usages.ts")
