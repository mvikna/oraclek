/* Coordonnées officielles de la Maison de Vie IKNA et repères du parcours
 * Auto-Consultation destiné au grand public. */

export const MAISON_DE_VIE = {
  nom: "Maison de Vie IKNA",
  praticien: "Prof. ACHIEPO Yapo",
  telephone: "(+225) 07 08 88 33 78",
  telephoneLien: "tel:+2250708883378",
  email: "kamite.komian@gmail.com",
  emailLien: "mailto:kamite.komian@gmail.com",
} as const;

/** Cadre enregistré sur les consultations issues du parcours public. */
export const CADRE_AUTO_CONSULTATION = "Auto-Consultation";

/** Ancien libellé conservé pour reconnaître les consultations déjà enregistrées. */
const CADRE_AUTO_CONSULTATION_LEGACY = "Auto-Conseil";

/** Reconnaît une consultation issue du parcours public, quel que soit le libellé
 * de son cadre (actuel ou antérieur). */
export function estCadreAutoConsultation(cadre: string | null | undefined): boolean {
  return cadre === CADRE_AUTO_CONSULTATION || cadre === CADRE_AUTO_CONSULTATION_LEGACY;
}

export const MENTION_AUTO_CONSULTATION =
  "Le parcours Auto-Consultation est un outil de première orientation destiné au grand public. Il délivre un diagnostic et ne remplace pas la consultation d'un Prêtre Guérisseur Komian ni d'un Oracle Tradipraticien Professionnel.";

/** Message de renvoi affiché à la place des prescriptions (traitements, remèdes, rituels). */
export const MENTION_PRESCRIPTIONS_AUTO_CONSULTATION =
  "L'Auto-Consultation se limite au diagnostic : les traitements, remèdes et rituels ne sont pas délivrés ici. Pour recevoir une prescription, adressez-vous à un Prêtre Guérisseur Komian ou à un Oracle Tradipraticien Professionnel.";
