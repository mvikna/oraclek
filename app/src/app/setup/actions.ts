"use server";

import { redirect } from "next/navigation";
import { setupAccount } from "@/lib/auth";
import { setupSchema, zodError } from "@/lib/validation";

export type SetupState = { error?: string };

export async function setupAction(_prev: SetupState, formData: FormData): Promise<SetupState> {
  const parsed = setupSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: zodError(parsed.error) };
  const user = await setupAccount(parsed.data.username, parsed.data.password);
  if (!user) return { error: "Un compte existe déjà. Connectez-vous." };
  redirect("/");
}
