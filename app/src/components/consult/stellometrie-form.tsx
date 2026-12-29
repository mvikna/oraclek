"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { DateNaissanceField } from "@/components/ui/date-naissance";
import { HorlogeField } from "@/components/ui/horloge";
import { analyzeConsultationAction, type AnalyzeState } from "@/app/(app)/consult/[group]/actions";
import { ConsultationResult } from "@/components/consult/consultation-result";
import { BrouillonBanniere } from "@/components/consult/brouillon-banniere";
import { AutoConsultationMention } from "@/components/auto-consultation/auto-consultation-mention";
import { useBrouillon, effacerBrouillon } from "@/lib/brouillons";
import { buttonVariantsLink, type ClientOption } from "@/components/consult/shared";
import { DOMAINES_QUESTIONS, DEROULEMENTS, type Deroulement } from "@/lib/engines/stellometrie";

const EVENEMENTS = [
  {
    value: "aucun",
    label: "Aucun événement particulier",
    picto: "/img/pictos/stello_evt_aucun.png",
  },
  {
    value: "favorable",
    label: "Conjonction favorable observée",
    picto: "/img/pictos/stello_evt_favorable.png",
  },
  {
    value: "defavorable",
    label: "Éclipse ou conjonction défavorable",
    picto: "/img/pictos/stello_evt_defavorable.png",
  },
];

const ACTIVITES = [
  "voyage",
  "commerce",
  "mariage",
  "plantation",
  "construction",
  "demenagement",
  "justice",
  "etudes",
  "sante",
  "spiritualite",
  "negociation",
  "signature",
  "emploi",
  "naissance",
  "cloture",
  "projet",
  "achat_bien",
  "autre",
] as const;

const ACTIVITE_LABELS: Record<string, string> = {
  voyage: "Voyage ou déplacement important",
  commerce: "Commerce, vente ou achat marchand",
  mariage: "Mariage, union ou fiançailles",
  plantation: "Plantation, semailles ou travaux agricole",
  construction: "Construction, travaux ou réparation d'un bâtiment",
  demenagement: "Déménagement ou changement de résidence",
  justice: "Procès, litige ou démarche de justice",
  etudes: "Études, examen ou concours",
  sante: "Soin, traitement ou opération de santé",
  spiritualite: "Cérémonie, culte, initiation ou offrande",
  negociation: "Négociation, réunion ou réconciliation",
  signature: "Signature, contrat ou engagement écrit",
  emploi: "Recherche d'emploi, candidature ou entretien",
  naissance: "Naissance attendue ou projet d'enfant",
  cloture: "Bilan, clôture ou fin d'un cycle",
  projet: "Lancement de projet ou début d'activité",
  achat_bien: "Achat ou vente d'un bien (terrain, maison, animal)",
  autre: "Autre activité",
};

type Usage = "chemin" | "conseil" | "evenement" | "question";

const STELLO_USAGE_PICTOS: Record<Usage, string> = {
  chemin: "/img/pictos/stello_usage_chemin.png",
  conseil: "/img/pictos/stello_usage_conseil.png",
  evenement: "/img/pictos/stello_usage_evenement.png",
  question: "/img/pictos/stello_usage_question.png",
};

const USAGES: { key: Usage; label: string }[] = [
  { key: "chemin", label: "Connaître son chemin de vie" },
  { key: "conseil", label: "Conseil pour une action" },
  { key: "evenement", label: "Comprendre un événement passé" },
  { key: "question", label: "Poser une question" },
];

const STEP_LABELS: Record<Usage, string> = {
  chemin: "Lecture du ciel de naissance",
  conseil: "Action visée",
  evenement: "Événement révolu",
  question: "Votre question",
};

