import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { ClientForm } from "../client-form";

export const metadata = { title: "Nouveau client" };

export default function NewClientPage() {
  return (
    <div className="space-y-6">
      <Link href="/clients" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour aux clients
      </Link>
      <PageHeader
        eyebrow="Registre des clients"
        title="Nouveau client"
        description="Enregistrez le client avant toute consultation. Aucun élément de consultation n'est demandé ici."
      />
      <Card>
        <CardContent>
          <ClientForm />
        </CardContent>
      </Card>
    </div>
  );
}
