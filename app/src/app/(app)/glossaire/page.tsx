import { GlossaireClient } from "./glossaire-client";
import { PageHeader } from "@/components/ui/page-header";
import { GLOSSAIRE } from "@/lib/glossaire";

export const dynamic = "force-dynamic";
export const metadata = { title: "Glossaire" };

/* Glossaire du praticien (annexe F du manuel) : termes techniques et termes
 * pharaoniques, en onglets par groupe de lettres pour éviter le défilement. */
export default function GlossairePage() {
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Référence"
        title="Glossaire"
        description={`${GLOSSAIRE.length} termes techniques et pharaoniques du manuel Pratique Oraculaire Kémite (annexe F).`}
      />
      <GlossaireClient entrees={GLOSSAIRE} />
    </div>
  );
}
