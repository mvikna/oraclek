"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clientSchema, zodError } from "@/lib/validation";
import { createClient, updateClient } from "@/lib/clients";

export type ClientState = { error?: string };

function readClient(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    ageRange: String(formData.get("ageRange") ?? ""),
    sex: String(formData.get("sex") ?? ""),
    contact: String(formData.get("contact") ?? ""),
    location: String(formData.get("location") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    birthDate: String(formData.get("birthDate") ?? ""),
    birthTime: String(formData.get("birthTime") ?? ""),
  };
}

export async function createClientAction(_prev: ClientState, formData: FormData): Promise<ClientState> {
  const parsed = clientSchema.safeParse(readClient(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  const client = createClient(parsed.data);
  revalidatePath("/clients");
  redirect(`/clients/${client.id}`);
}

export async function updateClientAction(
  id: number,
  _prev: ClientState,
  formData: FormData,
): Promise<ClientState> {
  const parsed = clientSchema.safeParse(readClient(formData));
  if (!parsed.success) return { error: zodError(parsed.error) };
  updateClient(id, parsed.data);
  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
  redirect(`/clients/${id}`);
}
