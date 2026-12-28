"use server";

import { revalidatePath } from "next/cache";
import { marquerExercice } from "@/lib/formation";

export async function toggleExerciceAction(numero: number, reussi: boolean): Promise<void> {
  marquerExercice(numero, reussi);
  revalidatePath("/formation");
}
