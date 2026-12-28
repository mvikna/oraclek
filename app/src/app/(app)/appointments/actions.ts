"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { appointmentSchema, zodError } from "@/lib/validation";
import { db } from "@/lib/db";
import {
  cancelAppointment,
  confirmAppointment,
  createAppointment,
  endAppointment,
  setCapacity,
  updateAppointment,
  type AppointmentInput,
} from "@/lib/appointments";

export type AppointmentSuccess = {
  id: number;
  code: string;
  clientName: string;
  meetingUrl: string;
  password: string;
  scheduledAt: string;
  system: string;
  durationMinutes: number;
  maxParticipants: number;
};

export type AppointmentFormState = {
  error?: string;
  success?: AppointmentSuccess;
};

async function baseUrl(): Promise<string> {
  const store = await headers();
  const host = store.get("x-forwarded-host") ?? store.get("host") ?? "localhost:3000";
  const proto = store.get("x-forwarded-proto") ?? (process.env.NODE_ENV === "production" ? "https" : "http");
  return process.env.ORACLEK_PUBLIC_URL ?? `${proto}://${host}`;
}

function readInput(formData: FormData): AppointmentInput {
  const raw = String(formData.get("scheduledAt") ?? "");
  const scheduledAt = raw.length === 16 ? `${raw}:00Z` : raw;
  return {
    clientId: Number(formData.get("clientId") ?? 0),
    scheduledAt,
    system: String(formData.get("system") ?? ""),
    oracleName: String(formData.get("oracleName") ?? ""),
    modality: String(formData.get("modality") ?? "video") === "audio" ? "audio" : "video",
    durationMinutes: Number(formData.get("durationMinutes") ?? 30),
    maxParticipants: Number(formData.get("maxParticipants") ?? 1),
    notes: String(formData.get("notes") ?? ""),
    consent: formData.get("consent") === "on",
  };
}

export async function createAppointmentAction(
  _prev: AppointmentFormState,
  formData: FormData,
): Promise<AppointmentFormState> {
  const input = readInput(formData);
  const parsed = appointmentSchema.safeParse(input);
  if (!parsed.success) return { error: zodError(parsed.error) };
  try {
    const { row, invitation } = createAppointment(parsed.data, await baseUrl());
    revalidatePath("/appointments");
    const client = db.prepare("SELECT name FROM clients WHERE id=?").get(row.client_id) as
      | { name: string }
      | undefined;
    return {
      success: {
        id: row.id,
        code: row.code,
        clientName: client?.name ?? "Client",
        meetingUrl: invitation.meetingUrl,
        password: invitation.password,
        scheduledAt: row.scheduled_at,
        system: row.system,
        durationMinutes: row.duration_minutes,
        maxParticipants: row.max_participants,
      },
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Planification impossible." };
  }
}

export async function updateAppointmentAction(
  id: number,
  _prev: AppointmentFormState,
  formData: FormData,
): Promise<AppointmentFormState> {
  const input = readInput(formData);
  const parsed = appointmentSchema.safeParse(input);
  if (!parsed.success) return { error: zodError(parsed.error) };
  try {
    const { row, invitation } = updateAppointment(id, parsed.data, await baseUrl());
    revalidatePath("/appointments");
    revalidatePath(`/appointments/${id}`);
    const client = db.prepare("SELECT name FROM clients WHERE id=?").get(row.client_id) as
      | { name: string }
      | undefined;
    return {
      success: {
        id: row.id,
        code: row.code,
        clientName: client?.name ?? "Client",
        meetingUrl: invitation.meetingUrl,
        password: invitation.password,
        scheduledAt: row.scheduled_at,
        system: row.system,
        durationMinutes: row.duration_minutes,
        maxParticipants: row.max_participants,
      },
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Modification impossible." };
  }
}

export async function confirmAppointmentAction(id: number): Promise<void> {
  confirmAppointment(id);
  revalidatePath("/appointments");
  revalidatePath(`/appointments/${id}`);
  redirect(`/appointments/${id}`);
}

export async function endAppointmentAction(id: number): Promise<void> {
  endAppointment(id);
  revalidatePath("/appointments");
  revalidatePath(`/appointments/${id}`);
  redirect(`/appointments/${id}`);
}

export async function cancelAppointmentAction(id: number, formData: FormData): Promise<void> {
  const reason = String(formData.get("reason") ?? "");
  cancelAppointment(id, reason);
  revalidatePath("/appointments");
  redirect("/appointments");
}

export async function capacityAppointmentAction(id: number, formData: FormData): Promise<void> {
  const maximum = Number(formData.get("maxParticipants") ?? 1);
  try {
    setCapacity(id, maximum);
  } catch {
    redirect(`/appointments/${id}`);
  }
  revalidatePath("/appointments");
  revalidatePath(`/appointments/${id}`);
  redirect(`/appointments/${id}`);
}
