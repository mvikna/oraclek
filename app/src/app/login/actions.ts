"use server";

import { redirect } from "next/navigation";
import { login } from "@/lib/auth";
import { loginSchema, zodError } from "@/lib/validation";

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: zodError(parsed.error) };
  const user = await login(parsed.data.username, parsed.data.password);
  if (!user) return { error: "Identifiant ou mot de passe incorrect." };
  redirect("/");
}
