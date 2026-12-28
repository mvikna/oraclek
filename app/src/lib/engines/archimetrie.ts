/* Archimétrie — l'architecture cosmologique animiste (Prof. Achiepo Yapó,
 * Archimétrie, Maison de Vie IKNA, 2026). Le module applique les primitives
 * AR-1 à AR-6 : conversion, tracé au cordeau, seked, volume et masse,
 * stabilité au tiers central, luminosité.
 */

const P = "/img/pictos";

export type ArchiUnit = {
  key: string;
  label: string;
  kind: "longueur" | "surface" | "volume" | "masse" | "temps";
  meters: number;
  note: string;
};

/* Table des unités — Archimétrie, chapitre 4. */
export const ARCHI_UNITS: ArchiUnit[] = [
  { key: "doigt", label: "Doigt (D)", kind: "longueur", meters: 0.0187, note: "1/28 de coudée" },
  { key: "paume", label: "Paume (P)", kind: "longueur", meters: 0.0747, note: "1/7 de coudée" },
  { key: "coudee", label: "Coudée royale (Cr)", kind: "longueur", meters: 0.523, note: "7 paumes = 28 doigts" },
  { key: "coudee_sacree", label: "Coudée sacrée (Cs)", kind: "longueur", meters: 0.535, note: "Cr × 365/356" },
  { key: "khet", label: "Khet (K)", kind: "longueur", meters: 52.3, note: "100 coudées" },
  { key: "iteru", label: "Iteru", kind: "longueur", meters: 10500, note: "20 000 coudées" },
  { key: "schoene", label: "Schoene", kind: "longueur", meters: 21000, note: "40 000 coudées" },
  { key: "setjat", label: "Setjat", kind: "surface", meters: 2735, note: "1 khet carré" },
  { key: "coudee_carree", label: "Coudée carrée", kind: "surface", meters: 0.275, note: "1 Cr²" },
  { key: "coudee_cube", label: "Coudée cubique", kind: "volume", meters: 0.143, note: "1 Cr³" },
  { key: "khar", label: "Khar", kind: "volume", meters: 0.095, note: "2/3 Cr³" },
  { key: "heqat", label: "Héqat", kind: "volume", meters: 0.00477, note: "1/30 Cr³" },
  { key: "m", label: "Mètre (m)", kind: "longueur", meters: 1, note: "unité moderne" },
  { key: "m2", label: "Mètre carré (m²)", kind: "surface", meters: 1, note: "unité moderne" },
  { key: "m3", label: "Mètre cube (m³)", kind: "volume", meters: 1, note: "unité moderne" },
  /* Mesures et posologie du manuel (chapitre 4, table 1) : le volume au ro et
     au hin, la masse au kité et au deben, le temps à l'heure et au jour. */
  { key: "ml", label: "Millilitre (mL)", kind: "volume", meters: 0.000001, note: "unité moderne" },
  { key: "litre", label: "Litre (L)", kind: "volume", meters: 0.001, note: "unité moderne" },
  { key: "ro", label: "Ro", kind: "volume", meters: 0.000014, note: "1/32 de hin ≈ 14 mL" },
  { key: "hin", label: "Hin", kind: "volume", meters: 0.00045, note: "32 ro ≈ 450 mL" },
  { key: "g", label: "Gramme (g)", kind: "masse", meters: 0.001, note: "unité moderne" },
  { key: "kg", label: "Kilogramme (kg)", kind: "masse", meters: 1, note: "unité moderne" },
  { key: "kite", label: "Kité (qedet)", kind: "masse", meters: 0.0091, note: "1/10 de deben ≈ 9,1 g" },
  { key: "deben", label: "Deben", kind: "masse", meters: 0.091, note: "10 kité ≈ 91 g" },
  { key: "heure", label: "Heure (ounout)", kind: "temps", meters: 1, note: "1/12 du jour ou de la nuit" },
  { key: "jour", label: "Jour (hrou)", kind: "temps", meters: 24, note: "24 heures" },
  { key: "renpet", label: "Année (renpet)", kind: "temps", meters: 8760, note: "365 jours : 12 mois de 30 j + 5 épagomènes" },
];

export type ArchiMaterial = {
  key: string;
  label: string;
  rho: number;
  rhoMin: number;
  rhoMax: number;
  sigma: string;
  usage: string;
  picto: string;
};

