"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { analyzeConsultationAction, type AnalyzeState } from "@/app/(app)/consult/[group]/actions";
import { ConsultationResult } from "@/components/consult/consultation-result";
import { BrouillonBanniere } from "@/components/consult/brouillon-banniere";
import {
  AutoConsultationMention,
  AutoConsultationPrescriptionMention,
} from "@/components/auto-consultation/auto-consultation-mention";
import { useBrouillon, effacerBrouillon } from "@/lib/brouillons";
import { buttonVariantsLink, type ClientOption } from "@/components/consult/shared";
import {
  MED_CASES,
  MED_DOMAINS,
  MED_FICHES,
  MED_GENERAL_EXAM,
  MED_POSOLOGIES,
  MED_SAISONS,
  verdictPourCas,
} from "@/lib/engines/medicometrie";
import {
  PHARMACOPEE,
  PHARMACOPEE_ALERTES,
  PHARMACOPEE_COMPTEURS,
  PHARMACOPEE_EXCLUES,
  type PhPlante,
} from "@/lib/engines/medicometrie-pharmacopee";
import {
  PHARMACOPEE_INDEX_SYMPTOMES,
  PHARMACOPEE_INTERACTIONS,
} from "@/lib/engines/medicometrie-pharmacopee-index";
import { MedFicheBlock } from "@/components/consult/med-fiche";
import { ficheJsonDe } from "@/lib/med-fiche-data";
import {
  MED_CONFORMES,
  MED_EFFETS,
  MED_SUITES,
  MED_USAGES,
  type MedUsage,
} from "@/lib/engines/medicometrie-usages";

function CheckCard({
  checked,
  onToggle,
  children,
  tone = "gold",
  small = false,
}: {
  checked: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  tone?: "gold" | "green" | "red" | "teal";
  small?: boolean;
}) {
  const active =
    tone === "green"
      ? "border-[#469d63] bg-[#f2faf4] ring-2 ring-[#469d63]/25"
      : tone === "red"
        ? "border-[#c2410c] bg-[#fdf1e7] ring-2 ring-[#c2410c]/25"
        : tone === "teal"
          ? "border-[#0f766e] bg-[#ecfdf5] ring-2 ring-[#0f766e]/25"
          : "border-[#c9a227] bg-[#fffaf0] ring-2 ring-[#c9a227]/30";
  return (
    <label
      onClick={(event) => {
        if ((event.target as HTMLElement).tagName === "INPUT") return;
        event.preventDefault();
        onToggle();
      }}
      className={`relative flex ${small ? "min-h-[64px]" : "min-h-[132px]"} cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center transition ${
        checked ? active : "border-[#d6d3c9] bg-white hover:bg-[#f5f2e9]"
      }`}
    >
      {children}
      <span
        aria-hidden
        className={`pointer-events-none absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full ${
          checked ? "bg-[#469d63] text-white" : "border border-[#d6d3c9] bg-white text-transparent"
        }`}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    </label>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-[#e0d6bd] bg-[#fbf6e9] px-1.5 py-0.5 text-[10px] font-semibold text-[#8a6d1f]">
      {children}
    </span>
  );
}

function todayIso() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Abidjan" }).format(new Date());
}

const USAGE_STEP_LABELS: Record<MedUsage, string[]> = {
  examen: ["Objectif et patient", "Cas et examen adapté", "Verdict et prescription"],
  passe: ["Objectif et patient", "Cas et signes relevés", "Relecture et prescription"],
  prevention: ["Objectif et patient", "Saison et risques", "Prévention prescrite"],
  suivi: ["Objectif et patient", "Cas et traitement en cours", "Suivi et prescription"],
};

