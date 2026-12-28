/* Sondage du conseil stellométrique pour calibrer les tests. */
import { conseilStellometrique, ACTIVITES } from "../src/lib/engines/stellometrie";

const naissance = "1990-05-08"; // jour du cycle ?
const cas: Array<[string, string, string]> = [
  ["voyage", "2027-01-10", "2027-01-24"],
  ["mariage", "2027-01-10", "2027-01-24"],
  ["signature", "2027-02-05", "2027-02-05"],
  ["cloture", "2027-03-01", "2027-03-14"],
  ["commerce", "2027-01-10", "2027-01-10"],
  ["justice", "2027-01-10", "2027-01-10"],
];

for (const [act, debut, fin] of cas) {
  const c = conseilStellometrique({
    birthDate: naissance,
    activiteKey: act,
    dateDebut: debut,
    dateFin: fin,
    dateConsultation: "2026-12-27",
  });
  console.log(
    `${act} ${debut}→${fin} : ${c.verdict} (${c.verdictLabel}) | recommandé ${c.jourRecommande?.dateIso} (${c.jourRecommande?.statut}) | report ${c.jourReporte?.dateIso ?? "—"} | secondaires ${c.joursSecondaires.length}`,
  );
}
console.log("naissance 1990-05-08 →", conseilStellometrique({ birthDate: naissance, activiteKey: "voyage", dateDebut: "2027-01-10", dateConsultation: "2026-12-27" }).diagnostic.slice(0, 160));
const epi = conseilStellometrique({ birthDate: "2026-07-15", activiteKey: "voyage", dateDebut: "2027-01-10", dateFin: "2027-01-14", dateConsultation: "2026-12-27" });
console.log("épagomène naissance :", epi.verdict, "| epago:", epi.epagomeneNaissance);
const plage60 = conseilStellometrique({ birthDate: naissance, activiteKey: "voyage", dateDebut: "2027-01-01", dateFin: "2027-03-01", dateConsultation: "2026-12-27" });
console.log("plage 60 jours :", plage60.verdict, plage60.jours.length, "jours évalués");
console.log("activités :", ACTIVITES.length);
