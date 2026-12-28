"use client";

import { useActionState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { restoreBackupAction, type RestoreState } from "./actions";

export function RestoreForm() {
  const [state, action, pending] = useActionState<RestoreState, FormData>(restoreBackupAction, {});
  return (
    <form action={action} className="space-y-3">
      <input
        id="backup_file"
        name="backup_file"
        type="file"
        accept=".zip"
        required
        className="h-10 w-full rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-[#1e1b4b] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
      />
      <Button type="submit" disabled={pending}>
        <Upload className="h-4 w-4" /> {pending ? "Restauration…" : "Restaurer"}
      </Button>
      {state.error ? <p className="text-sm text-[#991b1b]">{state.error}</p> : null}
      {state.success ? (
        <p className="text-sm font-semibold text-[#166534]">Restauration terminée.</p>
      ) : null}
    </form>
  );
}
