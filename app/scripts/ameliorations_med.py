"""Améliorations Médicométrie : verdict défavorable → aucune fiche ni complément
de plantes ; grossesse/allaitement → contre-indications signalées ; amulette et
incantation prises sur le cas le plus sévère."""
import sys

p = "/home/z/my-project/oraclek-v4/src/lib/engines/medicometrie.ts"
s = open(p, encoding="utf-8").read()


def remplace(a, b, attendu=1):
    global s
    n = s.count(a)
    if n != attendu:
        print(f"attendu {attendu}, trouvé {n} : {a[:70]!r}")
        sys.exit(1)
    s = s.replace(a, b)


# 1. Posologies : grossesse et allaitement
remplace(
    '  { key: "nourrisson", label: "Nourrisson — quart de la dose adulte", note: "posologie pédiatrique systématique" },\n];',
    '''  { key: "nourrisson", label: "Nourrisson — quart de la dose adulte", note: "posologie pédiatrique systématique" },
  { key: "grossesse", label: "Femme enceinte — éléments à risque signalés", note: "les éléments du remède déconseillés pendant la grossesse sont nommés dans la prescription" },
  { key: "allaitement", label: "Femme qui allaite — éléments à risque signalés", note: "les éléments du remède déconseillés pendant l'allaitement sont nommés dans la prescription" },
];

/* Éléments du formulaire déconseillés pendant la grossesse ou l'allaitement :
 * la prescription les nomme sans les retirer — la décision reste au praticien
 * responsable. Les mentions s'appuient sur les précautions des monographies. */
export const MED_CONTRE_INDICATIONS: Record<string, { grossesse?: string; allaitement?: string }> = {
  myrrhe: { grossesse: "stimulant utérin — à éviter" },
  absinthe: { grossesse: "neurotoxique (thuyone) — proscrite", allaitement: "passe dans le lait — proscrite" },
  ricin: { grossesse: "purgatif — contre-indiqué", allaitement: "effet laxatif transmissible — éviter" },
  pavot: { grossesse: "alcaloïdes opiacés — proscrit", allaitement: "passe dans le lait — proscrit" },
  grenade: { grossesse: "écorce de racine proscrite (alcaloïdes) ; jus et écorce du fruit sans objection" },
  reglisse: { grossesse: "hypertension et œdèmes possibles — éviter" },
  lotus: { grossesse: "données insuffisantes — éviter par prudence" },
  menthe: { allaitement: "peut diminuer la sécrétion lactée — éviter en cure" },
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
}''',
)

# 2. Type : alertes de posologie
remplace(
    "  pharmacopee: PhPlante[];\n  pharmacopeeSource: string;\n  diagnostic: string;",
    "  pharmacopee: PhPlante[];\n  pharmacopeeSource: string;\n  /** Éléments des fiches prescrites déconseillés pour la posologie (grossesse, allaitement). */\n  alertesPosologie: string[];\n  diagnostic: string;",
)

# 3. Verdict défavorable : ni fiche ni variante de remède
remplace(
    "    const variantes = examConsignes\n      .filter((item) => item.traitement)\n      .map((item) => item.traitement as string);",
    "    const variantes =\n      verdict.key === \"A3\"\n        ? []\n        : examConsignes\n            .filter((item) => item.traitement)\n            .map((item) => item.traitement as string);",
)
remplace(
    "    /* Garde-fou ME-2 : un cas sans signe consigné est INCONNU — aucune fiche\n       n'est déduite, l'automate ne devine jamais. */\n    const fiches = !incertain && MED_FICHES[codeFiche] ? [MED_FICHES[codeFiche]] : [];",
    "    /* Garde-fou ME-2 : un cas sans signe consigné est INCONNU — aucune fiche\n       n'est déduite, l'automate ne devine jamais. Verdict défavorable (A3) :\n       la table dit de ne pas traiter — le remède n'est pas affiché ni prescrit. */\n    const fiches =\n      !incertain && verdict.key !== \"A3\" && MED_FICHES[codeFiche] ? [MED_FICHES[codeFiche]] : [];",
)

# 4. Complément de plantes : jamais sur verdict défavorable
remplace(
    "  const pharmacopee = pharmacopeeCiblee(\n    fiches.map((fiche) => fiche.code),\n    reads.map((read) => read.cas.domain),\n  );",
    "  const pharmacopee =\n    verdictGlobal.key === \"A3\"\n      ? []\n      : pharmacopeeCiblee(\n          fiches.map((fiche) => fiche.code),\n          reads.map((read) => read.cas.domain),\n        );\n\n  /* Posologie à risque (grossesse, allaitement) : les éléments déconseillés\n     des fiches prescrites sont nommés — la décision reste au praticien. */\n  const alertes = alertesPosologie(posologie.key, fiches);",
)

# 5. Prescription : ligne de précaution posologie
remplace(
    "    if (posologie.key !== \"adulte\") {\n      prescriptionParts.push(`Posologie ajustée — ${posologie.label} : ${posologie.note}.`);\n    }",
    "    if (posologie.key !== \"adulte\") {\n      prescriptionParts.push(`Posologie ajustée — ${posologie.label} : ${posologie.note}.`);\n    }\n    if (alertes.length) {\n      prescriptionParts.push(\n        `Précaution ${posologie.label.split(\" — \")[0].toLowerCase()} — ${alertes.join(\" ; \")} : ne pas dispenser ces éléments sans l'avis du praticien responsable.`,\n      );\n    }",
)

# 6. Amulette et incantation : le cas le plus sévère conduit le rite
remplace(
    "  const amulette = reads.length\n    ? reads[0].cas.amulette\n    : \"ankh\";\n  const amuletteDef = MED_AMULETTES[amulette] ?? MED_AMULETTES.ankh;\n  const incantation = reads.length\n    ? reads[0].cas.incantation ?? MED_INCANTATION_REMEDE\n    : MED_INCANTATION_REMEDE;",
    "  /* Le cas le plus sévère (verdict le plus lourdlé) conduit le rite : son\n     amulette et son incantation sont retenues — jamais le premier cas coché. */\n  const casDirecteur =\n    reads\n      .filter((read) => !read.incertain)\n      .sort((a, b) => VERDICT_RANK[b.verdict.key] - VERDICT_RANK[a.verdict.key])[0] ?? reads[0];\n  const amulette = casDirecteur ? casDirecteur.cas.amulette : \"ankh\";\n  const amuletteDef = MED_AMULETTES[amulette] ?? MED_AMULETTES.ankh;\n  const incantation = casDirecteur ? casDirecteur.cas.incantation ?? MED_INCANTATION_REMEDE : MED_INCANTATION_REMEDE;",
)

# 7. Retour : alertes
remplace(
    "    fiches,\n    pharmacopee,\n    pharmacopeeSource: pharmacopee.length ? PHARMACOPEE_SOURCE : \"\",",
    "    fiches,\n    pharmacopee,\n    pharmacopeeSource: pharmacopee.length ? PHARMACOPEE_SOURCE : \"\",\n    alertesPosologie: alertes,",
)

# coquille
s = s.replace("(verdict le plus lourdlé)", "(verdict le plus lourd)")
open(p, "w", encoding="utf-8").write(s)
print("medicometrie.ts : 7 modifications")
