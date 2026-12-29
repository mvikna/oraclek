import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { MODULES } from "@/lib/constants";
import { keySuggestions, sourceSuggestions } from "@/lib/knowledge";
import { KnowledgeForm } from "../knowledge-form";
import { getAdminPageUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nouvelle entrée" };

export default async function NewKnowledgePage() {
  await getAdminPageUser();
  const systemsByModule = Object.fromEntries(
    Object.entries(MODULES).map(([key, value]) => [key, [...value.systems]]),
  );
  return (
    <div className="space-y-6">
      <Link href="/admin/knowledge" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour au référentiel
      </Link>
      <PageHeader
        eyebrow="Sources pour l'assistance à l'oracle"
        title="Nouvelle entrée documentaire"
        description="Une clé correspond à un signe, un motif ou un repère documenté."
      />
      <Card>
        <CardContent>
          <KnowledgeForm
            systemsByModule={systemsByModule}
            keySuggestions={keySuggestions()}
            sourceSuggestions={sourceSuggestions()}
          />
        </CardContent>
      </Card>
    </div>
  );
}
