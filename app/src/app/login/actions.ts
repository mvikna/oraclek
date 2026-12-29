"use server";

import { redirect } from "next/navigation";
import { login } from "@/lib/auth";
import { loginSchema, zodError } from "@/lib/validation";

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const rawRole = formData.get("role");
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    role: rawRole === "administrateur" || rawRole === "oracle" ? rawRole : undefined,
  });
  if (!parsed.success) return { error: zodError(parsed.error) };
  const role = parsed.data.role ?? "oracle";
  const user = await login(parsed.data.username, parsed.data.password, role);
  if (!user) {
    return {
      error:
        "Identifiant, mot de passe ou type de compte incorrect. Vérifiez le type de compte sélectionné (Administrateur ou Oracle).",
    };
  }
  redirect(user.role === "administrateur" ? "/admin" : "/");
}
