import { PageHeader } from "@/components/ui/page-header";
import { LivreCard } from "@/components/boutique/livre-card";
import { MANUEL_DE_BASE } from "@/lib/livres";

export const dynamic = "force-dynamic";
export const metadata = { title: "Les livres" };

/* Boutique : les quatre volumes de la Collection Kamitométrie, vendus sur la
 * boutique Lulu de l'auteur. L'application renvoie vers la boutique ; elle ne
 * gère ni le paiement ni la livraison. */
export default function BoutiquePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Transmission"
        title="Les livres de la Collection Kamitométrie"
        description="Les quatre volumes du manuel, par Prof. Achiepo Yapó (Maison de Vie IKNA), pour approfondir chaque activité de l'application."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <LivreCard />
      </div>
      <div className="rounded-2xl border border-[#c9a227]/40 bg-[#fffaf0] p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a87926]">Le manuel de base</p>
        <h3 className="mt-1 font-serif text-xl font-semibold text-[#1e1b4b]">
          {MANUEL_DE_BASE.titre} <span className="text-base font-normal italic text-[#6b7280]">— {MANUEL_DE_BASE.sousTitre}</span>
        </h3>
        <p className="mt-1 text-xs font-medium text-[#374151]">{MANUEL_DE_BASE.auteur}</p>
        <p className="mt-2 text-sm leading-relaxed text-[#374151]">{MANUEL_DE_BASE.note}</p>
      </div>
      <p className="text-xs leading-relaxed text-[#6b7280]">
        Les liens « Acheter sur Lulu » ouvrent la boutique de l&apos;éditeur dans un nouvel onglet : le prix,
        le paiement et la livraison sont gérés par Lulu. L&apos;application ne perçoit aucune commission et ne
        conserve aucune donnée d&apos;achat.
      </p>
    </div>
  );
}
