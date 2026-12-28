/**
 * Repères du calendrier civil égyptien ancien pour l'Astralité pharaonique.
 *
 * Convention documentée : l'année civile égyptienne comporte 36 décades de
 * 10 jours (360 jours) suivies de 5 jours épagomènes (365 jours). La
 * convention canonique alexandrine fixe le 1er Thout (Nouvel An) au 19 juillet
 * julien, date du lever héliaque de Sothis. ORACLEK calcule une position
 * civile conventionnelle à partir d'une date grégorienne : c'est une
 * reconstruction moderne, explicitement signalée comme telle, et non une
 * procédure antique certaine.
 */
export const EGYPTIAN_MONTHS = [
  "Thout",
  "Phaophi",
  "Athyr",
  "Choiak",
  "Tybi",
  "Mechir",
  "Phamenôth",
  "Pharmouthi",
  "Pachons",
  "Payni",
  "Épiphi",
  "Mésoré",
] as const;

const EPAGOMENES = ["Osiris", "Horus", "Seth", "Isis", "Nephthys"] as const;

export const EPAGOMENE_DAYS = EPAGOMENES;

export function decadeOrdinal(n: number): string {
  if (n === 1) return "re";
  return "e";
}

export type AstraliteResult = {
  dateGregorienne: string;
  jourDuCycle: number;
  moisEgyptien: string;
  decada: string;
  positionCivile: string;
  cleReferentiel: string;
  jourEpagomene: string | null;
  convention: string;
  statut: string;
};

function ordinal(n: number): string {
  if (n === 1) return "re";
  return "e";
}

export function computeAstralite(dateIso: string): AstraliteResult {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso.trim());
  if (!match) {
    throw new Error("Renseignez une date de naissance valide (AAAA-MM-JJ).");
  }
  const date = new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateIso.trim()) {
    throw new Error("La date de naissance n'est pas valide.");
  }

  // Nouvel An civil : 19 juillet (convention canonique alexandrine).
  const reference = Date.UTC(date.getUTCFullYear(), 6, 19);
  let elapsed = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - reference;
  elapsed = Math.floor(elapsed / 86400000);
  if (elapsed < 0) {
    const previous = Date.UTC(date.getUTCFullYear() - 1, 6, 19);
    elapsed = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - previous) / 86400000);
  }
  const jourDuCycle = elapsed + 1; // 1..365

  if (jourDuCycle >= 361) {
    const index = jourDuCycle - 361; // 0..4
    const nom = EPAGOMENES[index];
    return {
      dateGregorienne: dateIso.trim(),
      jourDuCycle,
      moisEgyptien: "Jours épagomènes",
      decada: "Épagomène",
      positionCivile: `${index + 1}${ordinal(index + 1)} jour épagomène — ${nom}`,
      cleReferentiel: `Épagomène ${index + 1} — ${nom}`,
      jourEpagomene: `${index + 1}${ordinal(index + 1)} jour — ${nom}`,
      convention: "Année civile égyptienne de 365 jours, 1er Thout = 19 juillet (convention canonique alexandrine)",
      statut: "reconstruction_conventionnelle_a_verifier",
    };
  }

  const moisIndex = Math.floor((jourDuCycle - 1) / 30);
  const decadaIndex = Math.floor((jourDuCycle - 1) / 10) + 1;
  const mois = EGYPTIAN_MONTHS[moisIndex];
  const jourDansLaDecade = ((jourDuCycle - 1) % 10) + 1;
  const decada = `${decadaIndex}${ordinal(decadaIndex)} décade`;
  return {
    dateGregorienne: dateIso.trim(),
    jourDuCycle,
    moisEgyptien: mois,
    decada,
    positionCivile: `${mois} — ${decada} (jour ${jourDansLaDecade} de la décade)`,
    cleReferentiel: `${mois} — ${decada}`,
    jourEpagomene: null,
    convention: "Année civile égyptienne de 365 jours, 1er Thout = 19 juillet (convention canonique alexandrine)",
    statut: "reconstruction_conventionnelle_a_verifier",
  };
}
