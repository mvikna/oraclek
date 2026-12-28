import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getAppointment } from "@/lib/appointments";
import { listClients } from "@/lib/clients";
import { MODULES } from "@/lib/constants";
import { AppointmentForm } from "../../appointment-form";

export const dynamic = "force-dynamic";

export default async function EditAppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const appointment = getAppointment(Number(id));
  if (!appointment) notFound();
  if (["terminé", "annulé"].includes(appointment.status)) redirect(`/appointments/${appointment.id}`);
  const clients = listClients().map((client) => ({
    id: client.id,
    name: client.name,
    code: client.code,
  }));
  const systems = Object.values(MODULES).flatMap((module) => [...module.systems]);

  return (
    <div className="space-y-6">
      <Link href={`/appointments/${appointment.id}`} className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à la fiche
      </Link>
      <PageHeader
        eyebrow="Rendez-vous"
        title="Modifier / reporter"
        description={`${appointment.code} — ${appointment.client_name ?? "Client non renseigné"}`}
      />
      <Card>
        <CardContent>
          <AppointmentForm
            clients={clients}
            systems={systems}
            appointment={{
              id: appointment.id,
              client_id: appointment.client_id ?? 0,
              scheduled_at: appointment.scheduled_at,
              system: appointment.system,
              oracle_name: appointment.oracle_name ?? "",
              modality: appointment.modality,
              duration_minutes: appointment.duration_minutes,
              max_participants: appointment.max_participants,
              notes: appointment.notes ?? "",
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
