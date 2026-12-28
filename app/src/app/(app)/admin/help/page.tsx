import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Aide" };

/* Les manuels internes intégrés à l'application ont été retirés : ils seront
 * remplacés par des manuels complets et précis (Pratique Oraculaire Kémite et
 * ses volumes par activité). Cette page ne conserve que l'essentiel : où
 * trouver chaque fonction et les règles de sécurité du manuel. */
const LIENS: { href: string; titre: string; texte: string }[] = [
  {
    href: "/formation",
    titre: "Formation",
    texte: "Trois niveaux (apprenti, praticien, maître), jalons par public et exercices corrigés du manuel.",
  },
  {
    href: "/glossaire",
    titre: "Glossaire",
    texte: "Termes techniques et pharaoniques du manuel (annexe F).",
  },
  {
    href: "/admin/knowledge",
    titre: "Référentiel documentaire",
    texte: "Entrées sourcées des quatre activités, import CSV et statuts documentaires.",
  },
  {
    href: "/admin/backup",
    titre: "Sauvegarde",
    texte: "Export ZIP, restauration, et le périmètre « une base, un poste ».",
  },
  {
    href: "/admin/about",
    titre: "À propos",
    texte: "Finalité, principe de prudence et limites de l'application.",
  },
];

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Aide"
        title="Manuels en préparation"
        description="Les manuels intégrés ont été retirés ; ils seront remplacés par des manuels complets et précis. En attendant, voici où trouver chaque fonction."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {LIENS.map((lien) => (
          <Card key={lien.href}>
            <CardHeader>
              <CardTitle>
                <Link href={lien.href} className="text-[#1e3a8a] hover:underline">
                  {lien.titre}
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-[#374151]">{lien.texte}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Les cinq règles de sécurité</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#374151]">
            <li>Ne jamais promettre la guérison ni prédire la mort.</li>
            <li>Peser les doses et limiter les durées.</li>
            <li>Respecter les contre-indications, la grossesse, l&apos;allaitement et les interactions.</li>
            <li>Reconnaître les signaux d&apos;alerte et orienter.</li>
            <li>Garder le secret professionnel et le consentement du client.</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