/* Table des matériaux — Archimétrie, chapitre 9. */
export const ARCHI_MATERIALS: ArchiMaterial[] = [
  { key: "calcaire", label: "Calcaire", rho: 2450, rhoMin: 2300, rhoMax: 2600, sigma: "30 à 60 MPa", usage: "Revêtement, blocs", picto: `${P}/archi_calcaire.png` },
  { key: "gres", label: "Grès", rho: 2300, rhoMin: 2000, rhoMax: 2600, sigma: "20 à 40 MPa", usage: "Temples, piliers", picto: `${P}/archi_gres.png` },
  { key: "granite", label: "Granite", rho: 2750, rhoMin: 2600, rhoMax: 2900, sigma: "100 à 250 MPa", usage: "Obélisques, linteaux", picto: `${P}/archi_granite.png` },
  { key: "brique", label: "Brique crue", rho: 1600, rhoMin: 1400, rhoMax: 1800, sigma: "2 à 5 MPa", usage: "Habitations, enceintes", picto: `${P}/archi_brique.png` },
];

export const ARCHI_TYPES = [
  { key: "pyramide", label: "Pyramide", picto: `${P}/archi_pyramide.png`, note: "base et hauteur" },
  { key: "obelisque", label: "Obélisque", picto: `${P}/archi_obelisque.png`, note: "base, sommet et hauteur" },
  { key: "temple", label: "Temple, salle", picto: `${P}/archi_temple.png`, note: "longueur, largeur, hauteur" },
  { key: "mur", label: "Mur, enceinte", picto: `${P}/archi_mur.png`, note: "longueur, hauteur, épaisseur" },
];

export const ARCHI_SOURCE =
  "Archimétrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026.";

const COUDEE = 0.523;
const C3 = COUDEE * COUDEE * COUDEE;

/* ————— Le canon des intentions —————
 * Le client ne connaît ni les principes ni les unités : il dit ce que
 * l'édifice doit être, et le système trace les cotes conformes à cette
 * intention. Chaque intention porte ses cotes en coudées royales, selon le
 * canon réellement employé sur les chantiers égyptiens :
 *   — pyramide : le profil de Giza, 5,5 paumes de recul par coudée de
 *     montée (hauteur = 7/11 de la base — 44, 110, 440 coudées) ;
 *   — obélisque : l'aiguille de dix hauteurs pour une largeur de base,
 *     sommet aux trois cinquièmes de la base ;
 *   — temple : la suite de la corde à treize nœuds (5-8-13, 13-21-34,
 *     34-55-89) — la longueur tient le rectangle d'or de la largeur (φ) ;
 *   — mur : l'enceinte porte sa hauteur au cinquième de sa longueur et son
 *     épaisseur au tiers de sa hauteur. */
export type ArchiIntention = {
  key: string;
  label: string;
  note: string;
  cotes: {
    base?: number;
    hauteur?: number;
    top?: number;
    longueur?: number;
    largeur?: number;
    epaisseur?: number;
  };
};

export const ARCHI_INTENTIONS: (ArchiIntention & { type: string })[] = [
  {
    type: "pyramide",
    key: "marqueur",
    label: "Marqueur mémoriel",
    note: "Cette marque honore une mémoire et sa base tient dans une cour",
    cotes: { base: 44, hauteur: 28 },
  },
  {
    type: "pyramide",
    key: "dynastie",
    label: "Monument dynastique",
    note: "Il se voit de loin et domine la plaine",
    cotes: { base: 110, hauteur: 70 },
  },
  {
    type: "pyramide",
    key: "merveille",
    label: "Merveille des générations",
    note: "Il se tient à l'échelle des grandes pyramides de Giza, avec le profil tenu depuis Khéops",
    cotes: { base: 440, hauteur: 280 },
  },
  {
    type: "obelisque",
    key: "jalon",
    label: "Jalon de porte",
    note: "Cette aiguille marque la porte et se lit depuis le chemin",
    cotes: { base: 2, hauteur: 20, top: 1.2 },
  },
  {
    type: "obelisque",
    key: "aiguille",
    label: "Aiguille de soleil",
    note: "La lumière du matin s'y pose et elle se voit du village tout entier",
    cotes: { base: 3, hauteur: 30, top: 1.8 },
  },
  {
    type: "obelisque",
    key: "signal",
    label: "Signal de capitale",
    note: "Il se dresse au-dessus des toits et signale la ville",
    cotes: { base: 5, hauteur: 50, top: 3 },
  },
  {
    type: "temple",
    key: "sanctuaire",
    label: "Sanctuaire de famille",
    note: "C'est une salle close pour la famille et ses rites",
    cotes: { longueur: 13, largeur: 8, hauteur: 5 },
  },
  {
    type: "temple",
    key: "communaute",
    label: "Temple de communauté",
    note: "La communauté y tient ses cultes et ses fêtes",
    cotes: { longueur: 34, largeur: 21, hauteur: 13 },
  },
  {
    type: "temple",
    key: "assemblee",
    label: "Grand temple d'assemblée",
    note: "Ses salles ont la taille des grands temples du Nil",
    cotes: { longueur: 89, largeur: 55, hauteur: 34 },
  },
  {
    type: "mur",
    key: "cloture",
    label: "Clôture de parcelle",
    note: "La parcelle est bornée et fermée",
    cotes: { longueur: 60, hauteur: 5, epaisseur: 2 },
  },
  {
    type: "mur",
    key: "enceinte",
    label: "Enceinte sacrée",
    note: "L'enceinte sépare le sacré du chemin",
    cotes: { longueur: 300, hauteur: 12, epaisseur: 4 },
  },
  {
    type: "mur",
    key: "rempart",
    label: "Rempart protecteur",
    note: "Il protège ce qui est derrière lui, à l'échelle des enceintes royales",
    cotes: { longueur: 800, hauteur: 20, epaisseur: 8 },
  },
];

