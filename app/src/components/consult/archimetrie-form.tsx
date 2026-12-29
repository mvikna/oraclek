"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { analyzeConsultationAction, type AnalyzeState } from "@/app/(app)/consult/[group]/actions";
import { ConsultationResult } from "@/components/consult/consultation-result";
import { BrouillonBanniere } from "@/components/consult/brouillon-banniere";
import { AutoConsultationMention } from "@/components/auto-consultation/auto-consultation-mention";
import { useBrouillon, effacerBrouillon } from "@/lib/brouillons";
import { buttonVariantsLink, type ClientOption } from "@/components/consult/shared";
import { ARCHI_MATERIALS, ARCHI_TYPES, ARCHI_LUMIERES, intentionsPour } from "@/lib/engines/archimetrie";
import {
  ARCHI_ETATS,
  ARCHI_TRAVAUX,
  ARCHI_USAGES,
  SAISONS_NILE,
  type ArchiUsage,
} from "@/lib/engines/archimetrie-usages";

function OptionCard({
  checked,
  onPick,
  children,
  tone = "amber",
}: {
  checked: boolean;
  onPick: () => void;
  children: React.ReactNode;
  tone?: "amber" | "teal";
}) {
  const active =
    tone === "teal"
      ? "border-[#0f766e] bg-[#ecfdf5] ring-2 ring-[#0f766e]/25"
      : "border-[#b45309] bg-[#fffaf0] ring-2 ring-[#b45309]/25";
  return (
    <label
      onClick={(event) => {
        if ((event.target as HTMLElement).tagName === "INPUT") return;
        event.preventDefault();
        onPick();
      }}
      className={`relative flex cursor-pointer flex-col gap-1 rounded-xl border p-3 transition ${active ? active : "border-[#e7e2d8] bg-white hover:bg-[#f5f2e9]"}`}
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

export function ArchimetrieForm({
  clients,
  initialClientId,
  autoConsultation = false,
}: {
  clients: ClientOption[];
  initialClientId?: number;
  autoConsultation?: boolean;
}) {
  const [step, setStep] = useBrouillon("archimetrie", "step", 1);
  const [usageBrouillon, setUsage] = useBrouillon<ArchiUsage>("archimetrie", "usage", "construction");
  /* Le rite de fondation n'est pas conduit en Auto-Consultation : seul le
     diagnostic des trois autres objectifs y est proposé. */
  const usage: ArchiUsage = autoConsultation && usageBrouillon === "fondation" ? "construction" : usageBrouillon;
  const [clientId, setClientId] = useBrouillon<number>("archimetrie", "clientId", initialClientId ?? 0);
  const [type, setType] = useBrouillon("archimetrie", "type", "pyramide");
  const [intention, setIntention] = useBrouillon("archimetrie", "intention", "");
  const [lumiere, setLumiere] = useBrouillon("archimetrie", "lumiere", "clarte");
  const [etat, setEtat] = useBrouillon("archimetrie", "etat", "aucune");
  const [baseM, setBaseM] = useBrouillon("archimetrie", "baseM", "");
  const [hauteurM, setHauteurM] = useBrouillon("archimetrie", "hauteurM", "");
  const [topM, setTopM] = useBrouillon("archimetrie", "topM", "");
  const [longueurM, setLongueurM] = useBrouillon("archimetrie", "longueurM", "");
  const [largeurM, setLargeurM] = useBrouillon("archimetrie", "largeurM", "");
  const [epaisseurM, setEpaisseurM] = useBrouillon("archimetrie", "epaisseurM", "");
  const [materiau, setMateriau] = useBrouillon("archimetrie", "materiau", "calcaire");
  const [travaux, setTravaux] = useBrouillon("archimetrie", "travaux", "trace");
  const [dateMode, setDateMode] = useBrouillon<"jour" | "plage">("archimetrie", "dateMode", "jour");
  const [dateDebut, setDateDebut] = useBrouillon("archimetrie", "dateDebut", "");
  const [dateFin, setDateFin] = useBrouillon("archimetrie", "dateFin", "");
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<AnalyzeState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const intentions = intentionsPour(type);
  const intentionData = intentions.find((item) => item.key === intention) ?? intentions[0];
  const materiauData = ARCHI_MATERIALS.find((item) => item.key === materiau) ?? ARCHI_MATERIALS[0];
  const lumiereData = ARCHI_LUMIERES.find((item) => item.key === lumiere) ?? ARCHI_LUMIERES[1];
  const etatData = ARCHI_ETATS.find((item) => item.key === etat) ?? ARCHI_ETATS[0];
  const travauxDef = ARCHI_TRAVAUX.find((item) => item.key === travaux) ?? ARCHI_TRAVAUX[0];
  const saisonIdeale = SAISONS_NILE[travauxDef.saisonIdeale];
  const besoinEdifice = usage === "construction" || usage === "fondation";
  const mesuresExistant = usage === "existant";

  function choisirType(cle: string) {
    setType(cle);
    /* L'intention suit le type : on repart de la première intention proposée
       pour la nouvelle forme — jamais d'intention d'une autre forme. */
    const premiere = intentionsPour(cle)[0];
    setIntention(premiere?.key ?? "");
  }

  function next() {
    setError(null);
    if (!autoConsultation && !clientId) {
      setError("Choisissez un maître d'ouvrage avant de continuer.");
      return;
    }
    if (usage === "calendrier" && !/^\d{4}-\d{2}-\d{2}$/.test(dateDebut)) {
      setError("Renseignez la date visée des travaux (jour, mois et année).");
      return;
    }
    if (usage === "calendrier" && dateMode === "plage" && dateFin && dateFin < dateDebut) {
      setError("La fin de la plage doit être postérieure ou égale au premier jour visé.");
      return;
    }
    /* Les mesures relevées se contrôlent au départ de l'étape 2 : elles se
       saisissent justement à cette étape, jamais avant. */
    if (mesuresExistant && step === 2) {
      const base = Number(String(baseM).replace(",", "."));
      const hauteur = Number(String(hauteurM).replace(",", "."));
      if (!Number.isFinite(base) || base <= 0 || !Number.isFinite(hauteur) || hauteur <= 0) {
        setError("Renseignez au moins la base et la hauteur relevées sur site, en mètres.");
        return;
      }
    }
    setStep(Math.min(3, step + 1));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("module", "archimetrie");
    formData.set("group", "archimetrie");
    formData.set("system", "Archimétrie");
    formData.set("cadre", "Consultation personnelle");
    formData.set("clientId", String(clientId));
    if (autoConsultation) formData.set("autoConsultation", "1");
    formData.set("questionTheme", "Architecture");
    formData.set(
      "questionDetail",
      usage === "calendrier"
        ? `Travaux visés : ${travauxDef.label}, le ${dateDebut}${dateMode === "plage" && dateFin ? ` au ${dateFin}` : ""}`
        : usage === "existant"
          ? `Examen d'un ${type === "mur" ? "édifice" : "édifice"} : ${intentionData.label}`
          : `Édifice projeté : ${intentionData.label}`,
    );
    formData.set(
      "observationDetail",
      usage === "existant"
        ? `État observé sur site : ${etatData.label.toLowerCase()} — ${etatData.note}.`
        : usage === "fondation"
          ? "Conduite réglée du rite de fondation et consécration."
          : "",
    );
    formData.set("configMode", "dessin");
    formData.set("archiUsage", usage);
    formData.set("archiType", type);
    formData.set("archiIntention", intentionData.key);
    formData.set("archiMateriau", materiau);
    if (usage === "construction" && type === "temple") formData.set("archiLumiere", lumiere);
    if (usage === "existant") formData.set("archiEtat", etat);
    if (usage === "calendrier") {
      formData.set("archiTravaux", travaux);
      formData.set("archiDateDebut", dateDebut);
      formData.set("archiDateFin", dateMode === "plage" ? dateFin : dateDebut);
    }
    if (usage === "fondation" && dateDebut) {
      formData.set("archiDateDebut", dateDebut);
    }
    if (mesuresExistant) {
      /* Les mesures relevées sur site, en unités actuelles (m) : le système
         les ramène à la coudée du cordeau pour les vérifications. */
      formData.set("archiBase", baseM);
      formData.set("archiHauteur", hauteurM);
      formData.set("archiTop", topM);
      formData.set("archiLongueur", longueurM);
      formData.set("archiLargeur", largeurM);
      formData.set("archiEpaisseur", epaisseurM);
    }
    startTransition(async () => {
      const result = await analyzeConsultationAction(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setState(result);
      if (result.consultationId) effacerBrouillon("archimetrie");
    });
  }

  const clientName = autoConsultation
    ? "Vous"
    : state?.input
      ? clients.find((client) => client.id === state.input?.clientId)?.name ?? "Client"
      : "";

  const STEP_LABELS: Record<ArchiUsage, string[]> = {
    construction: ["Objectif", "L'édifice souhaité", "Ce que la lecture rend"],
    calendrier: ["Objectif", "Travaux et dates", "Ciel des jours"],
    existant: ["Objectif", "L'édifice debout", "Ce que l'examen rend"],
    fondation: ["Objectif", "L'édifice à fonder", "Conduite du rite"],
  };
  const stepLabels = STEP_LABELS[usage];

  return (
    <div className="space-y-6">
      <div
        className="relative overflow-hidden rounded-2xl p-6 text-white sm:p-8"
        style={{ background: "linear-gradient(120deg, #b45309 0%, #1e1b4b 62%, #312e81 100%)" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:20px_20px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
            Archimétrie · L&apos;architecture sacrée
          </p>
          <div className="mt-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/pictos/archi_pyramide.png"
              alt=""
              width={72}
              height={72}
              className="h-[72px] w-[72px] rounded-xl bg-white/90 object-contain p-1 shadow-sm"
            />
            <h1 className="font-serif text-3xl font-semibold tracking-tight">
              Construction, calendrier, édifice debout et fondation
            </h1>
          </div>
        </div>
      </div>

      <div className={state ? "hidden" : ""}>
        {autoConsultation ? <AutoConsultationMention className="mb-4" /> : null}
        <ol className="mb-4 grid grid-cols-3 gap-2">
          {stepLabels.map((label, index) => {
            const number = index + 1;
            const active = step === number;
            const done = step > number;
            return (
              <li
                key={label}
                className={`rounded-xl border px-2 py-2 text-center text-[11px] font-semibold sm:text-xs ${
                  active
                    ? "border-[#b45309] bg-[#fffaf0] text-[#1e1b4b]"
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
          <BrouillonBanniere form="archimetrie" />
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
                {(autoConsultation
                  ? ARCHI_USAGES.filter((item) => item.key !== "fondation")
                  : ARCHI_USAGES
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setUsage(item.key)}
                    className={`rounded-2xl border px-3 py-3 transition ${
                      usage === item.key
                        ? "border-[#b45309] bg-[#fffaf0] ring-2 ring-[#b45309]/25"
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

              {!autoConsultation ? (
                <div className="space-y-1.5">
                  <Label htmlFor="clientId">Maître d&apos;ouvrage</Label>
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
            <CardContent className="space-y-5">
              {usage === "calendrier" ? (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      Travaux visés
                    </h2>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="travaux">Travaux envisagés</Label>
                    <Select id="travaux" value={travaux} onChange={(event) => setTravaux(event.target.value)}>
                      {ARCHI_TRAVAUX.map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.label}
                        </option>
                      ))}
                    </Select>
                    <p className="text-xs text-[#6b7280]">
                      {travauxDef.note} — saison qui les porte : {saisonIdeale.label}.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#b45309]/30 bg-[#fffaf0] p-3">
                    <div className="flex flex-wrap items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={saisonIdeale.picto}
                        alt=""
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-lg bg-white object-contain ring-1 ring-[#e7e2d8]"
                        draggable={false}
                      />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#b45309]">
                          Saison qui porte ces travaux
                        </p>
                        <p className="text-sm font-semibold text-[#1e1b4b]">{saisonIdeale.label}</p>
                        <p className="text-xs text-[#374151]">{saisonIdeale.note}</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Quand envisagez-vous ces travaux ?</Label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setDateMode("jour")}
                          className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                            dateMode === "jour"
                              ? "border-[#b45309] bg-[#fffaf0] text-[#1e1b4b]"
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
                              ? "border-[#b45309] bg-[#fffaf0] text-[#1e1b4b]"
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
              ) : (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      {usage === "existant" ? "L'édifice debout" : "L'édifice souhaité"}
                    </h2>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-[#1e1b4b]">Forme de l&apos;édifice</h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {ARCHI_TYPES.map((item) => (
                        <OptionCard
                          key={item.key}
                          checked={type === item.key}
                          onPick={() => choisirType(item.key)}
                          tone="amber"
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
                          <span className="text-[11px] font-semibold leading-tight text-[#1f2937]">
                            {item.label}
                          </span>
                          <span className="text-[10px] text-[#6b7280]">{item.note}</span>
                        </OptionCard>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-[#1e1b4b]">
                      {usage === "existant" ? "Ce que cet édifice est" : "Ce que l'édifice doit être"}
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {intentions.map((item) => (
                        <OptionCard
                          key={item.key}
                          checked={intentionData.key === item.key}
                          onPick={() => setIntention(item.key)}
                          tone="amber"
                        >
                          <span className="text-[12px] font-semibold leading-tight text-[#1f2937]">
                            {item.label}
                          </span>
                          <span className="text-[10px] leading-snug text-[#6b7280]">{item.note}</span>
                        </OptionCard>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-[#1e1b4b]">Matériau</h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {ARCHI_MATERIALS.map((item) => (
                        <OptionCard
                          key={item.key}
                          checked={materiau === item.key}
                          onPick={() => setMateriau(item.key)}
                          tone="teal"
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
                          <span className="text-[11px] font-semibold leading-tight text-[#1f2937]">{item.label}</span>
                          <span className="text-[10px] text-[#6b7280]">{item.usage}</span>
                        </OptionCard>
                      ))}
                    </div>
                  </div>

                  {usage === "construction" && type === "temple" ? (
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-[#1e1b4b]">La lumière de la salle</h3>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {ARCHI_LUMIERES.map((item) => (
                          <OptionCard
                            key={item.key}
                            checked={lumiere === item.key}
                            onPick={() => setLumiere(item.key)}
                            tone="teal"
                          >
                            <span className="text-[12px] font-semibold leading-tight text-[#1f2937]">
                              {item.label}
                            </span>
                            <span className="text-[10px] leading-snug text-[#6b7280]">{item.note}</span>
                          </OptionCard>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {mesuresExistant ? (
                    <>
                      <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-[#1e1b4b]">
                          Ce que vous relevez sur site (en mètres)
                        </h3>
                        <div className="grid gap-3 sm:grid-cols-3">
                          {(type === "pyramide" || type === "obelisque") ? (
                            <>
                              <div className="space-y-1.5">
                                <Label htmlFor="baseM">Base (m)</Label>
                                <Input id="baseM" type="number" min="0" step="any" value={baseM} onChange={(e) => setBaseM(e.target.value)} placeholder="ex. 23.0" />
                              </div>
                              {type === "obelisque" ? (
                                <div className="space-y-1.5">
                                  <Label htmlFor="topM">Côté au sommet (m, facultatif)</Label>
                                  <Input id="topM" type="number" min="0" step="any" value={topM} onChange={(e) => setTopM(e.target.value)} placeholder="≈ 60 % de la base" />
                                </div>
                              ) : null}
                              <div className="space-y-1.5">
                                <Label htmlFor="hauteurM">Hauteur (m)</Label>
                                <Input id="hauteurM" type="number" min="0" step="any" value={hauteurM} onChange={(e) => setHauteurM(e.target.value)} placeholder="ex. 14.6" />
                              </div>
                            </>
                          ) : null}
                          {type === "temple" ? (
                            <>
                              <div className="space-y-1.5">
                                <Label htmlFor="longueurM">Longueur (m)</Label>
                                <Input id="longueurM" type="number" min="0" step="any" value={longueurM} onChange={(e) => setLongueurM(e.target.value)} placeholder="ex. 17.8" />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="largeurM">Largeur (m)</Label>
                                <Input id="largeurM" type="number" min="0" step="any" value={largeurM} onChange={(e) => setLargeurM(e.target.value)} placeholder="ex. 11.0" />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="hauteurM">Hauteur (m)</Label>
                                <Input id="hauteurM" type="number" min="0" step="any" value={hauteurM} onChange={(e) => setHauteurM(e.target.value)} placeholder="ex. 6.8" />
                              </div>
                            </>
                          ) : null}
                          {type === "mur" ? (
                            <>
                              <div className="space-y-1.5">
                                <Label htmlFor="longueurM">Longueur (m)</Label>
                                <Input id="longueurM" type="number" min="0" step="any" value={longueurM} onChange={(e) => setLongueurM(e.target.value)} placeholder="ex. 31.4" />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="hauteurM">Hauteur (m)</Label>
                                <Input id="hauteurM" type="number" min="0" step="any" value={hauteurM} onChange={(e) => setHauteurM(e.target.value)} placeholder="ex. 2.6" />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="epaisseurM">Épaisseur (m)</Label>
                                <Input id="epaisseurM" type="number" min="0" step="any" value={epaisseurM} onChange={(e) => setEpaisseurM(e.target.value)} placeholder="ex. 1.05" />
                              </div>
                            </>
                          ) : null}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-[#1e1b4b]">
                          L&apos;état que vous observez
                        </h3>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {ARCHI_ETATS.map((item) => (
                            <OptionCard
                              key={item.key}
                              checked={etat === item.key}
                              onPick={() => setEtat(item.key)}
                              tone="amber"
                            >
                              <span className="text-[12px] font-semibold leading-tight text-[#1f2937]">
                                {item.label}
                              </span>
                              <span className="text-[10px] leading-snug text-[#6b7280]">{item.note}</span>
                            </OptionCard>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : null}

                  {besoinEdifice && !mesuresExistant && usage === "fondation" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="dateRite">Jour du rite (facultatif)</Label>
                      <Input
                        id="dateRite"
                        type="date"
                        value={dateDebut}
                        onChange={(event) => setDateDebut(event.target.value)}
                      />
                    </div>
                  ) : null}
                </>
              )}
            </CardContent>
          </Card>

          <Card className={step === 3 ? "" : "hidden"}>
            <CardContent className="space-y-5">
              {usage === "calendrier" ? (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      Ciel des jours (au retour de la lecture)
                    </h2>
                  </div>
                  <div className="rounded-xl border border-[#b45309]/30 bg-[#fffaf0] p-3 text-sm text-[#374151]">
                    Travaux visés : <strong>{travauxDef.label}</strong> — {travauxDef.note}. Saison
                    qui les porte : <strong>{saisonIdeale.label}</strong>.
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">
                      {usage === "existant" ? "Ce que l'examen rend" : "Ce que la lecture rend"}
                    </h2>
                  </div>
                  <div className="rounded-xl border border-[#b45309]/30 bg-[#fffaf0] p-3 text-sm leading-relaxed text-[#374151]">
                    {usage === "existant" ? (
                      <>
                        Édifice examiné : <strong>{ARCHI_TYPES.find((item) => item.key === type)?.label}</strong> en{" "}
                        <strong>{materiauData.label}</strong> — état relevé :{" "}
                        <strong>{etatData.label.toLowerCase()}</strong>.
                      </>
                    ) : usage === "fondation" ? (
                      <>
                        Rite préparé pour <strong>{ARCHI_TYPES.find((item) => item.key === type)?.label}</strong> —{" "}
                        <strong>{intentionData.label.toLowerCase()}</strong> — en{" "}
                        <strong>{materiauData.label}</strong>
                        {dateDebut ? ` — jour choisi : le ${dateDebut}` : " — jour à choisir faste"}.
                      </>
                    ) : (
                      <>
                        Édifice projeté : <strong>{ARCHI_TYPES.find((item) => item.key === type)?.label}</strong> —{" "}
                        <strong>{intentionData.label.toLowerCase()}</strong> — en{" "}
                        <strong>{materiauData.label}</strong>
                        {usage === "construction" && type === "temple" ? (
                          <>
                            {" "}— lumière demandée : <strong>{lumiereData.label.toLowerCase()}</strong>
                          </>
                        ) : null}
                        .
                      </>
                    )}
                  </div>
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
                  : usage === "calendrier"
                    ? "Peser les jours de ces travaux"
                    : usage === "existant"
                      ? "Examiner l'édifice debout"
                      : usage === "fondation"
                        ? "Conduire le rite de fondation"
                        : "Tracer l'édifice conforme"}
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
