"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { analyzeConsultationAction, type AnalyzeState } from "@/app/(app)/consult/[group]/actions";
import { ConsultationResult } from "@/components/consult/consultation-result";
import { BrouillonBanniere } from "@/components/consult/brouillon-banniere";
import { AutoConsultationMention } from "@/components/auto-consultation/auto-consultation-mention";
import { useBrouillon, effacerBrouillon } from "@/lib/brouillons";
import {
  DREAM_SYMBOLS,
  DREAM_THEMES,
  DREAM_SYMBOL_THEMES,
  dreamClassFor,
  ONIRO_SUITES,
  ONIRO_USAGES,
  ONIRO_USAGE_PICTOS,
  type OniroUsage,
} from "@/lib/engines/onirometrie";
import { ACTIVITES } from "@/lib/engines/stellometrie";
import { DOMAINES_QUESTIONS } from "@/lib/engines/stellometrie-rituels";
import { observationCategoriesFor, type ObservationItem } from "@/lib/observations";
import { buttonVariantsLink } from "@/components/consult/shared";

export type ClientOption = { id: number; name: string; code: string };

const STEPS = ["Objectif", "Consignation du songe", "Symboles observés", "Récit du songe"];

const CHARGE_OPTIONS = [
  { value: "precise", label: "Précise et durable", class: "message" },
  { value: "effacee", label: "Effacée à midi", class: "echo" },
  { value: "lourde", label: "Lourde et installée", class: "cauchemar" },
];
const PERSISTANCE_OPTIONS = [
  { value: "persiste", label: "Persiste le soir", class: "message" },
  { value: "s_efface", label: "S'efface dans la journée", class: "echo" },
  { value: "indécise", label: "Indécise", class: "echo" },
];
const RELATION_OPTIONS = [
  { value: "repond", label: "Répond à la question posée", class: "message" },
  { value: "ne_repond_pas", label: "Ne répond pas à la question", class: "echo" },
  { value: "sans_question", label: "Aucune question posée", class: "echo" },
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/* Carte à cocher générique : photo-icône + libellé + badge. */
function CheckCard({
  checked,
  onToggle,
  children,
  tone = "gold",
}: {
  checked: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  tone?: "gold" | "green" | "red";
}) {
  const active =
    tone === "green"
      ? "border-[#469d63] bg-[#f2faf4] ring-2 ring-[#469d63]/25"
      : tone === "red"
        ? "border-[#c2410c] bg-[#fdf1e7] ring-2 ring-[#c2410c]/25"
        : "border-[#c9a227] bg-[#fffaf0] ring-2 ring-[#c9a227]/30";
  return (
    <label
      onClick={(event) => {
        if ((event.target as HTMLElement).tagName === "INPUT") return;
        event.preventDefault();
        onToggle();
      }}
      className={`relative flex min-h-[132px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-2 py-3 text-center transition ${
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

export function OniromancieForm({
  clients,
  initialClientId,
  autoConsultation = false,
}: {
  clients: ClientOption[];
  initialClientId?: number;
  autoConsultation?: boolean;
}) {
  const [step, setStep] = useBrouillon("oniromancie", "step", 1);
  const [usage, setUsage] = useBrouillon<OniroUsage>("oniromancie", "usage", "lecture");
  const [clientId, setClientId] = useBrouillon<number>("oniromancie", "clientId", initialClientId ?? 0);
  const [dreamDate, setDreamDate] = useBrouillon("oniromancie", "dreamDate", todayIso());
  const [moment, setMoment] = useBrouillon("oniromancie", "moment", "fin de nuit");
  const [charge, setCharge] = useBrouillon("oniromancie", "charge", "precise");
  const [persistance, setPersistance] = useBrouillon("oniromancie", "persistance", "persiste");
  const [relation, setRelation] = useBrouillon("oniromancie", "relation", "repond");
  const [questionDetail, setQuestionDetail] = useBrouillon("oniromancie", "questionDetail", "");
  const [suites, setSuites] = useBrouillon("oniromancie", "suites", "inconnu");
  const [activite, setActivite] = useBrouillon("oniromancie", "activite", "voyage");
  const [dateMode, setDateMode] = useBrouillon<"jour" | "plage">("oniromancie", "dateMode", "jour");
  const [dateDebut, setDateDebut] = useBrouillon("oniromancie", "dateDebut", "");
  const [dateFin, setDateFin] = useBrouillon("oniromancie", "dateFin", "");
  const [theme, setTheme] = useBrouillon("oniromancie", "theme", "argent");
  const [symbolKeys, setSymbolKeys] = useBrouillon<string[]>("oniromancie", "symbolKeys", []);
  const [observationKeys, setObservationKeys] = useBrouillon<string[]>("oniromancie", "observationKeys", []);
  const [observationDetail, setObservationDetail] = useBrouillon("oniromancie", "observationDetail", "");
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<AnalyzeState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  /* Classe du songe : majorité des trois réponses, la charge au réveil départage. */
  const votes = [charge, persistance, relation].map((value, index) => {
    const options = index === 0 ? CHARGE_OPTIONS : index === 1 ? PERSISTANCE_OPTIONS : RELATION_OPTIONS;
    return options.find((option) => option.value === value)?.class ?? "echo";
  });
  const counts = { message: 0, echo: 0, cauchemar: 0 };
  for (const vote of votes) counts[vote as keyof typeof counts] += 1;
  const chargeClass = CHARGE_OPTIONS.find((option) => option.value === charge)?.class ?? "echo";
  const dreamClass =
    counts.message >= counts.echo && counts.message >= counts.cauchemar
      ? "message"
      : counts.cauchemar >= counts.echo
        ? "cauchemar"
        : "echo";
  const classInfo = dreamClassFor(dreamClass);

  function toggleSymbol(key: string) {
    setSymbolKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  }

  function toggleObservation(key: string) {
    setObservationKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  }

  function next() {
    setError(null);
    if (step === 1 && !autoConsultation && !clientId) {
      setError("Choisissez un client enregistré avant de continuer.");
      return;
    }
    if (step === 2) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dreamDate)) {
        setError("Renseignez la date du songe (jour, mois et année).");
        return;
      }
      if (usage === "ancien" && dreamDate > todayIso()) {
        setError("Un songe ancien est déjà fait : la date du songe doit être passée.");
        return;
      }
      if (usage === "action" && !/^\d{4}-\d{2}-\d{2}$/.test(dateDebut)) {
        setError("Renseignez la date visée de l'action (jour, mois et année).");
        return;
      }
      if (usage === "action" && dateMode === "plage" && dateFin && dateFin < dateDebut) {
        setError("La fin de la plage doit être postérieure ou égale au premier jour visé.");
        return;
      }
    }
    if (step === 3 && symbolKeys.length === 0) {
      setError("Cochez au moins une image du songe.");
      return;
    }
    setStep(Math.min(4, step + 1));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("module", "oniromancie");
    formData.set("group", "oniromancie");
    formData.set("system", "Oniromancie pharaonique");
    formData.set("cadre", "Consultation personnelle");
    formData.set("clientId", String(clientId));
    if (autoConsultation) formData.set("autoConsultation", "1");
    formData.set(
      "questionTheme",
      usage === "question"
        ? DOMAINES_QUESTIONS.find((domaine) => domaine.key === theme)?.label ?? "Autre question"
        : "Non précisé",
    );
    formData.set(
      "questionDetail",
      usage === "question"
        ? questionDetail
        : usage === "action"
          ? `Action visée : ${ACTIVITES.find((item) => item.key === activite)?.label ?? "autre"}, le ${dateDebut}${dateMode === "plage" && dateFin ? ` au ${dateFin}` : ""}`
          : "",
    );
    formData.set(
      "observationDetail",
      [
        usage === "ancien" ? "Songe ancien relu à la lumière des suites." : "",
        observationDetail,
      ]
        .filter(Boolean)
        .join(" "),
    );
    formData.set("birthDate", dreamDate);
    formData.set("dreamClass", dreamClass);
    formData.set("dreamCharge", charge);
    formData.set("celestialEvent", "aucun");
    formData.set("oniroUsage", usage);
    if (usage === "ancien") formData.set("oniroSuites", suites);
    if (usage === "action") {
      formData.set("oniroActivite", activite);
      formData.set("oniroDateDebut", dateDebut);
      formData.set("oniroDateFin", dateMode === "plage" ? dateFin : dateDebut);
    }
    if (usage === "question") formData.set("oniroTheme", theme);
    for (const key of observationKeys) formData.append("observation", key);
    for (const key of symbolKeys) formData.append("dreamSymbol", key);
    const file = fileRef.current?.files?.[0];
    if (file) formData.set("image", file);
    startTransition(async () => {
      const result = await analyzeConsultationAction(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setState(result);
      if (result.consultationId) effacerBrouillon("oniromancie");
    });
  }

  const clientName = autoConsultation
    ? "Vous"
    : state?.input
      ? clients.find((client) => client.id === state.input?.clientId)?.name ?? "Client"
      : "";

  const USAGE_STEP_LABELS: Record<OniroUsage, string> = {
    lecture: "Consignation du songe",
    ancien: "Songe ancien et suites",
    action: "Action visée",
    question: "Question posée",
  };

  return (
    <div className="space-y-6">
      <div
        className="relative overflow-hidden rounded-2xl p-6 text-white sm:p-8"
        style={{ background: "linear-gradient(120deg, #5b125e 0%, #1e1b4b 62%, #312e81 100%)" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:20px_20px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
            Onirométrie · Lecture des songes
          </p>
          <div className="mt-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/pictos/sys_oniromancie.png"
              alt=""
              width={72}
              height={72}
              className="h-[72px] w-[72px] rounded-xl bg-white/90 object-contain p-1 shadow-sm"
            />
            <h1 className="font-serif text-3xl font-semibold tracking-tight">
              Lecture, relecture, présage et question
            </h1>
          </div>
        </div>
      </div>

      <div className={state ? "hidden" : ""}>
        {autoConsultation ? <AutoConsultationMention className="mb-4" /> : null}
        <ol className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((label, index) => {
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
          <BrouillonBanniere form="oniromancie" />
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#991b1b]"
            >
              {error}
            </div>
          ) : null}

          <Card className={step === 1 ? "" : "hidden"}>
            <CardContent className="space-y-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                  Pourquoi consultez-vous l&apos;oracle ?
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ONIRO_USAGES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setUsage(item.key)}
                    className={`rounded-2xl border px-3 py-3 transition ${
                      usage === item.key
                        ? "border-[#c9a227] bg-[#fffaf0] ring-2 ring-[#c9a227]/30"
                        : "border-[#d6d3c9] bg-white hover:bg-[#f5f2e9]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-left">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ONIRO_USAGE_PICTOS[item.key]}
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

              {!autoConsultation ? (
                <div className="space-y-1.5">
                  <Label htmlFor="clientId">Client enregistré</Label>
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
            </CardContent>
          </Card>

          <Card className={step === 2 ? "" : "hidden"}>
            <CardContent className="space-y-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                  {USAGE_STEP_LABELS[usage]}
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="dreamDate">
                    {usage === "ancien" ? "Date du songe ancien" : "Date du songe"}
                  </Label>
                  <Input
                    id="dreamDate"
                    type="date"
                    value={dreamDate}
                    max={usage === "ancien" ? todayIso() : undefined}
                    onChange={(event) => setDreamDate(event.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="moment">Moment du réveil</Label>
                  <Select id="moment" value={moment} onChange={(event) => setMoment(event.target.value)}>
                    <option value="fin de nuit">Fin de nuit — heures tranquilles</option>
                    <option value="nuit">Dans la nuit</option>
                    <option value="au reveil">Au réveil</option>
                    <option value="indetermine">Indéterminé</option>
                  </Select>
                </div>

                {usage === "ancien" ? (
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="suites">Qu&apos;est-ce qui s&apos;est passé depuis ?</Label>
                    <Select id="suites" value={suites} onChange={(event) => setSuites(event.target.value)}>
                      {ONIRO_SUITES.map((option) => (
                        <option key={option.key} value={option.key}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                ) : null}

                {usage === "action" ? (
                  <>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="activite">Action ou activité envisagée</Label>
                      <Select id="activite" value={activite} onChange={(event) => setActivite(event.target.value)}>
                        {ACTIVITES.map((item) => (
                          <option key={item.key} value={item.key}>
                            {item.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Quand comptez-vous faire cette action ?</Label>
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
                          Une plage de dates
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="dateDebut">
                        {dateMode === "plage" ? "Premier jour visé" : "Jour visé"}
                      </Label>
                      <Input
                        id="dateDebut"
                        type="date"
                        value={dateDebut}
                        onChange={(event) => setDateDebut(event.target.value)}
                        required
                      />
                    </div>
                    {dateMode === "plage" ? (
                      <div className="space-y-1.5">
                        <Label htmlFor="dateFin">Dernier jour visé</Label>
                        <Input
                          id="dateFin"
                          type="date"
                          value={dateFin}
                          onChange={(event) => setDateFin(event.target.value)}
                          min={dateDebut}
                          required
                        />
                      </div>
                    ) : null}
                  </>
                ) : null}

                {usage === "question" ? (
                  <>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="theme">Domaine de la question</Label>
                      <Select id="theme" value={theme} onChange={(event) => setTheme(event.target.value)}>
                        {DOMAINES_QUESTIONS.map((domaine) => (
                          <option key={domaine.key} value={domaine.key}>
                            {domaine.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="questionDetail">La question posée avant le sommeil (facultatif)</Label>
                      <Input
                        id="questionDetail"
                        value={questionDetail}
                        onChange={(event) => setQuestionDetail(event.target.value)}
                        placeholder="Une seule question, posée avant de dormir — exemple : puis-je prêter cette somme ce mois-ci ?"
                      />
                    </div>
                  </>
                ) : null}

                {usage === "lecture" ? (
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="questionDetail">Question posée avant le sommeil (facultatif)</Label>
                    <Input
                      id="questionDetail"
                      value={questionDetail}
                      onChange={(event) => setQuestionDetail(event.target.value)}
                      placeholder="Facultatif — une seule question, posée avant le sommeil"
                    />
                  </div>
                ) : null}
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#1e1b4b]">
                    Les trois questions de la classe
                  </h3>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {[
                    {
                      label: "1. Charge au réveil",
                      value: charge,
                      set: setCharge,
                      options: CHARGE_OPTIONS,
                    },
                    {
                      label: "2. Persistance",
                      value: persistance,
                      set: setPersistance,
                      options: PERSISTANCE_OPTIONS,
                    },
                    {
                      label: "3. Relation à la question",
                      value: relation,
                      set: setRelation,
                      options: RELATION_OPTIONS,
                    },
                  ].map((question) => (
                    <div key={question.label} className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#a87926]">{question.label}</p>
                      {question.options.map((option) => (
                        <label
                          key={option.value}
                          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition ${
                            question.value === option.value
                              ? "border-[#c9a227] bg-[#fffaf0] text-[#1e1b4b]"
                              : "border-[#d6d3c9] bg-white text-[#374151] hover:bg-[#f5f2e9]"
                          }`}
                        >
                          <input
                            type="radio"
                            name={question.label}
                            value={option.value}
                            checked={question.value === option.value}
                            onChange={() => question.set(option.value)}
                            className="sr-only"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-[#c9a227]/40 bg-[#fffaf0] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#a87926]">
                    Classe du songe
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#1e1b4b]">{classInfo.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={step === 3 ? "" : "hidden"}>
            <CardContent className="space-y-5">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                  Symboles observés
                </h2>
              </div>
              {DREAM_THEMES.map((theme) => {
                const items = DREAM_SYMBOLS.filter((symbol) => DREAM_SYMBOL_THEMES[symbol.key] === theme.key);
                return (
                  <div key={theme.key} className="space-y-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1e1b4b]">{theme.label}</h3>
                      <p className="text-xs text-[#6b7280]">{theme.hint}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      {items.map((symbol) => (
                        <CheckCard
                          key={symbol.key}
                          checked={symbolKeys.includes(symbol.key)}
                          onToggle={() => toggleSymbol(symbol.key)}
                          tone={symbol.polarity > 0 ? "green" : symbol.polarity < 0 ? "red" : "gold"}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={symbol.picto}
                            alt=""
                            width={64}
                            height={64}
                            className="h-16 w-16 object-contain"
                            draggable={false}
                          />
                          <span className="text-[11px] font-medium leading-tight text-[#1f2937]">
                            {symbol.label}
                          </span>
                          <span className="text-[10px] text-[#6b7280]">
                            {symbol.polarity > 0 ? "favorable · à entretenir" : symbol.polarity < 0 ? "à corriger" : "message · à remercier"}
                          </span>
                        </CheckCard>
                      ))}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className={step === 4 ? "" : "hidden"}>
            <CardContent className="space-y-5">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                  Récit du songe
                </h2>
                <p className="mt-1 text-sm text-[#6b7280]">
                  Le récit libre de ce que vous avez vu et ressenti, pour la mémoire de la consultation. La lecture
                  suit la table des images cochées.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="image">Photographie facultative</Label>
                  <input
                    ref={fileRef}
                    id="image"
                    name="image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="flex h-10 w-full rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm text-[#1f2937] file:mr-3 file:rounded-md file:border-0 file:bg-[#f5f2e9] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#1e1b4b] hover:file:bg-[#eee9df]"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="observationDetail">Détail du songe</Label>
                  <Textarea
                    id="observationDetail"
                    rows={3}
                    value={observationDetail}
                    onChange={(event) => setObservationDetail(event.target.value)}
                    placeholder="Récit du songe, sensations, éléments non présents dans la table…"
                  />
                </div>
              </div>
              <details className="rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-3">
                <summary className="cursor-pointer text-sm font-semibold text-[#1e1b4b]">
                  Notes du praticien (facultatif)
                </summary>
                <p className="mt-1 text-xs text-[#6b7280]">
                  Déroulement du rêve, contexte de la consultation, attentes : notes de séance, sans effet sur la
                  lecture.
                </p>
                <div className="mt-4 space-y-5">
                  {observationCategoriesFor("Oniromancie pharaonique").map((category) => (
                    <div key={category.key} className="space-y-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1e1b4b]">{category.title}</h3>
                        <p className="text-xs text-[#6b7280]">{category.hint}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                        {category.items.map((item: ObservationItem) => (
                          <CheckCard
                            key={item.key}
                            checked={observationKeys.includes(item.key)}
                            onToggle={() => toggleObservation(item.key)}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.picto}
                              alt=""
                              width={64}
                              height={64}
                              className="h-16 w-16 object-contain"
                              draggable={false}
                            />
                            <span className="text-[11px] font-medium leading-tight text-[#1f2937]">
                              {item.label}
                            </span>
                          </CheckCard>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </details>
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
            {step < 4 ? (
              <Button type="button" onClick={(event) => { event.preventDefault(); next(); }}>
                Suivant <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={pending}>
                {pending
                  ? "Lecture en cours…"
                  : usage === "ancien"
                    ? "Relire le songe ancien"
                    : usage === "action"
                      ? "Lire le présage pour cette action"
                      : usage === "question"
                        ? "Répondre par le songe reçu"
                        : "Lire le songe"}
              </Button>
            )}
            {!autoConsultation ? (
              <Link href="/admin/knowledge" className={buttonVariantsLink()}>
                Ouvrir les sources
              </Link>
            ) : null}
          </div>
        </form>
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
