"use client";

/* Les dix étapes de la consultation complète (table 23 du manuel), avec
 * l'écran de l'application qui porte chacune et une case « faite » conservée
 * sur ce poste (une base, un poste). */

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

type Etape = {
  numero: number;
  titre: string;
  resultat: string;
  registre: "corps" | "nuit" | "ciel" | "acte";
  ecran: { href: string; label: string };
};

const ETAPES: Etape[] = [
  { numero: 1, titre: "Accueillir", resultat: "Cadre, confiance, identité.", registre: "corps", ecran: { href: "/clients", label: "Registre des clients" } },
  { numero: 2, titre: "Interroger", resultat: "Motif, histoire, antécédents.", registre: "corps", ecran: { href: "/consult/medicometrie", label: "Médecine pharaonique — objectif et patient" } },
  { numero: 3, titre: "Examiner", resultat: "Cinq temps, signes vitaux.", registre: "corps", ecran: { href: "/consult/medicometrie", label: "Table des cas et examen adapté" } },
  { numero: 4, titre: "Formuler le verdict", resultat: "Favorable, incertain, défavorable.", registre: "corps", ecran: { href: "/consult/medicometrie", label: "Verdict et prescription" } },
  { numero: 5, titre: "Décider le traitement", resultat: "Remède, dose, durée, voie.", registre: "corps", ecran: { href: "/consult/medicometrie", label: "Fiche du remède et mode de prise" } },
  { numero: 6, titre: "Consigner le songe", resultat: "Récit, date, heure, impressions.", registre: "nuit", ecran: { href: "/consult/oniromancie", label: "Onirométrie — consignation du songe" } },
  { numero: 7, titre: "Lire le songe", resultat: "Classe, polarité, indice.", registre: "nuit", ecran: { href: "/consult/oniromancie", label: "Images du songe et lecture" } },
  { numero: 8, titre: "Dater le moment", resultat: "Décan, phase, statut.", registre: "ciel", ecran: { href: "/consult/astromancie", label: "Stellométrie — la date et le ciel du jour" } },
  { numero: 9, titre: "Calculer le triplet", resultat: "(décan, phase, statut).", registre: "ciel", ecran: { href: "/consult/astromancie", label: "Repères techniques : triplet du ciel et I(j)" } },
  { numero: 10, titre: "Prescrire et suivre", resultat: "Ordonnance, explications, rendez-vous.", registre: "acte", ecran: { href: "/appointments/new", label: "Rendez-vous de suivi" } },
];

const REGISTRES: Record<Etape["registre"], { label: string; couleur: string }> = {
  corps: { label: "Le corps", couleur: "bg-[#f2faf4] text-[#2f5d3a] border-[#9fc7a8]/60" },
  nuit: { label: "La nuit", couleur: "bg-[#eef2ff] text-[#1e3a8a] border-[#c7d2fe]/70" },
  ciel: { label: "Le ciel", couleur: "bg-[#fffaf0] text-[#8a6d1f] border-[#e7cf8a]/70" },
  acte: { label: "L'acte", couleur: "bg-[#fdf1e7] text-[#9a3412] border-[#f5c9a8]/70" },
};

export function ConsultationComplete({ clientId, clientNom }: { clientId: number | null; clientNom: string | null }) {
  const cle = `oraclek:consultation-complete${clientId ? `:${clientId}` : ""}`;
  const [faites, setFaites] = useState<Record<number, boolean>>({});
  const [prete, setPrete] = useState(false);
  const [registre, setRegistre] = useState<Etape["registre"]>("corps");

  useEffect(() => {
    try {
      setFaites(JSON.parse(window.localStorage.getItem(cle) ?? "{}") as Record<number, boolean>);
    } catch {
      setFaites({});
    }
    setPrete(true);
  }, [cle]);

  function basculer(numero: number) {
    const suivant = { ...faites, [numero]: !faites[numero] };
    setFaites(suivant);
    try {
      window.localStorage.setItem(cle, JSON.stringify(suivant));
    } catch {
      /* stockage indisponible : la case reste le temps de la page */
    }
  }

  const nombre = Object.values(faites).filter(Boolean).length;
  const suffixe = clientId ? `?client_id=${clientId}` : "";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e7e2d8] bg-white px-4 py-3">
        <p className="text-sm text-[#374151]">
          {clientNom ? (
            <>
              Client : <span className="font-semibold text-[#1e1b4b]">{clientNom}</span> — la progression reste sur ce poste.
            </>
          ) : (
            <>
              Aucun client sélectionné :{" "}
              <Link href="/clients" className="font-semibold text-[#1e3a8a] underline">
                choisir un client
              </Link>{" "}
              pour préremplir les formulaires.
            </>
          )}
        </p>
        <span className="rounded-full border border-[#9fc7a8]/60 bg-[#f2faf4] px-3 py-1 text-xs font-semibold text-[#2f5d3a]">
          {prete ? `${nombre} / 10 étapes faites` : "…"}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-1.5">
        {(Object.keys(REGISTRES) as Etape["registre"][]).map((cle) => {
          const etapes = ETAPES.filter((etape) => etape.registre === cle);
          const faitesRegistre = etapes.filter((etape) => faites[etape.numero]).length;
          return (
            <button
              key={cle}
              type="button"
              onClick={() => setRegistre(cle)}
              aria-pressed={registre === cle}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                registre === cle ? "bg-[#1e1b4b] text-white shadow-sm" : "text-[#1e1b4b] hover:bg-white"
              }`}
            >
              {REGISTRES[cle].label}
              <span className={`rounded-full px-1.5 text-[10px] ${registre === cle ? "bg-white/20 text-white" : "bg-[#eef2ff] text-[#1e3a8a]"}`}>
                {faitesRegistre}/{etapes.length}
              </span>
            </button>
          );
        })}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {ETAPES.filter((etape) => etape.registre === registre).map((etape) => {
          const faite = Boolean(faites[etape.numero]);
          return (
            <div
              key={etape.numero}
              className={`flex gap-3 rounded-2xl border p-4 ${
                faite ? "border-[#9fc7a8] bg-[#f2faf4]" : "border-[#e7e2d8] bg-white"
              }`}
            >
              <button
                type="button"
                onClick={() => basculer(etape.numero)}
                aria-pressed={faite}
                className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                  faite ? "border-[#2f5d3a] bg-[#2f5d3a] text-white" : "border-[#d6d3c9] bg-white text-[#6b7280]"
                }`}
              >
                {faite ? <Check className="h-4 w-4" strokeWidth={3} /> : etape.numero}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#1e1b4b]">
                    {etape.numero}. {etape.titre}
                  </h3>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${REGISTRES[etape.registre].couleur}`}>
                    {REGISTRES[etape.registre].label}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#6b7280]">Résultat attendu : {etape.resultat}</p>
                <Link
                  href={`${etape.ecran.href}${suffixe}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1e3a8a] hover:underline"
                >
                  {etape.ecran.label} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs leading-relaxed text-[#6b7280]">
        L&apos;ordre n&apos;est pas arbitraire : le corps d&apos;abord, parce que l&apos;urgence prime ; la nuit
        ensuite, parce que le songe s&apos;interprète à la lumière du corps ; le ciel ensuite, parce que le
        moment se choisit après le diagnostic ; l&apos;acte enfin, parce qu&apos;il découle des trois lectures.
        Le suivi se fait en trois temps : vérification immédiate, à 48 heures, réévaluation à la fin de
        la durée.
      </p>
    </div>
  );
}
