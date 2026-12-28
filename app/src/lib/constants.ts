export const MODULES = {
  astromancie: {
    label: "Stellométrie",
    description: "Table des 36 décans : décan de naissance et lecture du jour",
    systems: ["Astralité pharaonique"],
  },
  oniromancie: {
    label: "Onirométrie",
    description: "Table oniroscopique : motifs documentés des songes",
    systems: ["Oniromancie pharaonique"],
  },
  archimetrie: {
    label: "Archimétrie",
    description: "L'architecture sacrée : mesure, tracé et stabilité",
    systems: ["Archimétrie"],
  },
  medicometrie: {
    label: "Médicométrie",
    description: "La médecine par les oracles : triple verdict et formulaire",
    systems: ["Médicométrie"],
  },
} as const;

export type ModuleKey = keyof typeof MODULES;

export const CONSULT_GROUPS = {
  astromancie: {
    label: "Stellométrie",
    module: "astromancie",
    description: "Table des 36 décans : décan de naissance et lecture du jour",
    systems: ["Astralité pharaonique"],
    symbol: "✶",
    image: "/img/pictos/sys_astralite.png",
    accent: "#073c7c",
    pattern: "stars",
    domain: "divination",
  },
  oniromancie: {
    label: "Onirométrie",
    module: "oniromancie",
    description: "Table oniroscopique : motifs documentés des songes",
    systems: ["Oniromancie pharaonique"],
    symbol: "☾",
    image: "/img/pictos/sys_oniromancie.png",
    accent: "#5b125e",
    pattern: "moon",
    domain: "divination",
  },
  archimetrie: {
    label: "Archimétrie",
    module: "archimetrie",
    description: "L'architecture sacrée : mesure, tracé au cordeau, seked et stabilité",
    systems: ["Archimétrie"],
    symbol: "⛪",
    image: "/img/pictos/archi_pyramide.png",
    accent: "#b45309",
    pattern: "diagonal",
    domain: "ingenierie",
  },
  medicometrie: {
    label: "Médicométrie",
    module: "medicometrie",
    description: "La médecine par les oracles : triple verdict et formulaire thérapeutique",
    systems: ["Médicométrie"],
    symbol: "⚕",
    image: "/img/pictos/med_ib.png",
    accent: "#0f766e",
    pattern: "dots",
    domain: "ingenierie",
  },
} as const;

/* Deux domaines : la Divination (les oracles) et l'Ingénierie
   (Médicométrie et Archimétrie, l'oracle appliqué). */
export type ConsultDomain = "divination" | "ingenierie";

export const CONSULT_DOMAINS: { key: ConsultDomain; label: string; description: string }[] = [
  { key: "divination", label: "Divination", description: "Les oracles : Stellométrie et Onirométrie" },
  { key: "ingenierie", label: "Ingénierie", description: "Médicométrie et Archimétrie : la médecine par les oracles et l'architecture sacrée" },
];

export type ConsultGroupKey = keyof typeof CONSULT_GROUPS;

export function isConsultGroup(value: string): value is ConsultGroupKey {
  return value in CONSULT_GROUPS;
}

export const CADRES = [
  "Consultation personnelle",
  "Consultation familiale",
  "Consultation professionnelle",
  "Consultation spirituelle",
  "Suivi",
  "Autre",
];

export const AGE_RANGES = [
  "Non renseigné",
  "0–9",
  "10–19",
  "20–29",
  "30–39",
  "40–49",
  "50–59",
  "60–69",
  "70–79",
  "80 ans et plus",
];

export const QUESTION_THEMES = [
  "Non précisé",
  "Santé",
  "Travail et carrière",
  "Couple et relations",
  "Famille et enfants",
  "Argent et biens",
  "Études et formation",
  "Migration et déplacement",
  "Spiritualité et protection",
  "Justice et conflits",
  "Autre",
];

export const LOCATIONS = [
  "Abidjan – Cocody",
  "Abidjan – Yopougon",
  "Abidjan – Abobo",
  "Abidjan – Adjamé",
  "Abidjan – Plateau",
  "Abidjan – Marcory",
  "Abidjan – Treichville",
  "Abidjan – Koumassi",
  "Abidjan – Port-Bouët",
  "Abidjan – Attinguier",
  "Abidjan – Bingerville",
  "Abidjan – Songon",
  "Abidjan – Anyama",
  "Bouaké",
  "Daloa",
  "Korhogo",
  "San-Pédro",
  "Yamoussoukro",
  "Man",
  "Gagnoa",
  "Divo",
  "Autre",
];

export const MAX_PARTICIPANTS = [1, 2, 3, 5, 10, 20, 50];

export const SYSTEM_VISUALS: Record<
  string,
  { symbol: string; image: string; accent: string; tagline: string; pattern: string }
> = {
  "Astralité pharaonique": { symbol: "✶", image: "/img/pictos/sys_astralite.png", accent: "#1d4ed8", tagline: "Décans, cycles et observations célestes", pattern: "stars" },
  "Oniromancie pharaonique": { symbol: "☾", image: "/img/pictos/sys_oniromancie.png", accent: "#6d28d9", tagline: "Récits de rêve et motifs documentés", pattern: "moon" },
  "Médicométrie": { symbol: "⚕", image: "/img/pictos/med_ib.png", accent: "#0f766e", tagline: "Examen adapté, triple verdict et formulaire", pattern: "dots" },
  "Archimétrie": { symbol: "△", image: "/img/pictos/archi_pyramide.png", accent: "#b45309", tagline: "Mesure, tracé au cordeau et stabilité", pattern: "diagonal" },
};

export const STATUSES = ["à vérifier", "documenté", "validé", "contesté"];

export function moduleLabel(module: string): string {
  /* Les anciens enregistrements de Géomancie (retirée) restent lisibles dans
     l'historique, clairement étiquetés. */
  if (module === "geomancie") return "Géomancie (retirée)";
  return (MODULES as Record<string, { label: string }>)[module]?.label ?? module;
}

/* Les systèmes sont conservés en base sous leur nom traditionnel
   (Astralité pharaonique, Oniromancie pharaonique) ; ils s'affichent
   sous le nom de leur discipline opératoire (Stellométrie, Onirométrie). */
export function systemLabel(system: string): string {
  if (system === "Astralité pharaonique") return "Stellométrie";
  if (system === "Oniromancie pharaonique") return "Onirométrie";
  return system;
}

/* Nom affiché sous les cartes de domaine (texte doré) : le nom traditionnel
   en base reste inchangé, seule la présentation change. */
export function systemCardLabel(system: string): string {
  if (system === "Astralité pharaonique") return "Astromancie pharaonique";
  if (system === "Médicométrie") return "Médecine pharaonique";
  if (system === "Archimétrie") return "Architecture pharaonique";
  return system;
}

/* Domaine d'appartenance d'un module : Divination ou Ingénierie. */
export function domainLabel(module: string): string {
  if (module === "astromancie" || module === "oniromancie" || module === "geomancie") {
    return module === "geomancie" ? "Divination (retirée)" : "Divination";
  }
  if (module === "medicometrie" || module === "archimetrie") return "Ingénierie";
  return module;
}

export function isKnownModule(module: string): module is ModuleKey {
  return module in MODULES;
}

export function systemModule(system: string): ModuleKey | null {
  for (const [key, value] of Object.entries(MODULES)) {
    if ((value.systems as readonly string[]).includes(system)) return key as ModuleKey;
  }
  return null;
}
