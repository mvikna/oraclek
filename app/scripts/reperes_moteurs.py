"""Repères techniques du livre, affichés au praticien (jamais dans le texte
client) : triplet du ciel et I(j) = 2·I_D + I_L + C (Stellométrie) ; indice
d'orientation I = (F − D)/T et classe du songe (Onirométrie)."""
import re
import sys

R = "/home/z/my-project/oraclek-v4/src/"


def editer(chemin, paires, regex=()):
    p = R + chemin
    s = open(p, encoding="utf-8").read()
    for a, b in paires:
        if s.count(a) != 1:
            print(f"[{chemin}] attendu 1, trouvé {s.count(a)} :", a[:70]); sys.exit(1)
        s = s.replace(a, b)
    for motif, remplacement, attendu in regex:
        s, n = re.subn(motif, remplacement, s, flags=re.S)
        if n != attendu:
            print(f"[{chemin}] regex {motif[:50]!r} : {n} ≠ {attendu}"); sys.exit(1)
    open(p, "w", encoding="utf-8").write(s)
    print("ok", chemin)


def signe(n: float) -> str:
    return ("+" if n > 0 else "") + str(n)


# ————— Stellométrie : triplet du ciel et I(j) —————
if False: editer("lib/engines/stellometrie.ts", [
    ("  indiceJour: number;\n  statut: \"faste\" | \"névralgique\" | \"funeste\";\n  diagnostic: string;",
     "  indiceJour: number;\n  statut: \"faste\" | \"névralgique\" | \"funeste\";\n  /** Repères techniques du livre (triplet du ciel, I(j)), à l'usage du praticien. */\n  repereTechnique: string;\n  diagnostic: string;"),
    ("  const statut = statutDuJour(indiceJour);\n\n  /* Lecture dite à la personne",
     '''  const statut = statutDuJour(indiceJour);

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

  /* Lecture dite à la personne'''),
    ("    indiceJour,\n    statut,\n    diagnostic,", "    indiceJour,\n    statut,\n    repereTechnique,\n    diagnostic,"),
])

# ————— Onirométrie : indice d'orientation et classe —————
editer("lib/engines/onirometrie.ts", [
    ("  /** Orientation en mots clairs, pour le texte et la signature. */\n  orientationClaire: string;\n  /** Prescription rituelle structurée : chaque pas porte son icône. */\n  rites: RiteStep[];\n  diagnostic: string;\n  prescription: string;\n  conseil: string;\n  source: string;\n};",
     "  /** Orientation en mots clairs, pour le texte et la signature. */\n  orientationClaire: string;\n  /** Repère technique du livre (indice I = (F − D)/T), à l'usage du praticien. */\n  repereTechnique: string;\n  /** Prescription rituelle structurée : chaque pas porte son icône. */\n  rites: RiteStep[];\n  diagnostic: string;\n  prescription: string;\n  conseil: string;\n  source: string;\n};"),
    ("    orientationClaire: claire,\n    rites: ritesForSonge(dreamClass.key, symbols),",
     '''    orientationClaire: claire,
    repereTechnique: `Indice d'orientation I = (F − D) / T = (${favorables} − ${defavorables}) / ${total || 0} = ${total ? indice.toFixed(2).replace(".", ",") : "—"} — classe ${dreamClass.label} ; orientation ${claire}.`,
    rites: ritesForSonge(dreamClass.key, symbols),'''),
    # relecture ancienne
    ("  orientation: string;\n  orientationClaire: string;\n  indice: number;\n  favorables: number;\n  defavorables: number;\n  neutres: number;\n  symbols: DreamSymbol[];\n  verdict: { key: \"verifiee\"",
     "  orientation: string;\n  orientationClaire: string;\n  repereTechnique: string;\n  indice: number;\n  favorables: number;\n  defavorables: number;\n  neutres: number;\n  symbols: DreamSymbol[];\n  verdict: { key: \"verifiee\""),
    ("    symbols: base.symbols,\n    verdict,\n    rites,\n    diagnostic,\n    prescription,",
     "    symbols: base.symbols,\n    verdict,\n    rites,\n    repereTechnique: base.repereTechnique,\n    diagnostic,\n    prescription,"),
    # présage
    ("  orientation: string;\n  orientationClaire: string;\n  indice: number;\n  favorables: number;\n  defavorables: number;\n  neutres: number;\n  symbols: DreamSymbol[];\n  verdict: \"aller\" | \"conditionne\" | \"differe\";",
     "  orientation: string;\n  orientationClaire: string;\n  repereTechnique: string;\n  indice: number;\n  favorables: number;\n  defavorables: number;\n  neutres: number;\n  symbols: DreamSymbol[];\n  verdict: \"aller\" | \"conditionne\" | \"differe\";"),
    ("    symbols: base.symbols,\n    verdict,\n    verdictLabel,\n    verdictPicto,\n    jours:",
     "    symbols: base.symbols,\n    verdict,\n    verdictLabel,\n    verdictPicto,\n    repereTechnique: base.repereTechnique,\n    jours:"),
    # question
    ("  orientation: string;\n  orientationClaire: string;\n  indice: number;\n  favorables: number;\n  defavorables: number;\n  neutres: number;\n  symbols: DreamSymbol[];\n  verdict: \"favorable\" | \"conditionne\" | \"defavorable\" | \"attente\";",
     "  orientation: string;\n  orientationClaire: string;\n  repereTechnique: string;\n  indice: number;\n  favorables: number;\n  defavorables: number;\n  neutres: number;\n  symbols: DreamSymbol[];\n  verdict: \"favorable\" | \"conditionne\" | \"defavorable\" | \"attente\";"),
    ("    symbols: base.symbols,\n    verdict,\n    verdictLabel,\n    verdictPicto,\n    reponse,",
     "    symbols: base.symbols,\n    verdict,\n    verdictLabel,\n    verdictPicto,\n    repereTechnique: base.repereTechnique,\n    reponse,"),
])

# ————— consultation.ts : type, lecture, résultat —————
editer("lib/consultation.ts", [
    ("  reading?: { diagnostic: string; prescription: string; conseil: string; source: string };\n};",
     "  reading?: { diagnostic: string; prescription: string; conseil: string; source: string; repereTechnique?: string };\n};"),
], regex=[
    # onirométrie : les quatre blocs `reading: { … source: reading.source, }`
    (r"(reading: \{\n(\s+)diagnostic: reading\.diagnostic,\n\s+prescription: reading\.prescription,\n\s+conseil: reading\.conseil,\n\s+source: reading\.source,\n)(\s+\},)",
     r"\1\2repereTechnique: reading.repereTechnique,\n\3", 4),
    # résultat JSON de la lecture de songe (aperçu) : ajouter le repère
    (r"(          orientation: reading\.orientation,\n\s+orientationClaire: reading\.orientationClaire,\n)",
     r"\1          repereTechnique: reading.repereTechnique,\n", 1),
])
# Stellométrie : repère dans la lecture et le résultat
s = open(R + "lib/consultation.ts", encoding="utf-8").read()
import re as _re
m = _re.search(r"const lecture = readStellometrie\([^)]*\);", s)
if not m:
    m2 = _re.search(r"readStellometrie\(", s)
    print("readStellometrie dans consultation.ts :", s[m2.start()-80:m2.start()+60].replace("\n", " ") if m2 else "introuvable")
else:
    print("ok :", m.group(0))
