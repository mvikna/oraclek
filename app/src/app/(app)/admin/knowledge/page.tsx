import Link from "next/link";
import { PlusCircle, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { listKnowledge } from "@/lib/knowledge";
import { getAdminPageUser } from "@/lib/auth";
import { domainLabel, systemLabel } from "@/lib/constants";
import { statusLabel } from "@/lib/utils";
import { deleteKnowledgeAction } from "./actions";
import { KnowledgeImportForm } from "./knowledge-import-form";
import { DeleteKnowledgeButton } from "./delete-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Référentiel documentaire" };

function statusVariant(status: string) {
  if (status === "validé") return "success";
  if (status === "contesté") return "danger";
  if (status === "documenté") return "info";
  return "warning";
}

export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await getAdminPageUser();
  const { q = "" } = await searchParams;
  const rows = listKnowledge(q);

  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à l'administration
      </Link>
      <PageHeader
        eyebrow="Sources pour l'assistance à l'oracle"
        title="Référentiel documentaire"
        description="Consultez les correspondances documentaires. L'ajout et l'import se font séparément."
        actions={
          <Link href="/admin/knowledge/new" className={buttonVariants("primary")}>
            <PlusCircle className="h-4 w-4" /> Nouvelle entrée
          </Link>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Importer un fichier CSV</CardTitle>
          <p className="mt-1 text-sm text-[#6b7280]">
            Colonnes : module, system_name, key_text, title, meaning, source, status.{" "}
            <a href="/api/knowledge/template" className="font-semibold text-[#1e3a8a] underline">
              Télécharger le modèle
            </a>
          </p>
        </CardHeader>
        <CardContent>
          <KnowledgeImportForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Entrées enregistrées</CardTitle>
          <form method="get" className="flex w-full flex-wrap gap-2 sm:w-auto">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Rechercher une clé, un titre, un système…"
              className="h-9 w-full rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm focus:border-[#c9a227] focus:outline-none sm:w-72"
            />
            <Button type="submit" variant="secondary" className="h-9">
              <Search className="h-4 w-4" /> Rechercher
            </Button>
            {q ? (
              <Link href="/admin/knowledge" className="inline-flex h-9 items-center rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9]">
                Effacer
              </Link>
            ) : null}
          </form>
        </CardHeader>
        <CardContent>
          {rows.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Domaine</TH>
                  <TH>Système</TH>
                  <TH>Clé</TH>
                  <TH>Titre</TH>
                  <TH>Statut</TH>
                  <TH>Source</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map((row) => (
                  <TR key={row.id}>
                    <TD>{domainLabel(row.module)}</TD>
                    <TD>{systemLabel(row.system)}</TD>
                    <TD className="font-semibold text-[#1e1b4b]">{row.key}</TD>
                    <TD>{row.title}</TD>
                    <TD><Badge variant={statusVariant(row.status)}>{statusLabel(row.status)}</Badge></TD>
                    <TD className="max-w-[220px] truncate text-xs">{row.source ?? "—"}</TD>
                    <TD>
                      <div className="flex gap-3 text-sm">
                        <Link href={`/admin/knowledge/${row.id}/edit`} className="font-semibold text-[#1e3a8a] hover:underline">Modifier</Link>
                        <DeleteKnowledgeButton action={deleteKnowledgeAction.bind(null, row.id)} />
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              icon="▤"
              title={q ? "Aucune entrée ne correspond" : "Le référentiel est encore vide"}
              description={
                q
                  ? "Essayez une autre clé ou un autre système."
                  : "Ajoutez une première entrée documentée ou importez votre corpus CSV."
              }
              action={
                q ? (
                  <Link href="/admin/knowledge" className={buttonVariants("secondary", "text-xs")}>Effacer</Link>
                ) : (
                  <Link href="/admin/knowledge/new" className={buttonVariants("primary", "text-xs")}>Ajouter une entrée</Link>
                )
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
