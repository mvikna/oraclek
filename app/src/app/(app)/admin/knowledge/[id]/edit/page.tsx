import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { MODULES, systemLabel } from "@/lib/constants";
import { getKnowledge, keySuggestions, sourceSuggestions } from "@/lib/knowledge";
import { KnowledgeForm } from "../../knowledge-form";
import { getAdminPageUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EditKnowledgePage({ params }: { params: Promise<{ id: string }> }) {
  await getAdminPageUser();
  const { id } = await params;
  const row = getKnowledge(Number(id));
  if (!row) notFound();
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
        title="Modifier l'entrée"
        description={`${systemLabel(row.system)} · ${row.key}`}
      />
      <Card>
        <CardContent>
          <KnowledgeForm
            initial={{
              id: row.id,
              module: row.module,
              system: row.system,
              key: row.key,
              title: row.title,
              meaning: row.meaning,
              source: row.source,
              status: row.status,
            }}
            systemsByModule={systemsByModule}
            keySuggestions={keySuggestions()}
            sourceSuggestions={sourceSuggestions()}
          />
        </CardContent>
      </Card>
    </div>
  );
}
