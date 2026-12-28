import Link from "next/link";
import { notFound } from "next/navigation";
import { PlusCircle, CalendarDays, ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { systemLabel } from "@/lib/constants";
import { PictoAge } from "@/lib/pictos";
import {
  clientAppointments,
  clientConsultations,
  getClient,
} from "@/lib/clients";
import { formatAbidjan, formatShortDate, statusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = getClient(Number(id));
  if (!client) notFound();
  const consultations = clientConsultations(client.id);
  const appointments = clientAppointments(client.id);

  return (
    <div className="space-y-6">
      <Link href="/clients" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour aux clients
      </Link>
      <PageHeader
        eyebrow="Fiche client"
        title={client.name}
        description={`${client.code} · ${client.age_range ?? "Âge non renseigné"} · ${client.location ?? "Localité non renseignée"}`}
        actions={
          <>
            <Link href={`/clients/${client.id}/edit`} className={buttonVariants("secondary")}>
              Modifier
            </Link>
            <Link
              href={`/consult?client_id=${client.id}`}
              className={buttonVariants("primary")}
            >
              <PlusCircle className="h-4 w-4" /> Nouvelle consultation
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Informations</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[140px_1fr] gap-x-4 gap-y-3 text-sm">
              <dt className="font-medium text-[#6b7280]">Référence</dt>
              <dd className="font-mono text-xs text-[#374151]">{client.code}</dd>
              <dt className="font-medium text-[#6b7280]">Nom</dt>
              <dd className="font-semibold text-[#1e1b4b]">{client.name}</dd>
              <dt className="font-medium text-[#6b7280]">Âge</dt>
              <dd className="flex items-center gap-2">
                <PictoAge range={client.age_range ?? "Non renseigné"} size={40} />
                <span>{client.age_range ?? "Non renseigné"}</span>
              </dd>
              <dt className="font-medium text-[#6b7280]">Genre</dt>
              <dd>{client.sex ?? "Non renseigné"}</dd>
              <dt className="font-medium text-[#6b7280]">Naissance</dt>
              <dd className="font-medium text-[#1e1b4b]">
                {client.birth_date
                  ? formatShortDate(client.birth_date)
                  : "Date non consignée"}{" "}
                {client.birth_time ? <span className="text-[#6b7280]">· {client.birth_time}</span> : null}
              </dd>
              <dt className="font-medium text-[#6b7280]">Contact</dt>
              <dd>{client.contact ?? "Non renseigné"}</dd>
              <dt className="font-medium text-[#6b7280]">Localité</dt>
              <dd>{client.location ?? "Non renseignée"}</dd>
              <dt className="font-medium text-[#6b7280]">Notes</dt>
              <dd className="whitespace-pre-wrap">{client.notes || "Aucune note"}</dd>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[#a87926]" /> Rendez-vous
            </CardTitle>
            <Link href="/appointments/new" className="text-xs font-semibold text-[#1e3a8a] hover:underline">
              Planifier
            </Link>
          </CardHeader>
          <CardContent>
            {appointments.length ? (
              <Table>
                <THead>
                  <TR>
                    <TH>Date</TH>
                    <TH>Système</TH>
                    <TH>Statut</TH>
                    <TH>Places</TH>
                    <TH>Fiche</TH>
                  </TR>
                </THead>
                <TBody>
                  {appointments.map((appointment) => (
                    <TR key={appointment.id}>
                      <TD>{formatAbidjan(appointment.scheduled_at)}</TD>
                      <TD>{systemLabel(appointment.system)}</TD>
                      <TD><Badge variant={appointment.status === "confirmé" ? "success" : appointment.status === "annulé" ? "danger" : "warning"}>{statusLabel(appointment.status)}</Badge></TD>
                      <TD>{appointment.active_participants} / {appointment.max_participants}</TD>
                      <TD><Link href={`/appointments/${appointment.id}`} className="font-semibold text-[#1e3a8a] hover:underline">Ouvrir</Link></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            ) : (
              <p className="text-sm text-[#6b7280]">Aucun rendez-vous planifié.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-[#a87926]" /> Consultations
          </CardTitle>
          <Link
            href={`/consult?client_id=${client.id}`}
            className="text-xs font-semibold text-[#1e3a8a] hover:underline"
          >
            Nouvelle consultation
          </Link>
        </CardHeader>
        <CardContent>
          {consultations.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Date</TH>
                  <TH>Système</TH>
                  <TH>Signe / élément</TH>
                  <TH>Fiche</TH>
                </TR>
              </THead>
              <TBody>
                {consultations.map((consultation) => (
                  <TR key={consultation.id}>
                    <TD>{formatShortDate(consultation.created_at)}</TD>
                    <TD>{systemLabel(consultation.system)}</TD>
                    <TD><Badge variant="gold">{consultation.sign ?? "—"}</Badge></TD>
                    <TD><Link href={`/consultations/${consultation.id}`} className="font-semibold text-[#1e3a8a] hover:underline">Ouvrir</Link></TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              icon="◷"
              title="Aucune consultation"
              description="Commencez une consultation pour ce client."
              action={
                <Link href={`/consult?client_id=${client.id}`} className={buttonVariants("secondary", "text-xs")}>
                  Nouvelle consultation
                </Link>
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
