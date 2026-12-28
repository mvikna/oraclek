import { notFound, redirect } from "next/navigation";
import { OniromancieForm } from "@/components/consult/oniromancie-form";
import { StellometrieForm } from "@/components/consult/stellometrie-form";
import { MedicometrieForm } from "@/components/consult/medicometrie-form";
import { ArchimetrieForm } from "@/components/consult/archimetrie-form";
import { CONSULT_GROUPS, isConsultGroup } from "@/lib/constants";
import { listClients } from "@/lib/clients";

export const dynamic = "force-dynamic";
export const metadata = { title: "Consultation" };

export default async function ConsultPage({
  params,
  searchParams,
}: {
  params: Promise<{ group: string }>;
  searchParams: Promise<{ client_id?: string }>;
}) {
  const { group } = await params;
  const { client_id } = await searchParams;
  /* La Géomancie a été retirée : les anciens liens renvoient vers la Divination. */
  if (["geomancie", "cauris", "noix"].includes(group)) redirect("/consult");
  if (!isConsultGroup(group)) notFound();
  const config = CONSULT_GROUPS[group];
  const clients = listClients().map((client) => ({
    id: client.id,
    name: client.name,
    code: client.code,
    birth_date: client.birth_date,
    birth_time: client.birth_time,
    age_range: client.age_range,
  }));
  const initialClientId = client_id ? Number(client_id) : undefined;

  /* Chaque système possède son formulaire propre :
     l'Onirométrie consigne et lit les symboles, la Stellométrie lit le décan de naissance,
     la Médicométrie adapte l'examen au cas, l'Archimétrie mesure l'ouvrage. */
  if (group === "oniromancie") {
    return <OniromancieForm clients={clients} initialClientId={initialClientId} />;
  }
  if (group === "astromancie") {
    return <StellometrieForm clients={clients} initialClientId={initialClientId} />;
  }
  if (group === "medicometrie") {
    return <MedicometrieForm clients={clients} initialClientId={initialClientId} />;
  }
  if (group === "archimetrie") {
    return <ArchimetrieForm clients={clients} initialClientId={initialClientId} />;
  }

  notFound();
}