function dateDuJour(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Abidjan" }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function StellometrieForm({
  clients,
  initialClientId,
  autoConsultation = false,
}: {
  clients: ClientOption[];
  initialClientId?: number;
  autoConsultation?: boolean;
}) {
  const [usage, setUsage] = useBrouillon<Usage>("stellometrie", "usage", "chemin");
  const [clientId, setClientId] = useBrouillon<number>("stellometrie", "clientId", initialClientId ?? 0);
  const [birthDate, setBirthDate] = useBrouillon("stellometrie", "birthDate", "");
  const [birthTime, setBirthTime] = useBrouillon("stellometrie", "birthTime", "");
  const [evenement, setEvenement] = useBrouillon("stellometrie", "evenement", "aucun");
  const [activite, setActivite] = useBrouillon<string>("stellometrie", "activite", "voyage");
  const [dateMode, setDateMode] = useBrouillon<"jour" | "plage">("stellometrie", "dateMode", "jour");
  const [dateDebut, setDateDebut] = useBrouillon("stellometrie", "dateDebut", "");
  const [dateFin, setDateFin] = useBrouillon("stellometrie", "dateFin", "");
  const [deroulement, setDeroulement] = useBrouillon<Deroulement>("stellometrie", "deroulement", "inconnu");
  const [natureEvenement, setNatureEvenement] = useBrouillon<string>("stellometrie", "natureEvenement", "");
  const [questionTheme, setQuestionTheme] = useBrouillon<string>("stellometrie", "questionTheme", "argent");
  const [questionDetail, setQuestionDetail] = useBrouillon("stellometrie", "questionDetail", "");
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<AnalyzeState | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* Les données de naissance sont extraites directement de la fiche client. */
  const clientChoisi = useMemo(
    () => (autoConsultation ? null : clients.find((client) => client.id === clientId) ?? null),
    [clients, clientId, autoConsultation],
  );

  useEffect(() => {
    if (clientChoisi?.birth_date) setBirthDate(clientChoisi.birth_date);
    if (clientChoisi?.birth_time) setBirthTime(clientChoisi.birth_time);
    else if (clientChoisi) setBirthTime("");
  }, [clientChoisi]);

  const aujourdHui = useMemo(() => dateDuJour(), []);

  const steps: [string, string] = ["Naissance", STEP_LABELS[usage]];

  function next() {
    setError(null);
    if (!autoConsultation && !clientId) {
      setError("Choisissez un client enregistré avant de continuer.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      setError("Renseignez la date de naissance complète (jour, mois et année).");
      return;
    }
    setStep2(true);
  }

  const [step2, setStep2] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("module", "astromancie");
    formData.set("group", "astromancie");
    formData.set("system", "Astralité pharaonique");
    formData.set("cadre", "Consultation personnelle");
    formData.set("clientId", String(clientId));
    if (autoConsultation) formData.set("autoConsultation", "1");
    formData.set(
      "questionTheme",
      usage === "question"
        ? DOMAINES_QUESTIONS.find((domaine) => domaine.key === questionTheme)?.label ?? "Autre question"
        : "Non précisé",
    );
    formData.set(
      "questionDetail",
      usage === "question"
        ? questionDetail
        : usage === "evenement"
          ? `Événement révolu du ${dateDebut}${dateMode === "plage" && dateFin ? ` au ${dateFin}` : ""}${natureEvenement ? ` — nature : ${ACTIVITE_LABELS[natureEvenement] ?? natureEvenement}` : ""}`
          : "",
    );
    formData.set("observationDetail", "Position calculée");
    formData.set("birthDate", birthDate);
    formData.set("birthTime", birthTime);
    formData.set("celestialEvent", evenement);
    formData.set("stelloUsage", usage);
    if (usage === "conseil") {
      formData.set("stelloActivite", activite);
      formData.set("stelloDateDebut", dateDebut);
      formData.set("stelloDateFin", dateMode === "plage" ? dateFin : dateDebut);
    }
    if (usage === "evenement") {
      formData.set("stelloDateDebut", dateDebut);
      formData.set("stelloDateFin", dateMode === "plage" ? dateFin : dateDebut);
      if (natureEvenement) formData.set("stelloActivite", natureEvenement);
      formData.set("stelloDeroulement", deroulement);
    }
    if (usage === "question") {
      formData.set("stelloQuestionTheme", questionTheme);
    }
    formData.set("configMode", "dessin");
    startTransition(async () => {
      const result = await analyzeConsultationAction(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setState(result);
      if (result.consultationId) effacerBrouillon("stellometrie");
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
        style={{ background: "linear-gradient(120deg, #073c7c 0%, #1e1b4b 62%, #312e81 100%)" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:20px_20px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
            Stellométrie · Oracle des 36 décans
          </p>
          <div className="mt-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/pictos/sys_astralite.png"
              alt=""
              width={72}
              height={72}
              className="h-[72px] w-[72px] rounded-xl bg-white/90 object-contain p-1 shadow-sm"
            />
            <h1 className="font-serif text-3xl font-semibold tracking-tight">
              Chemin de vie, conseil d&apos;action, événements et questions
            </h1>
          </div>
        </div>
      </div>

      <div className={state ? "hidden" : ""}>
        {autoConsultation ? <AutoConsultationMention className="mb-4" /> : null}
        <ol className="mb-4 grid grid-cols-2 gap-2">
          {steps.map((label, index) => {
            const number = index + 1;
            const active = (step2 ? 2 : 1) === number;
            const done = (step2 ? 2 : 1) > number;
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
          <BrouillonBanniere form="stellometrie" />
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#991b1b]"
            >
              {error}
            </div>
          ) : null}

          <Card className={step2 ? "hidden" : ""}>
            <CardContent className="space-y-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                  Pourquoi consultez-vous l&apos;oracle ?
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {USAGES.map((item) => (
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
                        src={STELLO_USAGE_PICTOS[item.key]}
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

              <div className={`grid gap-4 ${autoConsultation ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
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
                <div className="space-y-1.5">
                  <Label>Date de naissance *</Label>
                  <DateNaissanceField value={birthDate} onChange={setBirthDate} required />
                </div>
                <div className="space-y-1.5">
                  <Label>Heure de naissance (facultatif)</Label>
                  <HorlogeField value={birthTime} onChange={setBirthTime} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={step2 ? "" : "hidden"}>
            <CardContent className="space-y-4">
              {usage === "chemin" ? (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      Lecture du ciel de naissance
                    </h2>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <Label htmlFor="evenement">Événement céleste — un seul choix, « aucun » par défaut</Label>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {EVENEMENTS.map((option) => {
                        const active = evenement === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setEvenement(option.value)}
                            className={`rounded-xl border p-3 text-left transition ${
                              active
                                ? "border-[#c9a227] bg-[#fffaf0] ring-2 ring-[#c9a227]/30"
                                : "border-[#d6d3c9] bg-white hover:bg-[#f5f2e9]"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={option.picto}
                                alt=""
                                width={36}
                                height={36}
                                className="h-9 w-9 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                                draggable={false}
                              />
                              <span className="text-sm font-semibold text-[#1e1b4b]">{option.label}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : null}

              {usage === "conseil" ? (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      Action visée
                    </h2>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="activite">Activité ou action envisagée</Label>
                      <Select id="activite" value={activite} onChange={(event) => setActivite(event.target.value)}>
                        {ACTIVITES.map((key) => (
                          <option key={key} value={key}>
                            {ACTIVITE_LABELS[key]}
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
                  </div>
                </>
              ) : null}

              {usage === "evenement" ? (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      Événement révolu à faire relire
                    </h2>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Quand l&apos;événement s&apos;est-il produit ?</Label>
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
                          Une période (jusqu&apos;à 60 jours)
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="dateDebut">
                        {dateMode === "plage" ? "Premier jour de l'événement" : "Jour de l'événement"}
                      </Label>
                      <Input
                        id="dateDebut"
                        type="date"
                        value={dateDebut}
                        max={aujourdHui}
                        onChange={(event) => setDateDebut(event.target.value)}
                        required
                      />
                    </div>
                    {dateMode === "plage" ? (
                      <div className="space-y-1.5">
                        <Label htmlFor="dateFin">Dernier jour de la période</Label>
                        <Input
                          id="dateFin"
                          type="date"
                          value={dateFin}
                          onChange={(event) => setDateFin(event.target.value)}
                          min={dateDebut}
                          max={aujourdHui}
                          required
                        />
                      </div>
                    ) : null}
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="natureEvenement">De quoi s&apos;agissait-il ?</Label>
                      <Select
                        id="natureEvenement"
                        value={natureEvenement}
                        onChange={(event) => setNatureEvenement(event.target.value)}
                      >
                        <option value="">Sans préciser la nature</option>
                        {ACTIVITES.map((key) => (
                          <option key={key} value={key}>
                            {ACTIVITE_LABELS[key]}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="deroulement">Comment s&apos;est-il déroulé ?</Label>
                      <Select
                        id="deroulement"
                        value={deroulement}
                        onChange={(event) => setDeroulement(event.target.value as Deroulement)}
                      >
                        {DEROULEMENTS.map((option) => (
                          <option key={option.key} value={option.key}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </>
              ) : null}

              {usage === "question" ? (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      Votre question à l&apos;oracle
                    </h2>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="questionTheme">Domaine de la question</Label>
                      <Select
                        id="questionTheme"
                        value={questionTheme}
                        onChange={(event) => setQuestionTheme(event.target.value)}
                      >
                        {DOMAINES_QUESTIONS.map((domaine) => (
                          <option key={domaine.key} value={domaine.key}>
                            {domaine.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="questionDetail">Votre question (facultatif)</Label>
                      <Input
                        id="questionDetail"
                        type="text"
                        value={questionDetail}
                        onChange={(event) => setQuestionDetail(event.target.value)}
                        placeholder="Exemple : puis-je prêter cette somme à mon cousin ce mois-ci ?"
                      />
                    </div>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-2">
            {step2 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={(event) => {
                  event.preventDefault();
                  setStep2(false);
                }}
              >
                <ArrowLeft className="h-4 w-4" /> Précédent
              </Button>
            ) : null}
            {!step2 ? (
              <Button type="button" onClick={(event) => { event.preventDefault(); next(); }}>
                Suivant <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={pending}>
                {pending
                  ? "Lecture en cours…"
                  : usage === "conseil"
                    ? "Conseiller cette action"
                    : usage === "evenement"
                      ? "Relire l'événement dans le ciel"
                      : usage === "question"
                        ? "Poser la question"
                        : "Lire le chemin de vie"}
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
            setStep2(false);
          }}
        />
      ) : null}
    </div>
  );
}
