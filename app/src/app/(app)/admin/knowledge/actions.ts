"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteKnowledge, importKnowledge, upsertKnowledge } from "@/lib/knowledge";
import { knowledgeSchema, zodError } from "@/lib/validation";
import { getPageUser } from "@/lib/auth";

async function requireAdmin(): Promise<void> {
  const user = await getPageUser();
  if (user.role !== "administrateur") {
    throw new Error("Action réservée à l'administrateur.");
  }
}

export type KnowledgeState = { error?: string; imported?: number };

export async function upsertKnowledgeAction(
  id: number | null,
  _prev: KnowledgeState,
  formData: FormData,
): Promise<KnowledgeState> {
  await requireAdmin();
  const keySelect = String(formData.get("keySelect") ?? "");
  const keyOther = String(formData.get("keyOther") ?? "");
  const key = keySelect === "__autre__" ? keyOther : keySelect;
  const raw = {
    id: id ?? undefined,
    module: String(formData.get("module") ?? ""),
    system: String(formData.get("system") ?? ""),
    key,
    title: String(formData.get("title") ?? ""),
    meaning: String(formData.get("meaning") ?? ""),
    source: String(formData.get("source") ?? ""),
    status: String(formData.get("status") ?? "à vérifier"),
  };
  const parsed = knowledgeSchema.safeParse(raw);
  if (!parsed.success) return { error: zodError(parsed.error) };
  upsertKnowledge(parsed.data);
  revalidatePath("/admin/knowledge");
  revalidatePath("/");
  redirect("/admin/knowledge");
}

export async function deleteKnowledgeAction(id: number): Promise<void> {
  await requireAdmin();
  deleteKnowledge(id);
  revalidatePath("/admin/knowledge");
  revalidatePath("/");
}

export async function importKnowledgeAction(
  _prev: KnowledgeState,
  formData: FormData,
): Promise<KnowledgeState> {
  await requireAdmin();
  const file = formData.get("csvfile");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Sélectionnez un fichier CSV." };
  }
  try {
    const count = importKnowledge(await file.text());
    revalidatePath("/admin/knowledge");
    revalidatePath("/");
    return { imported: count };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Import impossible." };
  }
}
