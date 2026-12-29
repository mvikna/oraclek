import Link from "next/link";
import { Download, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { getAdminPageUser, isPublicDemo } from "@/lib/auth";
import { RestoreForm } from "./restore-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sauvegarde et restauration" };

export default async function BackupPage() {
  await getAdminPageUser();
  const demo = isPublicDemo();
  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à l'administration
      </Link>
      <PageHeader
        eyebrow="Administration"
        title="Sauvegarde et restauration"
        description="Exporter les données locales ou restaurer une archive ORACLEK."
      />
      <Card>
        <CardContent className="py-4 text-sm leading-relaxed text-[#374151]">
          <p>
            <span className="font-semibold text-[#1e1b4b]">Une base, un poste.</span> ORACLEK repose sur une
            base SQLite locale : deux praticiens sur deux postes ne partagent pas leurs dossiers. Pour
            transférer un dossier d&apos;un poste à l&apos;autre, exportez la sauvegarde ZIP ci-dessous,
            copiez-la (clé USB), puis restaurez-la sur l&apos;autre poste — la restauration remplace la base
            de ce poste. Pour un accès partagé, installez la version serveur (ORACLEK-Serveur) : une
            seule base, consultable depuis tous les postes du cabinet.
          </p>
        </CardContent>
      </Card>
      {demo ? (
        <Card>
          <CardContent className="flex gap-3 py-5">
            <ShieldAlert className="h-5 w-5 shrink-0 text-[#92400e]" />
            <p className="text-sm text-[#6b7280]">
              La sauvegarde et la restauration sont désactivées sur la démonstration publique.
              Elles restent disponibles dans une installation locale.
            </p>
          </CardContent>
        </Card>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sauvegarde</CardTitle>
            <p className="mt-1 text-sm text-[#6b7280]">
              Archive ZIP comprenant la base SQLite, les images et les rapports.
            </p>
          </CardHeader>
          <CardContent>
            {demo ? (
              <p className="text-sm text-[#92400e]">Désactivée sur la démonstration publique.</p>
            ) : (
              <a href="/api/backup" className={buttonVariants("primary")}>
                <Download className="h-4 w-4" /> Télécharger la sauvegarde
              </a>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Restauration</CardTitle>
            <p className="mt-1 text-sm text-[#6b7280]">
              La base actuelle est copiée avant remplacement. Utilisez uniquement une archive de
              confiance.
            </p>
          </CardHeader>
          <CardContent>
            {demo ? (
              <p className="text-sm text-[#92400e]">Désactivée sur la démonstration publique.</p>
            ) : (
              <RestoreForm />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
