"use server";

import { revalidatePath } from "next/cache";
import { createUserAccount, deleteUserAccount, getPageUser, resetUserPassword, updateUserRole } from "@/lib/auth";
import { userAccountSchema, userPasswordSchema, zodError } from "@/lib/validation";

export type UserActionState = { error?: string; success?: string };

async function requireAdmin(): Promise<{ id: number } | null> {
  const user = await getPageUser();
  return user.role === "administrateur" ? { id: user.id } : null;
}

export async function createUserAction(
  _prev: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Gestion des comptes réservée à l'administrateur." };
  const parsed = userAccountSchema.safeParse({
    username: formData.get("username"),
    role: formData.get("role"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: zodError(parsed.error) };
  const result = await createUserAccount(parsed.data.username, parsed.data.password, parsed.data.role);
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin/users");
  return {
    success: `Compte « ${parsed.data.username} » créé (${parsed.data.role === "administrateur" ? "Administrateur" : "Oracle"}).`,
  };
}

export async function changeRoleAction(
  _prev: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Gestion des comptes réservée à l'administrateur." };
  const userId = Number(formData.get("userId"));
  const role = formData.get("role");
  if (!Number.isInteger(userId) || userId <= 0) return { error: "Compte introuvable." };
  if (role !== "administrateur" && role !== "oracle") return { error: "Rôle invalide." };
  if (userId === admin.id && role !== "administrateur") {
    return { error: "Vous ne pouvez pas retirer votre propre rôle d'administrateur." };
  }
  const result = updateUserRole(userId, role);
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin/users");
  return { success: "Rôle mis à jour." };
}

export async function resetPasswordAction(
  _prev: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Gestion des comptes réservée à l'administrateur." };
  const parsed = userPasswordSchema.safeParse({
    userId: formData.get("userId"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: zodError(parsed.error) };
  const result = await resetUserPassword(parsed.data.userId, parsed.data.password);
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin/users");
  return { success: "Mot de passe réinitialisé." };
}

export async function deleteUserAction(
  _prev: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Gestion des comptes réservée à l'administrateur." };
  const userId = Number(formData.get("userId"));
  if (!Number.isInteger(userId) || userId <= 0) return { error: "Compte introuvable." };
  const result = deleteUserAccount(userId, admin.id);
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin/users");
  return { success: "Compte supprimé." };
}
