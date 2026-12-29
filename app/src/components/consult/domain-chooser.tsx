import { PageHeader } from "@/components/ui/page-header";
import { DomainCard } from "@/components/dashboard/domain-card";
import { CONSULT_DOMAINS, CONSULT_GROUPS, systemCardLabel } from "@/lib/constants";
import { livrePourActivite } from "@/lib/livres";

export const DOMAINES_TITLE = "Les domaines de l'oracle";
export const DOMAINES_DESCRIPTION =
  "Choisissez un domaine : Divination ou Ingénierie. Chaque système possède son formulaire propre.";

/* Bloc partagé entre le tableau de bord et /consult : mêmes textes (titre,
   description, domaines) et même grille pour que les quatre services soient
   alignés sur une seule rangée sur grand écran. */
export function DomainChooser({
  description = DOMAINES_DESCRIPTION,
  query = "",
  basePath = "/consult",
  eyebrow = "Consultation",
}: {
  description?: string;
  query?: string;
  /** Base des liens : « /consult » pour le praticien, « /auto-consultation » pour le grand public. */
  basePath?: string;
  eyebrow?: string;
}) {
  const groups = Object.entries(CONSULT_GROUPS);
  const domains = CONSULT_DOMAINS.map((domain) => ({
    domain,
    groups: groups.filter(([, group]) => group.domain === domain.key),
  })).filter((entry) => entry.groups.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={eyebrow} title={DOMAINES_TITLE} description={description} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {domains.map(({ domain, groups: domainGroups }) => (
          <section key={domain.key} className="contents">
            <div className="sm:col-span-2 xl:order-1">
              <h2 className="font-serif text-xl font-semibold text-[#1e1b4b]">{domain.label}</h2>
              <p className="mt-0.5 text-sm text-[#6b7280]">{domain.description}</p>
            </div>
            {domainGroups.map(([key, group]) => (
              <DomainCard
                key={key}
                href={`${basePath}/${key}${query}`}
                title={group.label}
                description={group.description}
                systems={group.systems.map(systemCardLabel).join(" · ")}
                symbol={group.symbol}
                image={group.image}
                pattern={group.pattern}
                accent={group.accent}
                livre={livrePourActivite(key)}
                className="xl:order-2"
              />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