/** Les intentions proposées pour un type d'édifice. */
export function intentionsPour(type: string): ArchiIntention[] {
  return (ARCHI_INTENTIONS as (ArchiIntention & { type: string })[]).filter(
    (item) => item.type === type,
  );
}

/** L'intention retenue pour un type ; défaut : la première de la liste. */
export function intentionDe(type: string, key?: string): ArchiIntention {
  const liste = intentionsPour(type);
  return liste.find((item) => item.key === key) ?? liste[0];
}

/* ————— Les cotes : moderne d'abord, mesure pharaonique entre parenthèses —————
 * Le client lit des mètres ; l'entrepreneur du cordeau lit des coudées. Les
 * deux lignes se répondent : c'est la même cote, dite dans les deux mesures. */

export function nombreFr(value: number, digits = 2): string {
  return value.toLocaleString("fr-FR", { maximumFractionDigits: digits });
}

/** Une longueur : mètres d'abord, coudées royales entre parenthèses. */
export function coteLongueur(coudees: number): { moderne: string; pharaonique: string } {
  return {
    moderne: `${nombreFr(coudees * COUDEE)} m`,
    pharaonique: `${nombreFr(coudees)} coudée${coudees > 1 ? "s" : ""}`,
  };
}

/** Un volume : m³ d'abord, coudées cubiques entre parenthèses. */
export function coteVolume(m3: number): { moderne: string; pharaonique: string } {
  const coudees = m3 / C3;
  return {
    moderne: `${nombreFr(m3, m3 >= 1000 ? 0 : 1)} m³`,
    pharaonique: `${nombreFr(coudees, coudees >= 1000 ? 0 : 1)} coudées cubiques`,
  };
}

/** Une masse en tonnes (densité du matériau notée à part). */
export function coteMasse(m3: number, rho: number): string {
  const tonnes = (m3 * rho) / 1000;
  return `${nombreFr(tonnes, tonnes >= 10000 ? 0 : 1)} t`;
}

/** Une mesure relevée sur site, en mètres, ramenée à la coudée du cordeau. */
export function metresEnCoudees(m: number): number {
  return m / COUDEE;
}

/** Nombre lu d'un champ de formulaire : vide → 0 (ou erreur si requis), valeur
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
  /* Lecture stricte : « 44O » ou « 12abc » sont des fautes de frappe, pas des
     nombres — parseFloat les lirait 44 et 12 ; on les refuse. */
  if (/^-\d+(?:\.\d+)?$/.test(brut)) {
    throw new Error(`${label} ne peut pas être négatif : « ${String(value).trim()} ».`);
  }
  if (!/^\d+(?:\.\d+)?$/.test(brut)) {
    throw new Error(`Valeur non numérique pour ${label} : « ${String(value).trim()} ».`);
  }
  return Number(brut);
}

/** AR-1 — conversion par la table des unités. */
export function convertArchi(value: number, fromKey: string, toKey: string): number | null {
  const from = ARCHI_UNITS.find((unit) => unit.key === fromKey);
  const to = ARCHI_UNITS.find((unit) => unit.key === toKey);
  if (!from || !to || from.kind !== to.kind) return null;
  return (value * from.meters) / to.meters;
}

