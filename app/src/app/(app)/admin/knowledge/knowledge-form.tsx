"use client";

import Link from "next/link";
import { useState } from "react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { MODULES, STATUSES } from "@/lib/constants";
import { upsertKnowledgeAction, type KnowledgeState } from "./actions";

export type KnowledgeFormValue = {
  id: number;
  module: string;
  system: string;
  key: string;
  title: string;
  meaning: string;
  source: string | null;
  status: string;
};

export function KnowledgeForm({
  initial,
  systemsByModule,
  keySuggestions,
  sourceSuggestions,
}: {
  initial?: KnowledgeFormValue;
  systemsByModule: Record<string, string[]>;
  keySuggestions: Record<string, string[]>;
  sourceSuggestions: string[];
}) {
  const [module, setModule] = useState(initial?.module ?? "astromancie");
  const [system, setSystem] = useState(
    initial?.system ?? systemsByModule["astromancie"]?.[0] ?? "",
  );
  const [keySelect, setKeySelect] = useState(initial?.key ?? "");
  const [keyOther, setKeyOther] = useState("");
  const action = upsertKnowledgeAction.bind(null, initial?.id ?? null);
  const [state, formAction, pending] = useActionState<KnowledgeState, FormData>(action, {});

  const baseKeys = keySuggestions[`${module}::${system}`] ?? [];
  const keyOptions =
    initial?.key && initial.module === module && initial.system === system && !baseKeys.includes(initial.key)
      ? [initial.key, ...baseKeys]
      : baseKeys;

  function changeModule(value: string) {
    setModule(value);
    const nextSystems = systemsByModule[value] ?? [];
    setSystem(nextSystems[0] ?? "");
    setKeySelect("");
    setKeyOther("");
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm text-[#991b1b]">
          {state.error}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="module">Famille</Label>
          <Select id="module" name="module" value={module} onChange={(event) => changeModule(event.target.value)}>
            {Object.entries(MODULES).map(([key, value]) => (
              <option key={key} value={key}>{value.label}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="system">Système</Label>
          <Select
            id="system"
            name="system"
            value={system}
            onChange={(event) => {
              setSystem(event.target.value);
              setKeySelect("");
              setKeyOther("");
            }}
          >
            {(systemsByModule[module] ?? []).map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="keySelect">Clé / mot-clé</Label>
          <Select
            id="keySelect"
            name="keySelect"
            value={keySelect}
            onChange={(event) => setKeySelect(event.target.value)}
            required
          >
            <option value="">— Choisir une clé —</option>
            {keyOptions.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
            <option value="__autre__">Autre (saisie libre)</option>
          </Select>
        </div>
        {keySelect === "__autre__" ? (
          <div className="space-y-1.5">
            <Label htmlFor="keyOther">Préciser la clé</Label>
            <Input
              id="keyOther"
              name="keyOther"
              value={keyOther}
              onChange={(event) => setKeyOther(event.target.value)}
              required
              placeholder="Signe, Odù, motif, décan…"
            />
          </div>
        ) : null}
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="title">Titre de l'entrée</Label>
          <Input id="title" name="title" defaultValue={initial?.title ?? ""} required placeholder="Intitulé documentaire" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="meaning">Interprétation documentée</Label>
          <Textarea
            id="meaning"
            name="meaning"
            defaultValue={initial?.meaning ?? ""}
            required
            placeholder="Contenu de l'interprétation, sans extrapolation au-delà de la source."
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="source">Source bibliographique / traditionnelle</Label>
          <Input
            id="source"
            name="source"
            defaultValue={initial?.source ?? ""}
            list="source-list"
            required
            placeholder="Auteur, titre, manuscrit, page, édition ou provenance"
          />
          <datalist id="source-list">
            {sourceSuggestions.map((source) => (
              <option key={source} value={source} />
            ))}
          </datalist>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Statut</Label>
          <Select id="status" name="status" defaultValue={initial?.status ?? "à vérifier"}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </Select>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : initial ? "Enregistrer les modifications" : "Ajouter l'entrée"}
        </Button>
        <Link href="/admin/knowledge" className="inline-flex items-center rounded-lg border border-[#d6d3c9] bg-white px-4 py-2 text-sm font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9]">
          Annuler
        </Link>
      </div>
    </form>
  );
}
