/**
 * Corpus oniromantique pharaonique documenté : motifs tirés du Livre des
 * rêves du Papyrus Chester Beatty III (Deir el-Medina, vers -1220), dans
 * l'édition et la traduction d'Alan H. Gardiner (1935, Hieratic Papyri in the
 * British Museum). Chaque entrée reproduit un motif attesté avec son verdict
 * documenté (bon / mauvais) et sa signification enregistrée. Le corpus est
 * volontairement limité aux entrées corroborées par la littérature
 * égyptologique publiée ; il ne préjuge pas des entrées perdues du papyrus.
 */
export type DreamVerdict = "favorable" | "défavorable";

export type DreamMotif = {
  key: string;
  label: string;
  verdict: DreamVerdict;
  meaning: string;
  source: string;
  status: string;
};

export const DREAM_MOTIFS: DreamMotif[] = [
  {
    key: "se_voir_mort",
    label: "Se voir mort",
    verdict: "favorable",
    meaning: "Cela signifie une longue vie devant lui.",
    source: "Gardiner 1935 — Pap. Chester Beatty III (Livre des rêves)",
    status: "documenté",
  },
  {
    key: "grand_chat",
    label: "Voir un grand chat",
    verdict: "favorable",
    meaning: "Cela signifie qu'une grande récolte viendra à lui.",
    source: "Gardiner 1935 — Pap. Chester Beatty III (Livre des rêves)",
    status: "documenté",
  },
  {
    key: "betail_maison",
    label: "Ramener du bétail à la maison",
    verdict: "favorable",
    meaning: "Cela signifie que ses proches se rassembleront.",
    source: "Gardiner 1935 — Pap. Chester Beatty III (Livre des rêves)",
    status: "documenté",
  },
  {
    key: "regarder_fenetre",
    label: "Regarder par une fenêtre",
    verdict: "favorable",
    meaning: "Cela signifie que sa plainte sera entendue.",
    source: "Gardiner 1935 — Pap. Chester Beatty III (Livre des rêves)",
    status: "documenté",
  },
  {
    key: "viande_ane",
    label: "Manger de la viande d'âne",
    verdict: "favorable",
    meaning: "Cela signifie qu'il deviendra grand.",
    source: "Gardiner 1935 — Pap. Chester Beatty III, r.2.21",
    status: "documenté",
  },
  {
    key: "pain_blanc",
    label: "Recevoir du pain blanc",
    verdict: "favorable",
    meaning: "Cela signifie une joie qui illumine son visage.",
    source: "Gardiner 1935 — Pap. Chester Beatty III, r.3.4",
    status: "documenté",
  },
  {
    key: "visage_panthère",
    label: "Voir son visage comme celui d'une panthère",
    verdict: "favorable",
    meaning: "Cela signifie qu'il agira en chef.",
    source: "Gardiner 1935 — Pap. Chester Beatty III, r.4.2",
    status: "documenté",
  },
  {
    key: "recipients_eau",
    label: "Tirer des récipients de l'eau",
    verdict: "favorable",
    meaning: "Cela signifie qu'il trouvera des biens pour sa maison.",
    source: "Gardiner 1935 — Pap. Chester Beatty III, r.4.17",
    status: "documenté",
  },
  {
    key: "deuil",
    label: "Être en deuil (voir des funérailles)",
    verdict: "favorable",
    meaning: "Cela signifie la multiplication de ses biens.",
    source: "Gardiner 1935 — Pap. Chester Beatty III, r.7.9",
    status: "documenté",
  },
  {
    key: "lit_en_feu",
    label: "Voir son lit en feu",
    verdict: "défavorable",
    meaning: "Cela signifie le départ de son épouse.",
    source: "Gardiner 1935 — Pap. Chester Beatty III (Livre des rêves)",
    status: "documenté",
  },
  {
    key: "visage_miroir",
    label: "Voir son visage dans un miroir",
    verdict: "défavorable",
    meaning: "Cela signifie une autre épouse.",
    source: "Gardiner 1935 — Pap. Chester Beatty III (Livre des rêves)",
    status: "documenté",
  },
  {
    key: "recevoir_harpe",
    label: "Recevoir une harpe",
    verdict: "défavorable",
    meaning: "Cela signifie qu'il connaîtra un malheur.",
    source: "Gardiner 1935 — Pap. Chester Beatty III, r.8.4",
    status: "documenté",
  },
  {
    key: "dents_tomber",
    label: "Voir ses dents tomber",
    verdict: "défavorable",
    meaning: "Cela signifie qu'un de ses proches mourra.",
    source: "Gardiner 1935 — Pap. Chester Beatty III, r.8.12",
    status: "documenté",
  },
  {
    key: "ongles_enleves",
    label: "Voir ses ongles enlevés",
    verdict: "défavorable",
    meaning: "Cela signifie que l'œuvre de ses mains sera enlevée.",
    source: "Gardiner 1935 — Pap. Chester Beatty III, r.8.7",
    status: "documenté",
  },
];

const BY_KEY = new Map(DREAM_MOTIFS.map((motif) => [motif.key, motif]));

export type OniromancieResult = {
  motifs: DreamMotif[];
  favorables: number;
  defavorables: number;
  sourceProfile: string;
  status: string;
};

export function identifyDreamMotifs(keys: string[]): OniromancieResult {
  const unique = Array.from(new Set(keys.filter(Boolean)));
  if (!unique.length) {
    throw new Error("Cochez au moins un motif observé dans le récit de rêve.");
  }
  const motifs = unique.map((key) => {
    const motif = BY_KEY.get(key);
    if (!motif) throw new Error(`Motif oniromantique inconnu : ${key}`);
    return motif;
  });
  return {
    motifs,
    favorables: motifs.filter((motif) => motif.verdict === "favorable").length,
    defavorables: motifs.filter((motif) => motif.verdict === "défavorable").length,
    sourceProfile: "Livre des rêves — Papyrus Chester Beatty III (édition Gardiner 1935)",
    status: "corpus_documenté_motifs_attestés",
  };
}