/** AR-3 — seked : recul horizontal en paumes pour une coudée de montée. */
export function seked(baseCoudees: number, hauteurCoudees: number) {
  if (baseCoudees <= 0 || hauteurCoudees <= 0) return null;
  const s = (baseCoudees / 2 / hauteurCoudees) * 7;
  const angle = (Math.atan(7 / s) * 180) / Math.PI;
  return { s, angle };
}

/** AR-4 — volume en m³ selon la forme, dimensions en coudées. */
export function volumeArchi(
  type: string,
  base: number,
  hauteur: number,
  top: number,
  longueur: number,
  largeur: number,
  epaisseur: number,
): number {
  const b = base * COUDEE;
  const h = hauteur * COUDEE;
  const t = top * COUDEE;
  const L = longueur * COUDEE;
  const l = largeur * COUDEE;
  const e = epaisseur * COUDEE;
  if (type === "pyramide") return (1 / 3) * b * b * h;
  if (type === "obelisque") return (h / 3) * (b * b + b * t + t * t);
  if (type === "temple") return L * l * h;
  if (type === "mur") return L * h * e;
  return 0;
}

/** AR-5 — règle du tiers central : |M|/N < B/6. */
export function stabiliteArchi(B: number, N: number, M: number) {
  if (B <= 0 || N <= 0) return null;
  const ratio = Math.abs(M) / N;
  const limite = B / 6;
  const momentCritique = N * limite;
  return {
    ratio,
    limite,
    momentCritique,
    stable: ratio < limite,
  };
}

/** AR-7 — arpentage, formule de Héron : l'aire d'une parcelle triangulaire
 * se calcule par ses seuls côtés, sans angle — s = (a + b + c)/2,
 * A = √(s(s − a)(s − b)(s − c)). Exemple du manuel : 13-14-15 → s = 21, A = 84. */
export function heronArchi(a: number, b: number, c: number) {
  if (a <= 0 || b <= 0 || c <= 0) return null;
  if (a + b <= c || a + c <= b || b + c <= a) return { valide: false as const, demiPerimetre: 0, aire: 0 };
  const demiPerimetre = (a + b + c) / 2;
  const aire = Math.sqrt(demiPerimetre * (demiPerimetre - a) * (demiPerimetre - b) * (demiPerimetre - c));
  return { valide: true as const, demiPerimetre, aire };
}

/** AR-8 — proportions sacrées : nombre d'or φ = (1 + √5)/2 ≈ 1,618, rectangle
 * d'or, rapport √2 (carré et sa diagonale) et gamme des triplets pythagoriciens
 * (a = m² − n², b = 2mn, c = m² + n²). */
export function proportionsArchi(longueur: number) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const racine2 = Math.sqrt(2);
  return {
    phi,
    racine2,
    rectangleOrLong: longueur * phi,
    rectangleOrLarge: longueur,
    diagonaleCarre: longueur * racine2,
    triplets: [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [20, 21, 29],
    ],
  };
}

/** AR-6 — luminosité : L(x) = L0 · exp(−x/λ). */
export function luminositeArchi(L0: number, lambda: number, x: number): number | null {
  if (L0 <= 0 || lambda <= 0 || x < 0) return null;
  return L0 * Math.exp(-x / lambda);
}

export type ArchiCote = {
  key: string;
  label: string;
  moderne: string;
  pharaonique: string;
};

export type ArchiConstruction = {
  usage: "construction";
  type: { key: string; label: string; picto: string };
  intention: { key: string; label: string; note: string };
  materiau: { key: string; label: string; picto: string; sigma: string; usage: string };
  lumiere: { key: string; label: string; note: string } | null;
  cotes: ArchiCote[];
  volume: { moderne: string; pharaonique: string } | null;
  masse: string | null;
  pente: string | null;
  assise: string | null;
  eclairement: string | null;
  diagnostic: string;
  prescription: string;
  conseil: string;
  source: string;
};

/* La lumière demandée pour un temple : la profondeur de la salle décroît la
 * lumière (AR-6) — l'ambiance choisie règle la décroissance, le système la
 * vérifie au fond de la salle. */
