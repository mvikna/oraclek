import Link from "next/link";
import { CalendarDays, PlusCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { listAppointments } from "@/lib/appointments";
import { systemLabel } from "@/lib/constants";
import { formatAbidjan, statusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rendez-vous" };

function statusVariant(status: string) {
  if (status === "confirmé") return "success";
  if (status === "annulé") return "danger";
  if (status === "terminé") return "default";
  return "warning";
}

export default function AppointmentsPage() {
  const appointments = listAppointments();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assistance à distance"
        title="Rendez-vous"
        description="Planifiez, confirmez et clôturez les rendez-vous. Les invitations sont à usage unique."
        actions={
          <Link href="/appointments/new" className={buttonVariants("primary")}>
            <PlusCircle className="h-4 w-4" /> Planifier un rendez-vous
          </Link>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[#a87926]" /> Agenda
          </CardTitle>
        </CardHeader>
        <CardContent>
          {appointments.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Date</TH>
                  <TH>Client</TH>
                  <TH>Système</TH>
                  <TH>Durée</TH>
                  <TH>Participants</TH>
                  <TH>Statut</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {appointments.map((appointment) => (
                  <TR key={appointment.id}>
                    <TD className="whitespace-nowrap">{formatAbidjan(appointment.scheduled_at)}</TD>
                    <TD>
                      <p className="font-semibold text-[#1e1b4b]">{appointment.client_name ?? "—"}</p>
                      <p className="text-xs text-[#6b7280]">{appointment.client_contact ?? ""}</p>
                    </TD>
                    <TD>{systemLabel(appointment.system)}</TD>
                    <TD>{appointment.duration_minutes} min</TD>
                    <TD>{appointment.active_participants} / {appointment.max_participants}</TD>
                    <TD><Badge variant={statusVariant(appointment.status)}>{statusLabel(appointment.status)}</Badge></TD>
                    <TD>
                      <div className="flex gap-3 text-sm">
                        <Link href={`/appointments/${appointment.id}`} className="font-semibold text-[#1e3a8a] hover:underline">Fiche</Link>
                        <Link href={`/appointments/${appointment.id}/edit`} className="font-semibold text-[#1e3a8a] hover:underline">Modifier</Link>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              icon="◷"
              title="Aucun rendez-vous planifié"
              description="Planifiez un rendez-vous pour générer une invitation."
              action={
                <Link href="/appointments/new" className={buttonVariants("primary", "text-xs")}>
                  Planifier un rendez-vous
                </Link>
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
