/* Progression de la Formation (module du praticien) : les exercices du manuel
 * marqués comme réussis, conservés dans la base locale (une base, un poste). */
import { db } from "./db";

/** Numéros d'exercice réussis, avec leur date. */
export function progressionFormation(): Record<number, string> {
  const lignes = db.prepare("SELECT exercice, date FROM formation_progress").all() as {
    exercice: number;
    date: string;
  }[];
  return Object.fromEntries(lignes.map((ligne) => [ligne.exercice, ligne.date]));
}

/** Marque (ou démarque) un exercice comme réussi. */
export function marquerExercice(numero: number, reussi: boolean): void {
  if (reussi) {
    db.prepare(
      "INSERT INTO formation_progress(exercice, date) VALUES(?, ?) ON CONFLICT(exercice) DO UPDATE SET date=excluded.date",
    ).run(numero, new Date().toISOString());
  } else {
    db.prepare("DELETE FROM formation_progress WHERE exercice=?").run(numero);
  }
}
