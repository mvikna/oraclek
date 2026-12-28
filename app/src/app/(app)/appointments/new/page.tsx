import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { listClients } from "@/lib/clients";
import { MODULES } from "@/lib/constants";
import { AppointmentForm } from "../appointment-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Planifier un rendez-vous" };

export default function NewAppointmentPage() {
  const clients = listClients().map((client) => ({
    id: client.id,
    name: client.name,
    code: client.code,
  }));
  const systems = Object.values(MODULES).flatMap((module) => [...module.systems]);

  return (
    <div className="space-y-6">
      <Link href="/appointments" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à l'agenda
      </Link>
      <PageHeader
        eyebrow="Assistance à distance"
        title="Planifier un rendez-vous"
        description="Le client doit être enregistré au préalable. Aucune information personnelle n'est demandée ici."
      />
      <Card>
        <CardContent>
          <AppointmentForm clients={clients} systems={systems} />
        </CardContent>
      </Card>
    </div>
  );
}
