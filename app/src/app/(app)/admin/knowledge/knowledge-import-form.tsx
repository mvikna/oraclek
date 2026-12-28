"use client";

import { useActionState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { importKnowledgeAction, type KnowledgeState } from "./actions";

export function KnowledgeImportForm() {
  const [state, action, pending] = useActionState<KnowledgeState, FormData>(
    importKnowledgeAction,
    {},
  );
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <div className="min-w-[220px] flex-1 space-y-1">
        <label htmlFor="csvfile" className="text-xs font-medium text-[#6b7280]">
          Fichier CSV
        </label>
        <input
          id="csvfile"
          name="csvfile"
          type="file"
          accept=".csv"
          required
          className="h-10 w-full rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-[#1e1b4b] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
        />
      </div>
      <Button type="submit" disabled={pending}>
        <Upload className="h-4 w-4" /> {pending ? "Import…" : "Importer"}
      </Button>
      {state.error ? <p className="w-full text-sm text-[#991b1b]">{state.error}</p> : null}
      {state.imported ? (
        <p className="w-full text-sm font-semibold text-[#166534]">
          {state.imported} entrée(s) importée(s).
        </p>
      ) : null}
    </form>
  );
}