export function MedicometrieForm({
  clients,
  initialClientId,
  autoConsultation = false,
}: {
  clients: ClientOption[];
  initialClientId?: number;
  autoConsultation?: boolean;
}) {
  const [step, setStep] = useBrouillon("medicometrie", "step", 1);
  const [usage, setUsage] = useBrouillon<MedUsage>("medicometrie", "usage", "examen");
  const [clientId, setClientId] = useBrouillon<number>("medicometrie", "clientId", initialClientId ?? 0);
  const [motif, setMotif] = useBrouillon("medicometrie", "motif", "");
  const [saison, setSaison] = useBrouillon("medicometrie", "saison", "");
  const [posologie, setPosologie] = useBrouillon("medicometrie", "posologie", "adulte");
  const [medDateDebut, setMedDateDebut] = useBrouillon("medicometrie", "medDateDebut", "");
  const [medDateFin, setMedDateFin] = useBrouillon("medicometrie", "medDateFin", "");
  const [dateMode, setDateMode] = useBrouillon<"jour" | "plage">("medicometrie", "dateMode", "jour");
  const [suites, setSuites] = useBrouillon("medicometrie", "suites", "inconnu");
  const [conforme, setConforme] = useBrouillon("medicometrie", "conforme", "oui");
  const [effets, setEffets] = useBrouillon("medicometrie", "effets", "stable");
  const [caseKeys, setCaseKeys] = useBrouillon<string[]>("medicometrie", "caseKeys", []);
  const [rechercheCas, setRechercheCas] = useState("");
  const [specialite, setSpecialite] = useState("");
  const [exams, setExams] = useBrouillon<string[]>("medicometrie", "exams", []);
  const [gravities, setGravities] = useBrouillon<string[]>("medicometrie", "gravities", []);
  const [general, setGeneral] = useBrouillon<string[]>("medicometrie", "general", []);
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<AnalyzeState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const steps = autoConsultation
    ? USAGE_STEP_LABELS[usage].map((label, index) => (index === 2 ? "Diagnostic" : label))
    : USAGE_STEP_LABELS[usage];

  const selectedCases = MED_CASES.filter((cas) => caseKeys.includes(cas.key));
  /* Recherche dans la table des cas : par nom ou nom traditional, sans tenir
     compte des accents ni de la casse — 53 cas se trouvent en deux frappes. */
  const texteRecherche = rechercheCas.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const casVisibles = MED_CASES.filter((cas) => {
    if (specialite && cas.domain !== specialite) return false;
    if (!texteRecherche) return true;
    const texte = `${cas.label} ${cas.kemit}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return texte.includes(texteRecherche);
  });
  /* L'aperçu suit la même règle que la lecture : verdict défavorable (A3) ou
     indécidable (aucun signe relevé) → aucun remède affiché ; le praticien est
     renvoyé, jamais tenté par une fiche contraire au verdict. */
  const fichesDeluites = selectedCases
    .map((cas) => {
      const apercu = verdictPourCas(cas, gravities, examCountFor(cas.key));
      if (apercu.incertain || apercu.verdict.key === "A3") return null;
      const switchKey = cas.switch
        ? Object.keys(cas.switch).find((gkey) => gravities.includes(`${cas.key}:${gkey}`))
        : undefined;
      const code = switchKey ? cas.switch![switchKey] : cas.fiche;
      return MED_FICHES[code] ?? null;
    })
    .filter((fiche): fiche is NonNullable<typeof fiche> => Boolean(fiche));
  const saisonDef = MED_SAISONS.find((item) => item.key === saison) ?? null;

  function toggle(list: string[], key: string): string[] {
    return list.includes(key) ? list.filter((item) => item !== key) : [...list, key];
  }

  function examCountFor(caseKey: string): number {
    return exams.filter((key) => key.startsWith(`${caseKey}:`)).length;
  }

  function toggleCase(key: string) {
    setCaseKeys((current) => {
      const next = toggle(current, key);
      // Décocher un cas retire aussi ses signes consignés.
      if (current.includes(key)) {
        setExams((items) => items.filter((item) => !item.startsWith(`${key}:`)));
        setGravities((items) => items.filter((item) => !item.startsWith(`${key}:`)));
      }
      return next;
    });
  }

  function next() {
    setError(null);
    if (!autoConsultation && !clientId) {
      setError("Choisissez un patient enregistré avant de continuer.");
      return;
    }
    if (usage === "prevention") {
      if (!saison) {
        setError("Choisissez la saison de la consultation préventive.");
        return;
      }
    } else {
      if (usage === "passe" && !/^\d{4}-\d{2}-\d{2}$/.test(medDateDebut)) {
        setError("Renseignez la période de la maladie passée (jour, mois et année).");
        return;
      }
      if (usage === "passe" && medDateDebut > todayIso()) {
        setError("Une maladie révolue est déjà passée : la période doit être antérieure à aujourd'hui.");
        return;
      }
      if (step === 2 && caseKeys.length === 0) {
        setError("Cochez au moins un cas dans la table des cas avant de continuer.");
        return;
      }
      if (step === 2 && exams.length === 0) {
        setError("Consignez au moins un signe de l'examen adapté avant de continuer.");
        return;
      }
    }
    setStep(Math.min(3, step + 1));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("module", "medicometrie");
    formData.set("group", "medicometrie");
    formData.set("system", "Médicométrie");
    formData.set("cadre", "Consultation personnelle");
    formData.set("clientId", String(clientId));
    if (autoConsultation) formData.set("autoConsultation", "1");
    formData.set("questionTheme", "Santé");
    formData.set("questionDetail", motif);
    formData.set(
      "observationDetail",
      [
        usage === "passe"
          ? `Relecture d'une maladie révolue du ${medDateDebut}${dateMode === "plage" && medDateFin ? ` au ${medDateFin}` : ""}.`
          : usage === "suivi"
            ? "Suivi d'un traitement en cours."
            : usage === "prevention"
              ? "Consultation de prévention — aucun signe examiné, aucun diagnostic posé."
              : "",
        motif,
      ]
        .filter(Boolean)
        .join(" "),
    );
    formData.set("configMode", "dessin");
    formData.set("medUsage", usage);
    formData.set("medSaison", saison);
    formData.set("medPosologie", posologie);
    if (usage === "passe") {
      formData.set("medDateDebut", medDateDebut);
      formData.set("medDateFin", dateMode === "plage" ? medDateFin : medDateDebut);
      formData.set("medSuites", suites);
    }
    if (usage === "suivi") {
      formData.set("medConforme", conforme);
      formData.set("medEffets", effets);
    }
    for (const key of caseKeys) formData.append("medCase", key);
    for (const key of exams) formData.append("medExam", key);
    for (const key of gravities) formData.append("medGravity", key);
    for (const key of general) formData.append("medGeneral", key);
    startTransition(async () => {
      const result = await analyzeConsultationAction(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setState(result);
      if (result.consultationId) effacerBrouillon("medicometrie");
    });
  }

  const clientName = autoConsultation
    ? "Vous"
    : state?.input
      ? clients.find((client) => client.id === state.input?.clientId)?.name ?? "Client"
      : "";

  return (
    <div className="space-y-6">
      <div
        className="relative overflow-hidden rounded-2xl p-6 text-white sm:p-8"
        style={{ background: "linear-gradient(120deg, #0f766e 0%, #1e1b4b 62%, #312e81 100%)" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:20px_20px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
            Médicométrie · La médecine par les oracles
          </p>
          <div className="mt-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/pictos/med_ib.png"
              alt=""
              width={72}
              height={72}
              className="h-[72px] w-[72px] rounded-xl bg-white/90 object-contain p-1 shadow-sm"
            />
            <h1 className="font-serif text-3xl font-semibold tracking-tight">
              Examen, relecture, prévention et suivi
            </h1>
          </div>
        </div>
      </div>

      <div className={state ? "hidden" : ""}>
        {autoConsultation ? <AutoConsultationMention className="mb-4" /> : null}
        <ol className="mb-4 grid grid-cols-3 gap-2">
          {steps.map((label, index) => {
            const number = index + 1;
            const active = step === number;
            const done = step > number;
            return (
              <li
                key={label}
                className={`rounded-xl border px-2 py-2 text-center text-[11px] font-semibold sm:text-xs ${
                  active
                    ? "border-[#c9a227] bg-[#fffaf0] text-[#1e1b4b]"
                    : done
                      ? "border-[#9fc7a8] bg-[#f2faf4] text-[#2f5d3a]"
                      : "border-[#e7e2d8] bg-white text-[#6b7280]"
                }`}
              >
                <span className="mr-1 inline-grid h-5 w-5 place-items-center rounded-full bg-[#1e1b4b] text-[10px] text-white">
                  {number}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </li>
            );
          })}
        </ol>

        <form onSubmit={handleSubmit} className="space-y-4">
          <BrouillonBanniere form="medicometrie" />
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#991b1b]"
            >
              {error}
            </div>
          ) : null}

          <Card className={step === 1 ? "" : "hidden"}>
            <CardContent className="space-y-5">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                  Pourquoi consultez-vous l&apos;oracle ?
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {MED_USAGES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setUsage(item.key)}
                    className={`rounded-2xl border px-3 py-3 transition ${
                      usage === item.key
                        ? "border-[#0f766e] bg-[#ecfdf5] ring-2 ring-[#0f766e]/25"
                        : "border-[#d6d3c9] bg-white hover:bg-[#f5f2e9]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-left">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.picto}
                        alt=""
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                        draggable={false}
                      />
                      <span className="text-xs font-semibold leading-snug text-[#1e1b4b]">{item.label}</span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {!autoConsultation ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="clientId">Patient enregistré</Label>
                    <Select
                      id="clientId"
                      value={clientId}
                      onChange={(event) => setClientId(Number(event.target.value))}
                      required
                    >
                      <option value={0}>— Choisir un client enregistré —</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name} · {client.code}
                        </option>
                      ))}
                    </Select>
                    {clients.length === 0 ? (
                      <p className="text-xs text-[#92400e]">
                        Aucun client enregistré.{" "}
                        <Link href="/clients/new" className="font-semibold underline">
                          Enregistrer un client
                        </Link>
                      </p>
                    ) : null}
                  </div>
                ) : null}
                <div className="space-y-1.5">
                  <Label htmlFor="medPosologie">Posologie du patient</Label>
                  <Select
                    id="medPosologie"
                    value={posologie}
                    onChange={(event) => setPosologie(event.target.value)}
                  >
                    {MED_POSOLOGIES.map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="medSaison">
                    {usage === "prevention" ? "Saison de la consultation préventive *" : "Saison"}
                  </Label>
                  <Select
                    id="medSaison"
                    value={saison}
                    onChange={(event) => setSaison(event.target.value)}
                  >
                    <option value="">— Ne pas préciser —</option>
                    {MED_SAISONS.map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.label}
                      </option>
                    ))}
                  </Select>
                </div>
                {usage === "examen" || usage === "passe" || usage === "suivi" ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="motif">
                      {usage === "suivi" ? "Ce que dit le patient aujourd'hui" : "Ce que dit le patient"}
                    </Label>
                    <Textarea
                      id="motif"
                      rows={2}
                      value={motif}
                      onChange={(event) => setMotif(event.target.value)}
                      placeholder={
                        usage === "suivi"
                          ? "Depuis la prescription : ce qui a changé, ce qui reste…"
                          : "Le motif de la plainte, depuis quand, dans quelles circonstances…"
                      }
                    />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Label htmlFor="motif">Ce que vient prévenir le patient</Label>
                    <Textarea
                      id="motif"
                      rows={2}
                      value={motif}
                      onChange={(event) => setMotif(event.target.value)}
                      placeholder="Exemple : la crue commence, protéger la maison et les petits pour la saison…"
                    />
                  </div>
                )}
              </div>

              {usage === "passe" ? (
                <div className="space-y-4 rounded-2xl border border-[#e7e2d8] bg-[#fbfaf6] p-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1e1b4b]">La maladie révolue</h3>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Quand la maladie est-elle survenue ?</Label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setDateMode("jour")}
                          className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                            dateMode === "jour"
                              ? "border-[#c9a227] bg-[#fffaf0] text-[#1e1b4b]"
                              : "border-[#d6d3c9] bg-white text-[#6b7280]"
                          }`}
                        >
                          Un jour précis
                        </button>
                        <button
                          type="button"
                          onClick={() => setDateMode("plage")}
                          className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                            dateMode === "plage"
                              ? "border-[#c9a227] bg-[#fffaf0] text-[#1e1b4b]"
                              : "border-[#d6d3c9] bg-white text-[#6b7280]"
                          }`}
                        >
                          Une période
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="medDateDebut">
                        {dateMode === "plage" ? "Premier jour de la maladie" : "Jour de la maladie"}
                      </Label>
                      <DateField
                        id="medDateDebut"
                        value={medDateDebut}
                        onChange={setMedDateDebut}
                        max={todayIso()}
                        required
                      />
                    </div>
                    {dateMode === "plage" ? (
                      <div className="space-y-1.5">
                        <Label htmlFor="medDateFin">Dernier jour de la période</Label>
                        <DateField
                          id="medDateFin"
                          value={medDateFin}
                          onChange={setMedDateFin}
                          min={medDateDebut}
                          max={todayIso()}
                          required
                        />
                      </div>
                    ) : null}
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="suites">Ce qu&apos;elle est devenue</Label>
                      <Select id="suites" value={suites} onChange={(event) => setSuites(event.target.value)}>
                        {MED_SUITES.map((option) => (
                          <option key={option.key} value={option.key}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>
              ) : null}

              {usage === "suivi" ? (
                <div className="space-y-4 rounded-2xl border border-[#e7e2d8] bg-[#fbfaf6] p-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1e1b4b]">Le traitement en cours</h3>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="conforme">La conduite est-elle tenue ?</Label>
                      <Select id="conforme" value={conforme} onChange={(event) => setConforme(event.target.value)}>
                        {MED_CONFORMES.map((option) => (
                          <option key={option.key} value={option.key}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="effets">Que dit le corps depuis la prescription ?</Label>
                      <Select id="effets" value={effets} onChange={(event) => setEffets(event.target.value)}>
                        {MED_EFFETS.map((option) => (
                          <option key={option.key} value={option.key}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className={step === 2 ? "" : "hidden"}>
            <CardContent className="space-y-6">
              {usage === "prevention" ? (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      Saison et risques
                    </h2>
                  </div>
                  {saisonDef ? (
                    <div className="rounded-2xl border border-[#0f766e]/30 bg-[#ecfdf5] p-4">
                      <div className="flex flex-wrap items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={saisonDef.picto}
                          alt=""
                          width={48}
                          height={48}
                          className="h-12 w-12 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                          draggable={false}
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#1e1b4b]">{saisonDef.label}</p>
                          <p className="text-xs text-[#374151]">{saisonDef.note}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-xl border border-[#c2410c]/30 bg-[#fdf1e7] p-3 text-sm text-[#9a3412]">
                      Choisissez la saison de la consultation préventive à l&apos;étape précédente.
                    </p>
                  )}
                  <div className="rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-3 text-xs leading-relaxed text-[#374151]">
                    {autoConsultation
                      ? "Les risques de la saison apparaissent à la lecture. L'Auto-Consultation se limite au diagnostic ; pour toute mesure préventive ou amulette, adressez-vous à un praticien."
                      : "La prescription complète — risques détaillés, mesures préventives, amulette de saison et rite de garde — apparaît à la lecture. Au premier signe, revenir à l'examen : la prévention prépare, l'examen juge."}
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      {usage === "passe"
                        ? "Cas et signes relevés à l'époque"
                        : usage === "suivi"
                          ? "Cas et traitement en cours"
                          : "Examen adapté au cas"}
                    </h2>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-[#1e1b4b]">
                      Table des cas — {MED_CASES.length} cas, {MED_DOMAINS.length} spécialités
                    </h3>
                    <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_16rem]">
                      <Input
                        type="search"
                        value={rechercheCas}
                        onChange={(event) => setRechercheCas(event.target.value)}
                        placeholder="Rechercher un cas… (par exemple : céphalée, vers, morsure)"
                        aria-label="Rechercher un cas dans la table"
                      />
                      <Select
                        value={specialite}
                        onChange={(event) => setSpecialite(event.target.value)}
                        aria-label="Filtrer par spécialité"
                      >
                        <option value="">Toutes les spécialités</option>
                        {MED_DOMAINS.map((domain) => (
                          <option key={domain.key} value={domain.key}>
                            {domain.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                  {(texteRecherche || specialite) && !casVisibles.length ? (
                    <p className="text-xs text-[#9a3412]">Aucun cas ne correspond à cette recherche.</p>
                  ) : null}
                  {MED_DOMAINS.map((domain) => {
                    const cases = casVisibles.filter((cas) => cas.domain === domain.key);
                    if (!cases.length) return null;
                    return (
                      <div key={domain.key} className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={domain.picto}
                            alt=""
                            width={28}
                            height={28}
                            className="h-7 w-7 rounded-md bg-white object-contain ring-1 ring-[#e7e2d8]"
                            draggable={false}
                          />
                          <h4 className="text-sm font-semibold text-[#1e1b4b]">{domain.label}</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                          {cases.map((cas) => (
                            <CheckCard
                              key={cas.key}
                              checked={caseKeys.includes(cas.key)}
                              onToggle={() => toggleCase(cas.key)}
                              tone="teal"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={cas.picto}
                                alt=""
                                width={56}
                                height={56}
                                className="h-14 w-14 object-contain"
                                draggable={false}
                              />
                              <span className="text-[11px] font-medium leading-tight text-[#1f2937]">
                                {cas.label}
                              </span>
                              <span className="text-[10px] italic text-[#8a6d1f]">{cas.kemit}</span>
                            </CheckCard>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  {/* Examen adapté : chaque cas coché ouvre son propre protocole */}
                  {selectedCases.length ? (
                    <div className="space-y-6 pt-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1e1b4b]">
                          Examen adapté — protocole propre à chaque cas coché
                        </h3>
                      </div>
                      {selectedCases.map((cas) => {
                        const preview = verdictPourCas(cas, gravities, examCountFor(cas.key));
                        return (
                          <div
                            key={cas.key}
                            className="space-y-3 rounded-2xl border border-[#e7e2d8] bg-[#fbfaf6] p-4"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={cas.picto}
                                alt=""
                                width={40}
                                height={40}
                                className="h-10 w-10 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                                draggable={false}
                              />
                              <div>
                                <p className="text-sm font-semibold text-[#1e1b4b]">
                                  {cas.label} — <span className="italic font-normal">{cas.kemit}</span>
                                </p>
                                <p className="text-[11px] text-[#6b7280]">
                                  {cas.source} · examen propre au cas
                                </p>
                              </div>
                              <span
                                className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  preview.incertain
                                    ? "bg-[#f4f4f5] text-[#71717a]"
                                    : preview.verdict.key === "A1"
                                      ? "bg-[#f2faf4] text-[#2f5d3a]"
                                      : preview.verdict.key === "A2"
                                        ? "bg-[#fffaf0] text-[#8a6d1f]"
                                        : "bg-[#fdf1e7] text-[#c2410c]"
                                }`}
                              >
                                {preview.incertain
                                  ? "INDÉCIS — aucun signe relevé"
                                  : `${preview.verdict.key} · ${preview.verdict.label}${
                                      Math.abs(preview.score - 0.3) <= 0.05 || Math.abs(preview.score - 0.6) <= 0.05
                                        ? " · proche d'un seuil : confirmer par l'examen"
                                        : ""
                                    }`}
                              </span>
                            </div>
                            <div>
                              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#0f766e]">
                                Signes et examens possibles
                              </p>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {cas.exam.map((item) => (
                                  <CheckCard
                                    key={item.key}
                                    small
                                    tone="teal"
                                    checked={exams.includes(`${cas.key}:${item.key}`)}
                                    onToggle={() =>
                                      setExams((current) => toggle(current, `${cas.key}:${item.key}`))
                                    }
                                  >
                                    <span className="text-xs leading-snug text-[#1f2937]">
                                      {item.label}
                                      {item.kemit ? (
                                        <span className="ml-1 italic text-[#8a6d1f]">({item.kemit})</span>
                                      ) : null}
                                    </span>
                                    {typeof item.dweight === "number" ? (
                                      <Badge>poids diagnostique {String(item.dweight).replace(".", ",")}</Badge>
                                    ) : item.traitement ? (
                                      <Badge>traitement propre</Badge>
                                    ) : null}
                                  </CheckCard>
                                ))}
                              </div>
                            </div>
                            {cas.gravity.length ? (
                              <div>
                                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#c2410c]">
                                  Signes de gravité — ils élèvent le verdict
                                </p>
                                <div className="grid gap-2 sm:grid-cols-2">
                                  {cas.gravity.map((item) => (
                                    <CheckCard
                                      key={item.key}
                                      small
                                      tone="red"
                                      checked={gravities.includes(`${cas.key}:${item.key}`)}
                                      onToggle={() =>
                                        setGravities((current) => toggle(current, `${cas.key}:${item.key}`))
                                      }
                                    >
                                      <span className="text-xs leading-snug text-[#1f2937]">
                                        {item.label}
                                      </span>
                                      <Badge>poids {String(item.weight).replace(".", ",")}</Badge>
                                    </CheckCard>
                                  ))}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}

                      <div className="space-y-2 rounded-2xl border border-[#e7e2d8] bg-[#fbfaf6] p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#8a6d1f]">
                          Examen général
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {MED_GENERAL_EXAM.map((item) => (
                            <CheckCard
                              key={item.key}
                              small
                              tone="gold"
                              checked={general.includes(item.key)}
                              onToggle={() => setGeneral((current) => toggle(current, item.key))}
                            >
                              <span className="text-xs leading-snug text-[#1f2937]">
                                {item.label}
                                {item.kemit ? (
                                  <span className="ml-1 italic text-[#8a6d1f]">({item.kemit})</span>
                                ) : null}
                              </span>
                            </CheckCard>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-xl border border-[#c2410c]/30 bg-[#fdf1e7] p-3 text-sm text-[#9a3412]">
                      Cochez au moins un cas dans la table ci-dessus : son protocole d&apos;examen
                      propre s&apos;ouvre ici.
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card className={step === 3 ? "" : "hidden"}>
            <CardContent className="space-y-5">
              {usage === "prevention" ? (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      {autoConsultation
                        ? "Prévention — diagnostic de la saison"
                        : "Prévention prescrite (au retour de la lecture)"}
                    </h2>
                  </div>
                  {saisonDef ? (
                    <div className="rounded-xl border border-[#0f766e]/30 bg-[#ecfdf5] p-3">
                      <p className="text-sm font-semibold text-[#1e1b4b]">{saisonDef.label}</p>
                      <p className="mt-0.5 text-xs text-[#374151]">{saisonDef.note}</p>
                    </div>
                  ) : null}
                </>
              ) : (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      {autoConsultation ? "Verdict" : "Verdict et prescription"}
                    </h2>
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-[#1e1b4b]">Verdict</p>
                    {selectedCases.map((cas) => {
                      const preview = verdictPourCas(cas, gravities, examCountFor(cas.key));
                      return (
                        <div
                          key={cas.key}
                          className="rounded-xl border border-[#eee9df] bg-[#fbfaf6] p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#1e1b4b]">
                              {cas.label} <span className="italic font-normal">— {cas.kemit}</span>
                            </p>
                            {preview.incertain ? (
                              <span className="rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[11px] font-semibold text-[#71717a]">
                                INDÉCIS — reprendre l&apos;examen
                              </span>
                            ) : (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  preview.verdict.key === "A1"
                                    ? "bg-[#f2faf4] text-[#2f5d3a]"
                                    : preview.verdict.key === "A2"
                                      ? "bg-[#fffaf0] text-[#8a6d1f]"
                                      : "bg-[#fdf1e7] text-[#c2410c]"
                                }`}
                              >
                                {preview.verdict.key} — G ={" "}
                                {preview.score.toFixed(2).replace(".", ",")} ·{" "}
                                {preview.verdict.formule}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#6b7280]">
                            {examCountFor(cas.key)} signe{examCountFor(cas.key) > 1 ? "s" : ""} relevé
                            {examCountFor(cas.key) > 1 ? "s" : ""} · {preview.verdict.conduite}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  {autoConsultation ? (
                    <AutoConsultationPrescriptionMention />
                  ) : fichesDeluites.length ? (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-[#1e1b4b]">
                        Prescription — le remède retenu et la fiche de chacun de ses éléments
                      </p>
                      {fichesDeluites.map((fiche) => (
                        <MedFicheBlock key={fiche.code} fiche={ficheJsonDe(fiche)} />
                      ))}
                    </div>
                  ) : selectedCases.some((cas) => examCountFor(cas.key) > 0) ? (
                    <p className="rounded-xl border border-[#e5a58a] bg-[#fdf1e7] p-3 text-sm leading-relaxed text-[#9a3412]">
                      Aucun remède n&apos;est proposé : le verdict est défavorable — ne pas
                      entreprendre le traitement, informer le patient et le renvoyer au
                      praticien responsable.
                    </p>
                  ) : null}
                </>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-2">
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={(event) => {
                  event.preventDefault();
                  setStep(step - 1);
                }}
              >
                <ArrowLeft className="h-4 w-4" /> Précédent
              </Button>
            ) : null}
            {step < 3 ? (
              <Button type="button" onClick={(event) => { event.preventDefault(); next(); }}>
                Suivant <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={pending}>
                {pending
                  ? "Lecture en cours…"
                  : usage === "passe"
                    ? "Relire la maladie dans la table"
                    : usage === "prevention"
                      ? "Rendre la prévention de la saison"
                      : usage === "suivi"
                        ? "Vérifier le traitement en cours"
                        : "Rendre le conseil"}
              </Button>
            )}
            {!autoConsultation ? (
              <Link href="/admin/knowledge" className={buttonVariantsLink()}>
                Ouvrir les sources
              </Link>
            ) : null}
          </div>
        </form>

        {!autoConsultation ? <PharmacopeeCard /> : null}
      </div>

      {state?.consultationId && state.analysis && state.input ? (
        <ConsultationResult
          analysis={state.analysis}
          consultationId={state.consultationId}
          clientName={clientName}
          input={state.input}
          autoConsultation={autoConsultation}
          onBack={() => {
            setState(null);
            setError(null);
          }}
        />
      ) : null}
    </div>
  );
}

/* Petit composant date local (évite d'importer Input de ui/input avec son
 * propre onChange contraint). */
function DateField({
  id,
  value,
  onChange,
  min,
  max,
  required,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  required?: boolean;
}) {
  return (
    <input
      id={id}
      type="date"
      value={value}
      min={min}
      max={max}
      required={required}
      onChange={(event) => onChange(event.target.value)}
      className="flex h-10 w-full rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm text-[#1f2937] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a227]"
    />
  );
}

/* ————— Pharmacopée naturelle — corpus « Éducation médicinale » harmonisé
 * avec la Médicométrie —————
 * 51 plantes d'Europe et d'Afrique de l'Ouest servent de complément au
 * formulaire thérapeutique pharaonique. Règle du marquage : seules les
 * plantes attestées dans le corpus pharaonique (Papyrus Ebers, Papyrus
 * Edwin Smith, découvertes archéologiques, matière médicale du manuel)
 * portent la marque du lotus ; les autres restent des remèdes de tradition
 * européenne ou ouest-africaine. */

function PhLignePlante({ plante }: { plante: PhPlante }) {
  return (
    <div
      className={`rounded-lg border bg-white p-2.5 ${
        plante.pharaonique ? "border-[#c9a227]/60" : "border-[#e7e2d8]"
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {plante.pharaonique ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src="/img/ing/lotus.png"
            alt=""
            width={26}
            height={26}
            className="h-[26px] w-[26px] rounded-full object-contain ring-1 ring-[#c9a227]/50"
            draggable={false}
          />
        ) : null}
        <p className="text-sm font-semibold text-[#1e1b4b]">
          {plante.nom}{" "}
          <span className="italic font-normal text-[#6b7280]">— {plante.latin}</span>
        </p>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
            plante.niveau === "orange"
              ? "bg-[#fdf1e7] text-[#9a3412]"
              : "bg-[#e6f4ea] text-[#2f5d3a]"
          }`}
        >
          {plante.niveau === "orange" ? "usage prudent" : "usage courant"}
        </span>
      </div>
      <p className="mt-0.5 text-[11px] text-[#6b7280]">
        {plante.partie} · {plante.origine}
        {plante.recette ? ` · recette : ${plante.recette}` : ""}
      </p>
      <p className="mt-1 text-xs leading-snug text-[#374151]">{plante.retenir}</p>
      {plante.pharaonique && plante.attestation ? (
        <p className="mt-1 rounded-md bg-[#fbf6e9] px-2 py-1 text-[11px] leading-snug text-[#8a6d1f]">
          {plante.attestation}
          {plante.fichesPharaoniques?.length
            ? ` Fiches pharaoniques : ${plante.fichesPharaoniques.join(", ")}.`
            : ""}
        </p>
      ) : null}
    </div>
  );
}

function PhGroupePlantes({ titre, plantes }: { titre: string; plantes: PhPlante[] }) {
  if (!plantes.length) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-[#a87926]">
        {titre} — {plantes.length}
      </p>
      <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
        {plantes.map((plante) => (
          <PhLignePlante key={plante.key} plante={plante} />
        ))}
      </div>
    </div>
  );
}

function PharmacopeeCard() {
  const [ouvert, setOuvert] = useState(false);
  const pharaoniques = PHARMACOPEE.filter((plante) => plante.pharaonique);
  const autresEurope = PHARMACOPEE.filter(
    (plante) => !plante.pharaonique && plante.origine === "Europe",
  );
  const autresAfrique = PHARMACOPEE.filter(
    (plante) => !plante.pharaonique && plante.origine === "Afrique de l'Ouest",
  );
  const excluesEurope = PHARMACOPEE_EXCLUES.filter((plante) => plante.origine === "Europe");
  const excluesAfrique = PHARMACOPEE_EXCLUES.filter(
    (plante) => plante.origine === "Afrique de l'Ouest",
  );

  return (
    <Card className="border-[#c9a227]/40 bg-[#fffaf0]">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/ing/lotus.png"
              alt=""
              width={52}
              height={52}
              className="h-[52px] w-[52px] rounded-xl bg-white object-contain p-1 ring-1 ring-[#c9a227]/50"
              draggable={false}
            />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a87926]">
                Pharmacopée naturelle — Éducation médicinale
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#1e1b4b]">
                {PHARMACOPEE_COMPTEURS.total} plantes ({PHARMACOPEE_COMPTEURS.europe} européennes ·{" "}
                {PHARMACOPEE_COMPTEURS.afrique} ouest-africaines) ·{" "}
                {PHARMACOPEE_COMPTEURS.pharaoniques} marquées pharaoniques ·{" "}
                {PHARMACOPEE_COMPTEURS.recettes} recettes
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOuvert((current) => !current)}
          >
            {ouvert ? "Replier" : "Ouvrir la pharmacopée"}
          </Button>
        </div>
        {ouvert ? (
          <div className="mt-4 space-y-5">
            <PhGroupePlantes titre="Plantes du corpus pharaonique" plantes={pharaoniques} />
            <PhGroupePlantes titre="Traditions européennes" plantes={autresEurope} />
            <PhGroupePlantes titre="Traditions ouest-africaines" plantes={autresAfrique} />

            <div className="rounded-xl border border-[#e5a58a] bg-[#fdf1e7] p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#9a3412]">
                Plantes écartées du corpus — poisons recensés
              </p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {[excluesEurope, excluesAfrique].map((groupe, index) => (
                  <div key={index}>
                    <p className="text-[11px] font-semibold text-[#9a3412]">
                      {index === 0 ? "Europe (19)" : "Afrique de l'Ouest (9)"}
                    </p>
                    <ul className="mt-1 space-y-1">
                      {groupe.map((plante) => (
                        <li key={plante.nom} className="text-[11px] leading-snug text-[#374151]">
                          — <span className="font-semibold text-[#9a3412]">{plante.nom}</span> :{" "}
                          {plante.conduite}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#1e3a8a]/20 bg-[#e8eefb] p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#1e3a8a]">
                Quand consulter — les plantes n&apos;ont pas de place dans ces situations
              </p>
              <div className="mt-2 space-y-1.5">
                {PHARMACOPEE_ALERTES.map((alerte) => (
                  <p key={alerte.domaine} className="text-[11px] leading-snug text-[#374151]">
                    <span className="font-semibold text-[#1e3a8a]">{alerte.domaine} : </span>
                    {alerte.signes} <span className="font-semibold">→</span> {alerte.conduite}
                  </p>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-[#e5a58a] bg-[#fdf1e7] p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#9a3412]">
                Interactions courantes à connaître — plantes et médicaments
              </p>
              <table className="mt-2 w-full text-left text-[11px]">
                <thead className="text-[10px] uppercase tracking-wide text-[#9a3412]/70">
                  <tr>
                    <th className="py-1 pr-2">Plante</th>
                    <th className="py-1 pr-2">Interaction</th>
                    <th className="py-1">Conduite</th>
                  </tr>
                </thead>
                <tbody>
                  {PHARMACOPEE_INTERACTIONS.map((ligne) => (
                    <tr key={ligne.plante} className="border-t border-[#f3d9c2]">
                      <td className="py-1 pr-2 font-semibold text-[#1e1b4b]">{ligne.plante}</td>
                      <td className="py-1 pr-2 text-[#374151]">{ligne.interaction}</td>
                      <td className="py-1 text-[#374151]">{ligne.conduite}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-xl border border-[#0f766e]/25 bg-[#ecfdf5] p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0f766e]">
                Index par symptôme — trouver la plante ou la recette
              </p>
              <div className="mt-2 grid gap-x-4 sm:grid-cols-2">
                {PHARMACOPEE_INDEX_SYMPTOMES.map((ligne) => (
                  <p key={ligne.symptome} className="border-t border-[#cdeee3] py-1 text-[11px] leading-snug text-[#374151]">
                    <span className="font-semibold text-[#0f766e]">{ligne.symptome} : </span>
                    {ligne.plantes}
                  </p>
                ))}
              </div>
            </div>

          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
