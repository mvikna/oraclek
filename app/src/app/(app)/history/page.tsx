import Link from "next/link";
import { PlusCircle, Search, FileText } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { listConsultations } from "@/lib/consultation";
import { domainLabel, systemLabel } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Historique" };

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const rows = listConsultations(q);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Archives locales"
        title="Historique des consultations"
        description="Retrouvez les séances enregistrées, leur fiche détaillée et leur rapport PDF."
        actions={
          <Link href="/consult" className={buttonVariants("primary")}>
            <PlusCircle className="h-4 w-4" /> Nouvelle consultation
          </Link>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Consultations enregistrées</CardTitle>
          <form method="get" className="flex w-full flex-wrap gap-2 sm:w-auto">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Rechercher un client, une référence, un système ou un signe…"
              className="h-9 w-full rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm focus:border-[#c9a227] focus:outline-none sm:w-80"
            />
            <Button type="submit" variant="secondary" className="h-9">
              <Search className="h-4 w-4" /> Rechercher
            </Button>
            {q ? (
              <Link href="/history" className="inline-flex h-9 items-center rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9]">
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
                  <TH>Référence</TH>
                  <TH>Date</TH>
                  <TH>Client</TH>
                  <TH>Domaine</TH>
                  <TH>Système</TH>
                  <TH>Signe</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {rows.map((row) => (
                  <TR key={row.id}>
                    <TD className="whitespace-nowrap font-mono text-xs text-[#6b7280]">{row.code}</TD>
                    <TD className="whitespace-nowrap">{formatShortDate(row.created_at)}</TD>
                    <TD className="font-semibold text-[#1e1b4b]">{row.client_name ?? "—"}</TD>
                    <TD>{domainLabel(row.module)}</TD>
                    <TD>{systemLabel(row.system)}</TD>
                    <TD><Badge variant="gold">{row.sign ?? "—"}</Badge></TD>
                    <TD>
                      <div className="flex gap-3 text-sm">
                        <Link href={`/consultations/${row.id}`} className="font-semibold text-[#1e3a8a] hover:underline">Ouvrir</Link>
                        <a href={`/api/consultations/${row.id}/pdf?vue=patient`} className="inline-flex items-center gap-1 font-semibold text-[#1e3a8a] hover:underline">
                          <FileText className="h-3.5 w-3.5" /> PDF client
                        </a>
                        <a href={`/api/consultations/${row.id}/pdf`} className="inline-flex items-center gap-1 font-semibold text-[#1e3a8a] hover:underline">
                          <FileText className="h-3.5 w-3.5" /> PDF praticien
                        </a>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              icon="◷"
              title={q ? "Aucune consultation ne correspond" : "Aucune consultation enregistrée"}
              description={
                q
                  ? "Essayez un autre client, une référence ou un système."
                  : "Les consultations enregistrées apparaîtront ici."
              }
              action={
                q ? (
                  <Link href="/history" className={buttonVariants("secondary", "text-xs")}>Effacer la recherche</Link>
                ) : (
                  <Link href="/consult" className={buttonVariants("primary", "text-xs")}>Commencer</Link>
                )
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
