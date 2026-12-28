"use client";

import { useActionState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatAbidjan } from "@/lib/utils";
import { ParticipantHeartbeat } from "@/components/appointments/participant-heartbeat";
import { admitAction, type InviteState } from "./actions";

export function InviteForm({
  token,
  summary,
}: {
  token: string;
  summary: { code: string; scheduledAt: string; system: string; durationMinutes: number };
}) {
  const [state, formAction, pending] = useActionState<InviteState, FormData>(
    admitAction.bind(null, token),
    {},
  );

  if (state.accepted && state.appointmentId) {
    return (
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#e8f5ee] text-[#166534]">
          <ShieldCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-[#1e1b4b]">Vous êtes admis</h1>
        <p className="mt-2 text-sm text-[#6b7280]">
          Gardez cet onglet ouvert jusqu'à la fin du rendez-vous.
        </p>
        <dl className="mt-5 space-y-2 rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-4 text-left text-sm">
          <div className="flex justify-between gap-3"><dt className="text-[#6b7280]">Référence</dt><dd className="font-mono text-xs text-[#1e1b4b]">{summary.code}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-[#6b7280]">Date</dt><dd className="text-right text-[#1e1b4b]">{formatAbidjan(summary.scheduledAt)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-[#6b7280]">Système</dt><dd className="text-[#1e1b4b]">{summary.system}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-[#6b7280]">Durée</dt><dd className="text-[#1e1b4b]">{summary.durationMinutes} minutes</dd></div>
        </dl>
        <p className="mt-4 text-xs text-[#6b7280]">L'oracle vous admettra dans la séance.</p>
        <ParticipantHeartbeat appointmentId={state.appointmentId} />
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#1e1b4b]">Accès à la consultation</h1>
        <p className="mt-2 text-sm text-[#6b7280]">
          {summary.code} · {summary.system} · {formatAbidjan(summary.scheduledAt)}
        </p>
      </div>
      {state.error ? (
        <div className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm text-[#991b1b]">
          {state.error}
        </div>
      ) : null}
      <div className="space-y-1.5">
        <Label htmlFor="password">Mot de passe communiqué par l'oracle</Label>
        <Input id="password" name="password" type="password" autoComplete="off" required />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Vérification…" : "Rejoindre la consultation"}
      </Button>
      <p className="text-center text-xs text-[#9ca3af]">
        Le mot de passe n'est pas stocké en clair.
      </p>
    </form>
  );
}
