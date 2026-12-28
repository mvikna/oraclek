import { DomainChooser } from "@/components/consult/domain-chooser";
import { getClient } from "@/lib/clients";

export const dynamic = "force-dynamic";
export const metadata = { title: "Consultation" };

export default async function ConsultChooserPage({
  searchParams,
}: {
  searchParams: Promise<{ client_id?: string }>;
}) {
  const { client_id } = await searchParams;
  const client = client_id ? getClient(Number(client_id)) : null;
  const query = client ? `?client_id=${client.id}` : "";

  return (
    <DomainChooser
      query={query}
      description={
        client
          ? `Client sélectionné : ${client.name}. Choisissez un domaine, puis un système.`
          : undefined
      }
    />
  );
}
