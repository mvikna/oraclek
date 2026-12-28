import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { FormationClient } from "./formation-client";
import { ACTIVITES_FORMATION, EXERCICES } from "@/lib/formation-data";
import { LIVRES } from "@/lib/livres";
import { progressionFormation } from "@/lib/formation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Formation" };

/* Module Formation (chapitre 32 du manuel) : trois niveaux, jalons par public
 * et exercices corrigés de chaque activité, tout en onglets pour éviter le
 * défilement ; la progression des exercices réussis est conservée dans la
 * base du praticien. Les couvertures des livres (liens Lulu) accompagnent
 * chaque activité. */
export default function FormationPage() {
  const progression = progressionFormation();
  const reussis = Object.keys(progression).length;
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Transmission"
        title="Formation du praticien"
        description={`Jalons par public et exercices corrigés du manuel Pratique Oraculaire Kémite — ${reussis} exercice${reussis > 1 ? "s" : ""} réussi${reussis > 1 ? "s" : ""} sur ${EXERCICES.length}. La progression reste sur ce poste.`}
      />
      <FormationClient
        activites={ACTIVITES_FORMATION}
        progression={progression}
        total={EXERCICES.length}
        livres={LIVRES}
      />
      <p className="text-xs leading-relaxed text-[#6b7280]">
        On apprend en regardant, on devient en faisant, on transmet en enseignant. Le parcours complet
        tient en sept sessions d&apos;une heure ; le{" "}
        <Link href="/glossaire" className="font-semibold text-[#1e3a8a] underline">glossaire</Link>{" "}
        et{" "}
        <Link href="/boutique" className="font-semibold text-[#1e3a8a] underline">la boutique des livres</Link>{" "}
        complètent ce module.
      </p>
    </div>
  );
}
