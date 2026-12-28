import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { ConsultationComplete } from "./consultation-complete";
import { getClient } from "@/lib/clients";

export const dynamic = "force-dynamic";
export const metadata = { title: "Consultation complète" };

/* Consultation complète en dix étapes (chapitre 31 du manuel) : les cinq
 * premières concernent le corps, les deux suivantes la nuit, les deux
 * suivantes le ciel, la dernière l'acte. Chaque étape renvoie à l'écran de
 * l'application qui la porte ; la case « faite » reste sur ce poste. */
export default async function ConsultationCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ client_id?: string }>;
}) {
  const { client_id } = await searchParams;
  const client = client_id ? getClient(Number(client_id)) : null;
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Consultation"
        title="La consultation complète en dix étapes"
        description={
          client
            ? `Client sélectionné : ${client.name}. Suivez les dix étapes du chapitre 31 sans quitter l'application.`
            : "Suivez les dix étapes du chapitre 31 sans quitter l'application ; choisissez un client pour préremplir les formulaires."
        }
      />
      <ConsultationComplete clientId={client?.id ?? null} clientNom={client?.name ?? null} />
    </div>
  );
}
