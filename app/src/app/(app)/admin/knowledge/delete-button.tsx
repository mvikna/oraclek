"use client";

import { Trash2 } from "lucide-react";

export function DeleteKnowledgeButton({
  action,
}: {
  action: (formData: FormData) => Promise<void>;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm("Supprimer cette entrée du référentiel ?")) event.preventDefault();
      }}
      className="inline"
    >
      <button
        type="submit"
        className="inline-flex items-center gap-1 font-semibold text-[#991b1b] hover:underline"
      >
        <Trash2 className="h-3.5 w-3.5" /> Supprimer
      </button>
    </form>
  );
}
