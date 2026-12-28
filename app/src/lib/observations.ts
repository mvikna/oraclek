/* Champ « Observation » — configurations recherchées ou identifiables, par méthode.
 *
 * Principes :
 * - ne jamais confondre la CONFIGURATION observée (forme du résultat) avec le
 *   DÉROULEMENT du tirage (la façon dont le résultat est apparu) ;
 * - chaque case remonte une information utile à l'interprétation, y compris les
 *   attentes du consultant (ce qu'il vient chercher) ;
 * - les catégories communes (contexte, attentes) s'appliquent à toutes les méthodes.
 */

export type ObservationItem = {
  key: string;
  label: string;
  detail?: string;
  picto: string;
};

export type ObservationCategory = {
  key: string;
  title: string;
  hint: string;
  items: ObservationItem[];
};

export type ObservationGroup = "dream" | "astral" | "medecine" | "architecture";

const GROUP_OF_SYSTEM: Record<string, ObservationGroup> = {
  "Oniromancie pharaonique": "dream",
  "Astralité pharaonique": "astral",
  "Médicométrie": "medecine",
  "Archimétrie": "architecture",
};

/* ————— Catégories communes ————— */

const CONTEXTE: ObservationCategory = {
  key: "contexte",
  title: "Contexte de la consultation",
  hint: "Conditions dans lesquelles la question a été posée.",
  items: [
    { key: "ctx_question_claire", label: "Question claire", detail: "formulée sans détour", picto: "/img/pictos/obs_comportement.png" },
    { key: "ctx_consultant_anxieux", label: "Consultant anxieux", picto: "/img/pictos/obs_ctx_anxieux.png" },
    { key: "ctx_consultant_silencieux", label: "Consultant silencieux", picto: "/img/pictos/obs_ctx_silencieux.png" },
    { key: "ctx_tiers_present", label: "Tiers présent", detail: "accompagnant, famille", picto: "/img/pictos/obs_ctx_tiers.png" },
    { key: "ctx_demande_urgente", label: "Demande urgente", picto: "/img/pictos/obs_ctx_urgence.png" },
  ],
};

const ATTENTES: ObservationCategory = {
  key: "attentes",
  title: "Attentes de l'interprétation",
  hint: "Ce que le consultant vient chercher : oriente le niveau de réponse attendu.",
  items: [
    { key: "att_reponse_directe", label: "Réponse directe", detail: "oui / non", picto: "/img/pictos/obs_att_reponse.png" },
    { key: "att_delai", label: "Délai ou échéance", detail: "quand ?", picto: "/img/pictos/obs_att_delai.png" },
    { key: "att_conduite", label: "Conduite à tenir", detail: "quoi faire ?", picto: "/img/pictos/obs_att_conduite.png" },
    { key: "att_protection", label: "Protection ou purification", picto: "/img/pictos/cadre_spirituelle.png" },
    { key: "att_offrande", label: "Offrande ou gratitude", picto: "/img/pictos/obs_att_offrande.png" },
    { key: "att_confirmation", label: "Confirmation par un second tirage", picto: "/img/pictos/obs_att_confirmation.png" },
  ],
};

/* ————— Rêve ————— */

const DREAM_DEROULEMENT: ObservationCategory = {
  key: "deroulement",
  title: "Déroulement du rêve",
  hint: "Conditions du rêve et de son récit — les motifs cochés à l'étape 2 constituent la configuration.",
  items: [
    { key: "reve_raconte_reveil", label: "Rêve raconté au réveil", picto: "/img/pictos/obs_reve_raconte.png" },
    { key: "reve_repete", label: "Rêve répété", picto: "/img/pictos/obs_reve_repete.png" },
    { key: "reve_ancien", label: "Rêve ancien", picto: "/img/pictos/obs_reve_ancien.png" },
  ],
};

/* ————— Astralité pharaonique ————— */

