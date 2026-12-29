"use server";

import { revalidatePath } from "next/cache";
import { restoreBackup } from "@/lib/backup";
import { getPageUser, isPublicDemo } from "@/lib/auth";

export type RestoreState = { error?: string; success?: boolean };

export async function restoreBackupAction(
  _prev: RestoreState,
  formData: FormData,
): Promise<RestoreState> {
  if (isPublicDemo()) {
    return { error: "La restauration est désactivée sur la démonstration publique." };
  }
  const actor = await getPageUser();
  if (actor.role !== "administrateur") {
    return { error: "Restauration réservée à l'administrateur." };
  }
  const file = formData.get("backup_file");
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".zip")) {
    return { error: "Sélectionnez une archive ZIP ORACLEK." };
  }
  try {
    await restoreBackup(Buffer.from(await file.arrayBuffer()));
    revalidatePath("/");
    revalidatePath("/history");
    revalidatePath("/clients");
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Restauration refusée." };
  }
}
