"use server";

import { cookies } from "next/headers";
import { checkInvitation } from "@/lib/appointments";

export type InviteState = { error?: string; accepted?: boolean; appointmentId?: number };

export async function admitAction(
  token: string,
  _prev: InviteState,
  formData: FormData,
): Promise<InviteState> {
  const password = String(formData.get("password") ?? "");
  const result = checkInvitation(token, password);
  if (!result.ok || !result.participantKey || !result.appointment) {
    return { error: result.error ?? "Accès refusé." };
  }
  const store = await cookies();
  store.set(`oraclek_participant_${result.appointment.id}`, result.participantKey, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.ORACLEK_COOKIE_SECURE === "true",
    path: "/",
    maxAge: 60 * 60 * 6,
  });
  return { accepted: true, appointmentId: result.appointment.id };
}
