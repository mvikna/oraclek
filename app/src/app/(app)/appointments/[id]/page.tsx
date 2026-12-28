import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { getAppointment, getAppointmentEvents } from "@/lib/appointments";
import { systemLabel } from "@/lib/constants";
import {
  cancelAppointmentAction,
  capacityAppointmentAction,
  confirmAppointmentAction,
  endAppointmentAction,
} from "../actions";
import { formatAbidjan, statusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AppointmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const appointment = getAppointment(Number(id));
  if (!appointment) notFound();
  const events = getAppointmentEvents(appointment.id);
  const closed = ["terminé", "annulé"].includes(appointment.status);
  const invitationActive = !closed && Boolean(appointment.invite_token_hash);

  return (
    <div className="space-y-6">
      <Link href="/appointments" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à l'agenda
      </Link>
      <PageHeader
        eyebrow="Rendez-vous"
        title={appointment.client_name ?? "Client non renseigné"}
        description={`${appointment.code} · ${formatAbidjan(appointment.scheduled_at)} · ${statusLabel(appointment.status)}`}
        actions={
          closed ? null : (
            <Link href={`/appointments/${appointment.id}/edit`} className={buttonVariants("secondary")}>
              Modifier / reporter
            </Link>
          )
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Détails</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[150px_1fr] gap-x-4 gap-y-3 text-sm">
              <dt className="text-[#6b7280]">Client</dt>
              <dd className="font-semibold text-[#1e1b4b]">{appointment.client_name ?? "—"}</dd>
              <dt className="text-[#6b7280]">Contact</dt>
              <dd>{appointment.client_contact ?? "—"}</dd>
              <dt className="text-[#6b7280]">Date et heure</dt>
              <dd>{formatAbidjan(appointment.scheduled_at)}</dd>
              <dt className="text-[#6b7280]">Durée</dt>
              <dd>{appointment.duration_minutes} minutes</dd>
              <dt className="text-[#6b7280]">Système</dt>
              <dd>{systemLabel(appointment.system)}</dd>
              <dt className="text-[#6b7280]">Mode</dt>
              <dd>{appointment.modality === "video" ? "Vidéo et audio" : "Audio"}</dd>
              <dt className="text-[#6b7280]">Participants</dt>
              <dd>{appointment.active_participants} / {appointment.max_participants}</dd>
              <dt className="text-[#6b7280]">Statut</dt>
              <dd>
                <Badge variant={appointment.status === "confirmé" ? "success" : appointment.status === "annulé" ? "danger" : "warning"}>
                  {statusLabel(appointment.status)}
                </Badge>
              </dd>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={capacityAppointmentAction.bind(null, appointment.id)} className="flex flex-wrap items-end gap-2">
              <div className="space-y-1">
                <label htmlFor="capacity" className="text-xs font-medium text-[#6b7280]">Places max.</label>
                <select
                  id="capacity"
                  name="maxParticipants"
                  defaultValue={appointment.max_participants}
                  className="h-9 rounded-lg border border-[#d6d3c9] bg-white px-2 text-sm"
                >
                  {[1, 2, 3, 5, 10, 20, 50].map((number) => (
                    <option key={number} value={number}>{number}</option>
                  ))}
                </select>
              </div>
              <Button type="submit" variant="secondary" className="h-9">Appliquer</Button>
            </form>

            {appointment.status === "planifié" ? (
              <form action={confirmAppointmentAction.bind(null, appointment.id)}>
                <Button type="submit" variant="secondary">Confirmer</Button>
              </form>
            ) : null}

            {!closed ? (
              <>
                <form action={endAppointmentAction.bind(null, appointment.id)}>
                  <Button type="submit">Terminer et révoquer l'invitation</Button>
                </form>
                <form action={cancelAppointmentAction.bind(null, appointment.id)} className="flex flex-wrap items-end gap-2">
                  <input
                    name="reason"
                    placeholder="Motif d'annulation (facultatif)"
                    className="h-9 rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm"
                  />
                  <Button type="submit" variant="danger">Annuler</Button>
                </form>
              </>
            ) : null}

            <p className="text-xs text-[#6b7280]">
              Les invitations sont révoquées à la modification, à l'annulation ou à la clôture.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lien d'invitation</CardTitle>
        </CardHeader>
        <CardContent>
          {invitationActive && appointment.meeting_url ? (
            <>
              <p className="break-all rounded-lg border border-[#e7e2d8] bg-[#fbfaf6] p-3 text-sm text-[#1e1b4b]">
                {appointment.meeting_url}
              </p>
              <p className="mt-2 text-xs text-[#6b7280]">
                Le mot de passe a été communiqué à la création. Il n'est pas stocké en clair.
              </p>
            </>
          ) : (
            <p className="text-sm text-[#6b7280]">Invitation révoquée ou rendez-vous clôturé.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historique</CardTitle>
        </CardHeader>
        <CardContent>
          {events.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Date</TH>
                  <TH>Action</TH>
                  <TH>Détails</TH>
                  <TH>Motif</TH>
                </TR>
              </THead>
              <TBody>
                {events.map((event) => (
                  <TR key={event.id}>
                    <TD className="whitespace-nowrap text-xs">{event.created_at}</TD>
                    <TD>{event.action}</TD>
                    <TD className="text-xs text-[#6b7280]">
                      {event.old_values ?? "—"}<br />→ {event.new_values ?? "—"}
                    </TD>
                    <TD className="text-xs">{event.reason || "—"}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <p className="text-sm text-[#6b7280]">Aucun événement.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
