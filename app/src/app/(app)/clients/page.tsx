import Link from "next/link";
import { PlusCircle, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { listClients } from "@/lib/clients";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clients" };

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const clients = listClients(q);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Registre des clients"
        title="Clients"
        description="Les informations personnelles sont conservées ici, séparées des éléments de consultation."
        actions={
          <Link href="/clients/new" className={buttonVariants("primary")}>
            <PlusCircle className="h-4 w-4" /> Nouveau client
          </Link>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Clients enregistrés</CardTitle>
          <form method="get" className="flex w-full flex-wrap gap-2 sm:w-auto">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Rechercher un client, une référence, une localité…"
              className="h-9 w-full rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm focus:border-[#c9a227] focus:outline-none sm:w-72"
            />
            <Button type="submit" variant="secondary" className="h-9">
              <Search className="h-4 w-4" /> Rechercher
            </Button>
            {q ? (
              <Link href="/clients" className="inline-flex h-9 items-center rounded-lg border border-[#d6d3c9] bg-white px-3 text-sm font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9]">
                Effacer
              </Link>
            ) : null}
          </form>
        </CardHeader>
        <CardContent>
          {clients.length ? (
            <Table>
              <THead>
                <TR>
                  <TH>Référence</TH>
                  <TH>Nom</TH>
                  <TH>Âge</TH>
                  <TH>Genre</TH>
                  <TH>Contact</TH>
                  <TH>Localité</TH>
                  <TH>Consultations</TH>
                  <TH>Rendez-vous</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {clients.map((client) => (
                  <TR key={client.id}>
                    <TD className="whitespace-nowrap font-mono text-xs text-[#6b7280]">{client.code}</TD>
                    <TD>
                      <Link href={`/clients/${client.id}`} className="font-semibold text-[#1e1b4b] hover:text-[#a87926]">
                        {client.name}
                      </Link>
                    </TD>
                    <TD>{client.age_range ?? "—"}</TD>
                    <TD>{client.sex ?? "—"}</TD>
                    <TD>{client.contact ?? "—"}</TD>
                    <TD>{client.location ?? "—"}</TD>
                    <TD>{client.consultations}</TD>
                    <TD>{client.appointments}</TD>
                    <TD>
                      <div className="flex gap-3 text-sm">
                        <Link href={`/clients/${client.id}`} className="font-semibold text-[#1e3a8a] hover:underline">Fiche</Link>
                        <Link href={`/clients/${client.id}/edit`} className="font-semibold text-[#1e3a8a] hover:underline">Modifier</Link>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          ) : (
            <EmptyState
              icon="◇"
              title={q ? "Aucun client ne correspond" : "Aucun client enregistré"}
              description={
                q
                  ? "Essayez un autre nom, une référence ou une localité."
                  : "Enregistrez un premier client avant de commencer une consultation."
              }
              action={
                q ? (
                  <Link href="/clients" className={buttonVariants("secondary", "text-xs")}>Effacer la recherche</Link>
                ) : (
                  <Link href="/clients/new" className={buttonVariants("primary", "text-xs")}>Enregistrer un client</Link>
                )
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
