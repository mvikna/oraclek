import { PageHeader } from "@/components/ui/page-header";
import { DomainCard } from "@/components/dashboard/domain-card";
import { CONSULT_GROUPS, CONSULT_DOMAINS, systemCardLabel } from "@/lib/constants";
import { livrePourActivite } from "@/lib/livres";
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
  const groups = Object.entries(CONSULT_GROUPS);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Consultation"
        title="Les domaines de l'oracle"
        description={
          client
            ? `Client sélectionné : ${client.name}. Choisissez un domaine, puis un système.`
            : "Choisissez un domaine : Divination ou Ingénierie. Chaque système possède son formulaire propre."
        }
      />

      {CONSULT_DOMAINS.map((domain) => {
        const domainGroups = groups.filter(([, group]) => group.domain === domain.key);
        return (
          <section key={domain.key} className="space-y-3">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1e1b4b]">{domain.label}</h2>
              <p className="mt-0.5 text-sm text-[#6b7280]">{domain.description}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {domainGroups.map(([key, group]) => (
                <DomainCard
                  key={key}
                  href={`/consult/${key}${query}`}
                  title={group.label}
                  description={group.description}
                  systems={group.systems.map(systemCardLabel).join(" · ")}
                  symbol={group.symbol}
                  image={group.image}
                  pattern={group.pattern}
                  accent={group.accent}
                  livre={livrePourActivite(key)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