const ASTRAL_CONFIGURATION: ObservationCategory = {
  key: "configuration",
  title: "Configuration observée",
  hint: "Données célestes utilisées pour établir la position.",
  items: [
    { key: "cfg_position_calculee", label: "Position calculée", detail: "à partir de la date", picto: "/img/pictos/sys_astralite.png" },
    { key: "cfg_observation_directe", label: "Observation directe du ciel", picto: "/img/pictos/obs_cfg_obs_directe.png" },
    { key: "cfg_evenement_celeste", label: "Événement céleste associé", picto: "/img/pictos/obs_cfg_evenement.png" },
  ],
};

const ASTRAL_DONNEES: ObservationCategory = {
  key: "deroulement",
  title: "Données de naissance",
  hint: "Fiabilité des informations fournies pour le calcul.",
  items: [
    { key: "der_naissance_connue", label: "Date de naissance connue", picto: "/img/pictos/obs_der_naissance.png" },
    { key: "der_heure_connue", label: "Heure de naissance connue", picto: "/img/pictos/obs_der_heure.png" },
  ],
};

/* ————— Médecine et Architecture : l'observation est portée par leurs
   formulaires propres (cas, examens, mesures) — catégories communes seules. ————— */

const MEDECINE_EXAMEN: ObservationCategory = {
  key: "configuration",
  title: "Examen consigné",
  hint: "L'examen adapté et le motif consignés dans le formulaire Médicométrie.",
  items: [
    { key: "cfg_cas_consigne", label: "Cas de la table consigné", picto: "/img/pictos/med_khat.png" },
    { key: "cfg_exam_adapte", label: "Examen adapté consigné", picto: "/img/pictos/med_ib.png" },
    { key: "cfg_gravite", label: "Signe de gravité consigné", picto: "/img/pictos/med_verdict_defavorable.png" },
  ],
};

const MEDECINE_CONDUITE: ObservationCategory = {
  key: "deroulement",
  title: "Conduite observée",
  hint: "Comportement du patient pendant l'examen.",
  items: [
    { key: "der_patient_alite", label: "Patient alité", picto: "/img/pictos/med_ka.png" },
    { key: "der_patient_aggite", label: "Patient agité ou douloureux", picto: "/img/pictos/med_verdict_incertain.png" },
  ],
};

const ARCHI_MESURES: ObservationCategory = {
  key: "configuration",
  title: "Ouvrage mesuré",
  hint: "Type d'ouvrage et mesures consignés dans le formulaire Archimétrie.",
  items: [
    { key: "cfg_ouvrage_type", label: "Type d'ouvrage consigné", picto: "/img/pictos/archi_pyramide.png" },
    { key: "cfg_mesures_consignees", label: "Mesures consignées", picto: "/img/pictos/archi_cordeau.png" },
    { key: "cfg_stabilite", label: "Contrôle de stabilité", picto: "/img/pictos/archi_cordeau.png" },
  ],
};

const CATEGORIES_BY_GROUP: Record<ObservationGroup, ObservationCategory[]> = {
  dream: [DREAM_DEROULEMENT, CONTEXTE, ATTENTES],
  astral: [ASTRAL_CONFIGURATION, ASTRAL_DONNEES, CONTEXTE, ATTENTES],
  medecine: [MEDECINE_EXAMEN, MEDECINE_CONDUITE, CONTEXTE, ATTENTES],
  architecture: [ARCHI_MESURES, CONTEXTE, ATTENTES],
};

export function observationGroupFor(system: string): ObservationGroup {
  return GROUP_OF_SYSTEM[system] ?? "astral";
}

export function observationCategoriesFor(system: string): ObservationCategory[] {
  return CATEGORIES_BY_GROUP[observationGroupFor(system)];
}

/* Index plat : clé → libellé, pour relire les observations enregistrées. */
const ALL_ITEMS: ObservationItem[] = Object.values(CATEGORIES_BY_GROUP)
  .flat()
  .flatMap((category) => category.items);

const LABELS: Record<string, ObservationItem> = {};
for (const item of ALL_ITEMS) LABELS[item.key] = item;

export function observationItem(key: string): ObservationItem | null {
  return LABELS[key] ?? null;
}

/** Relit une valeur enregistrée (clés séparées par des virgules) et renvoie les libellés. */
export function observationSummary(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((key) => LABELS[key]?.label ?? key)
    .join(", ");
}
