"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CalendarDays, Copy, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MAX_PARTICIPANTS, systemLabel } from "@/lib/constants";
import { formatAbidjan } from "@/lib/utils";
import {
  createAppointmentAction,
  updateAppointmentAction,
  type AppointmentFormState,
} from "./actions";

export type AppointmentFormValue = {
  id: number;
  client_id: number;
  scheduled_at: string;
  system: string;
  oracle_name: string;
  modality: string;
  duration_minutes: number;
  max_participants: number;
  notes: string;
};

type ClientOption = { id: number; name: string; code: string };

function toLocalInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function AppointmentForm({
  clients,
  systems,
  appointment,
}: {
  clients: ClientOption[];
  systems: string[];
  appointment?: AppointmentFormValue;
}) {
  const action = appointment
    ? (prev: AppointmentFormState, formData: FormData) =>
        updateAppointmentAction(appointment.id, prev, formData)
    : createAppointmentAction;
  const [state, formAction, pending] = useActionState<AppointmentFormState, FormData>(action, {});

  if (state.success) {
    const success = state.success;
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#c9e3d2] bg-[#f2faf4] p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#469d63] text-white">
              <PartyPopper className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2f5d3a]">
                Rendez-vous planifié
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#1e1b4b]">{success.code}</h2>
            </div>
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-[#6b7280]">Client</dt><dd className="font-semibold text-[#1e1b4b]">{success.clientName}</dd></div>
            <div><dt className="text-[#6b7280]">Date</dt><dd className="font-medium text-[#1e1b4b]">{formatAbidjan(success.scheduledAt)}</dd></div>
            <div><dt className="text-[#6b7280]">Système</dt><dd className="font-medium text-[#1e1b4b]">{success.system}</dd></div>
            <div><dt className="text-[#6b7280]">Durée</dt><dd className="font-medium text-[#1e1b4b]">{success.durationMinutes} minutes</dd></div>
          </dl>
          <div className="mt-4 rounded-xl border border-[#d8e8df] bg-white p-4">
            <p className="text-xs font-semibold text-[#2f5d3a]">Lien à transmettre par un premier canal</p>
            <p className="mt-1 break-all text-sm text-[#1e1b4b]">{success.meetingUrl}</p>
            <Button
              type="button"
              variant="secondary"
              className="mt-2"
              onClick={() => navigator.clipboard.writeText(success.meetingUrl)}
            >
              <Copy className="h-4 w-4" /> Copier le lien
            </Button>
          </div>
          <div className="mt-3 rounded-xl border border-[#eadbb8] bg-[#fffaf0] p-4">
            <p className="text-xs font-semibold text-[#8a6416]">Mot de passe à communiquer séparément</p>
            <p className="mt-1 font-mono text-lg font-bold text-[#1e1b4b]">{success.password}</p>
            <Button
              type="button"
              variant="secondary"
              className="mt-2"
              onClick={() => navigator.clipboard.writeText(success.password)}
            >
              <Copy className="h-4 w-4" /> Copier le mot de passe
            </Button>
            <p className="mt-2 text-xs text-[#8a6416]">
              Ce mot de passe n'est affiché qu'à la création. Il n'est pas stocké en clair.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/appointments" className="inline-flex items-center gap-2 rounded-lg bg-[#1e1b4b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#312e81]">
              Retour à l'agenda
            </Link>
            <Link href={`/appointments/${success.id}`} className="inline-flex items-center gap-2 rounded-lg border border-[#d6d3c9] bg-white px-4 py-2 text-sm font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9]">
              Voir la fiche
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm text-[#991b1b]">
          {state.error}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="clientId">Client enregistré</Label>
          <Select id="clientId" name="clientId" defaultValue={appointment?.client_id ?? 0} required>
            <option value={0}>— Choisir un client enregistré —</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} · {client.code}
              </option>
            ))}
          </Select>
          <p className="text-xs text-[#6b7280]">
            Le client doit être enregistré avant de planifier un rendez-vous.{" "}
            <Link href="/clients/new" className="font-semibold text-[#1e3a8a] underline">Nouveau client</Link>
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="scheduledAt">Date et heure</Label>
          <Input
            id="scheduledAt"
            name="scheduledAt"
            type="datetime-local"
            defaultValue={appointment ? toLocalInput(appointment.scheduled_at) : ""}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="durationMinutes">Durée</Label>
          <Select id="durationMinutes" name="durationMinutes" defaultValue={appointment?.duration_minutes ?? 30}>
            {[15, 30, 45, 60, 90, 120].map((duration) => (
              <option key={duration} value={duration}>{duration} minutes</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="maxParticipants">Nombre maximal de participants</Label>
          <Select id="maxParticipants" name="maxParticipants" defaultValue={appointment?.max_participants ?? 1}>
            {MAX_PARTICIPANTS.map((number) => (
              <option key={number} value={number}>{number} participant{number > 1 ? "s" : ""}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="system">Système oraculaire</Label>
          <Select id="system" name="system" defaultValue={appointment?.system ?? systems[0]}>
            {systems.map((system) => (
              <option key={system} value={system}>{systemLabel(system)}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="oracleName">Nom de l'oracle</Label>
          <Input id="oracleName" name="oracleName" defaultValue={appointment?.oracle_name ?? ""} placeholder="Oracle" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="modality">Mode de séance</Label>
          <Select id="modality" name="modality" defaultValue={appointment?.modality ?? "video"}>
            <option value="video">Vidéo et audio</option>
            <option value="audio">Audio uniquement</option>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Note préparatoire</Label>
          <Textarea id="notes" name="notes" defaultValue={appointment?.notes ?? ""} placeholder="Préciser le contexte si nécessaire" />
        </div>
      </div>
      <label className="flex items-start gap-2 rounded-lg border border-[#e7e2d8] bg-[#fbfaf6] px-3 py-2 text-sm">
        <input type="checkbox" name="consent" defaultChecked={appointment ? true : false} className="mt-1" required />
        <span>Le client a consenti à la téléconsultation et a été informé des modalités de confidentialité.</span>
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : appointment ? "Enregistrer les modifications" : "Planifier et générer l'invitation"}
        </Button>
        <Link href="/appointments" className="inline-flex items-center rounded-lg border border-[#d6d3c9] bg-white px-4 py-2 text-sm font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9]">
          Annuler
        </Link>
      </div>
    </form>
  );
}