export const ARCHI_LUMIERES = [
  {
    key: "penombre",
    label: "Pénombre sacrée",
    note: "Une lueur de bougie éclaire le fond et le mystère garde la salle",
    rapport: 10,
  },
  {
    key: "clarte",
    label: "Clarté mesurée",
    note: "On y lit les gestes sans jamais voir la sortie",
    rapport: 7,
  },
  {
    key: "jour",
    label: "Baigné de lumière",
    note: "La salle tient le plein jour des cours ouvertes",
    rapport: 4.6,
  },
] as const;

export type ArchiLumiere = (typeof ARCHI_LUMIERES)[number]["key"];

const L0_PLEIN_JOUR = 100000; /* lux — le plein jour à l'entrée. */

/** Conseil de construction : le client décrit ce que l'édifice doit être, le
 * système trace les cotes conformes — en mètres, la mesure pharaonique
 * réellement utilisée entre parenthèses. */
export function constructionArchi(input: {
  type: string;
  intention?: string;
  materiau: string;
  lumiere?: string;
}): ArchiConstruction {
  const type = ARCHI_TYPES.find((item) => item.key === input.type) ?? ARCHI_TYPES[0];
  const intention = intentionDe(type.key, input.intention);
  const materiau = ARCHI_MATERIALS.find((item) => item.key === input.materiau) ?? ARCHI_MATERIALS[0];
  /* Le libellé court : « Temple, salle » se dit « temple » dans la lecture. */
  const edifice = type.label.split(",")[0].toLowerCase();
  const c = intention.cotes;
  const base = c.base ?? 0;
  const hauteur = c.hauteur ?? 0;
  const top = c.top ?? base * 0.6;
  const longueur = c.longueur ?? 0;
  const largeur = c.largeur ?? 0;
  const epaisseur = c.epaisseur ?? 0;

  /* Les cotes du canon, dites dans les deux mesures. */
  const cotes: ArchiCote[] = [];
  if (base > 0 && type.key !== "temple" && type.key !== "mur") {
    const cote = coteLongueur(base);
    cotes.push({ key: "base", label: "Base", ...cote });
  }
  if (type.key === "obelisque") {
    const cote = coteLongueur(top);
    cotes.push({ key: "top", label: "Côté au sommet", ...cote });
  }
  if (longueur > 0) {
    const cote = coteLongueur(longueur);
    cotes.push({ key: "longueur", label: "Longueur", ...cote });
  }
  if (largeur > 0) {
    const cote = coteLongueur(largeur);
    cotes.push({ key: "largeur", label: "Largeur", ...cote });
  }
  if (hauteur > 0) {
    const cote = coteLongueur(hauteur);
    cotes.push({ key: "hauteur", label: "Hauteur", ...cote });
  }
  if (epaisseur > 0) {
    const cote = coteLongueur(epaisseur);
    cotes.push({ key: "epaisseur", label: "Épaisseur", ...cote });
  }

  const volume = volumeArchi(type.key, base, hauteur, top, longueur, largeur, epaisseur);
  const vol = volume > 0 ? coteVolume(volume) : null;
  const masse = volume > 0 ? coteMasse(volume, materiau.rho) : null;

  /* La pente : degrés d'abord, seked du canon entre parenthèses. */
  const sk = seked(base, hauteur);
  const pente =
    sk && (type.key === "pyramide" || type.key === "obelisque")
      ? `${nombreFr(sk.angle, 1)}° (${nombreFr(sk.s, 2)} paumes de recul par coudée de montée)`
      : null;

  /* L'assise : la règle du tiers central dit le décentrement que la base
     reprend sans ouvrir le joint — B/6, un tiers de la demi-base. */
  const B = (base > 0 ? base : largeur > 0 ? largeur : epaisseur) * COUDEE;
  const assise =
    B > 0
      ? `La charge peut glisser jusqu'à ${nombreFr(B / 6)} m (${nombreFr(B / 6 / COUDEE)} coudées) du centre sans ouvrir le joint. C'est la règle du tiers central : un tiers de la base.`
      : null;

  /* La lumière du temple : l'ambiance choisie règle la décroissance, la
     vérification se fait au fond de la salle (profondeur = longueur). */
  const lumiereDef = type.key === "temple" ? ARCHI_LUMIERES.find((item) => item.key === input.lumiere) ?? ARCHI_LUMIERES[1] : null;
  let eclairement: string | null = null;
  if (lumiereDef && longueur > 0) {
    const L = longueur * COUDEE;
    const lux = luminositeArchi(L0_PLEIN_JOUR, L / lumiereDef.rapport, L);
    eclairement = lux !== null
      ? `Au fond de la salle, à ${nombreFr(L)} m de l'entrée, il reste environ ${Math.round(lux).toLocaleString("fr-FR")} lux. ${lumiereDef.note}.`
      : null;
  }

  const cotesDites = cotes
    .map((cote) => `${cote.label.toLowerCase()} ${cote.moderne} (${cote.pharaonique})`)
    .join(", ");

  const diagnostic = [
    `Votre intention est la suivante : ${intention.label}. ${intention.note}.`,
    `Le tracé qui y répond est celui de l'édifice suivant : ${type.label}, en ${materiau.label.toLowerCase()}. Ses cotes sont les suivantes : ${cotesDites}.`,
    vol && masse
      ? `Le volume s'établit à ${vol.moderne} (${vol.pharaonique}) pour une masse de ${masse} de ${materiau.label.toLowerCase()}.`
      : "",
    pente ? `La pente se règle à ${pente}. C'est le profil du canon, tenu du premier trait au sommet.` : "",
  ].filter(Boolean).join(" ");

  const prescriptions: string[] = [
    type.key === "pyramide" || type.key === "obelisque"
      ? `Tracé d'abord : la base carrée se tient au cordeau à treize nœuds, segments 3, 4 et 5, où l'angle droit se tient seul. La pente se monte à ${pente ?? "celle du canon"} et se revérifie à chaque étape de la montée.`
      : `Tracé d'abord : le rectangle se tient au cordeau à treize nœuds, segments 3, 4 et 5, où l'angle droit se tient seul${type.key === "temple" ? ", et la longueur tient le rectangle d'or de la largeur (φ ≈ 1,618)" : ""}.`,
    `Le matériau retenu est le ${materiau.label.toLowerCase()}. Il porte ${materiau.sigma} en compression et son usage est le suivant : ${materiau.usage.toLowerCase()}. La pierre aime la compression et craint la traction : les joints restent pleins et à vif.`,
    assise ? `Pour l'assise, ${assise.charAt(0).toLocaleLowerCase("fr") + assise.slice(1)}` : "",
    eclairement
      ? `Pour la lumière, ${eclairement.charAt(0).toLocaleLowerCase("fr") + eclairement.slice(1)} Les ouvertures se prévoient avant de fermer la salle.`
      : "",
  ].filter(Boolean);

  /* Conseil propre au client : SON intention, SON matériau, SA lumière —
     avec la conduite des deux mesures qui fait vivre le chantier. */
  const conseilParts: string[] = [
    `Votre ${edifice} vise l'objectif suivant : ${intention.label}. Gardez ces cotes au carnet de chantier telles quelles. Ce sont elles qui se re-tracent au cordeau à chaque étape, jamais des cotes improvisées.`,
    `Le carnet tient les deux mesures l'une à côté de l'autre : les mètres pour commander et vérifier aujourd'hui, la mesure du cordeau (la coudée) pour parler aux tailleurs de pierre. Les deux lignes se répondent et aucune ne corrige l'autre.`,
  ];
  if (pente) {
    conseilParts.push(
      `La pente réglée à ${pente} se contrôle au cordeau dès les premières assises. Le profil qui dérive se corrige tôt : après dix assises, il ne se corrige plus.`,
    );
  }
  if (eclairement) {
    conseilParts.push(
      `Votre demande de ${lumiereDef?.label.toLowerCase()} se juge au fond de la salle, pas à la porte. Avant de fermer le toit, passez au fond à midi : la lueur que vous y trouvez est celle que vous avez demandée.`,
    );
  }
  conseilParts.push(
    `Avant le premier bloc, faites confirmer ces cotes sur le terrain par l'architecte responsable : le tracé précède la pierre, et la décision reste sur site.`,
  );

  return {
    usage: "construction",
    type: { key: type.key, label: type.label, picto: type.picto },
    intention: { key: intention.key, label: intention.label, note: intention.note },
    materiau: { key: materiau.key, label: materiau.label, picto: materiau.picto, sigma: materiau.sigma, usage: materiau.usage },
    lumiere: lumiereDef ? { key: lumiereDef.key, label: lumiereDef.label, note: lumiereDef.note } : null,
    cotes,
    volume: vol,
    masse,
    pente,
    assise,
    eclairement,
    diagnostic,
    prescription: prescriptions.join(" "),
    conseil: conseilParts.join(" "),
    source:
      "Archimétrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (chapitres 4, 9, 12 à 17) : canon des cotes, cordeau à treize nœuds, règle du tiers central et éclairement des salles.",
  };
}
