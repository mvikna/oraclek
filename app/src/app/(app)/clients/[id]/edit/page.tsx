import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getClient } from "@/lib/clients";
import { ClientForm } from "../../client-form";

export const dynamic = "force-dynamic";

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = getClient(Number(id));
  if (!client) notFound();
  return (
    <div className="space-y-6">
      <Link href={`/clients/${client.id}`} className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à la fiche client
      </Link>
      <PageHeader
        eyebrow="Registre des clients"
        title="Modifier le client"
        description={`${client.code} — ${client.name}`}
      />
      <Card>
        <CardContent>
          <ClientForm client={client} />
        </CardContent>
      </Card>
    </div>
  );
}
