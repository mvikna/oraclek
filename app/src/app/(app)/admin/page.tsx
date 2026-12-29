import Link from "next/link";
import { ArrowRight, BookOpen, DatabaseBackup, HeartPulse, HelpCircle, Info, Settings, UserCog } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminPageUser } from "@/lib/auth";

const ITEMS = [
  {
    href: "/admin/users",
    icon: UserCog,
    title: "Comptes",
    description: "Créer les comptes Oracle ou Administrateur, modifier les rôles et les mots de passe.",
  },
  {
    href: "/admin/knowledge",
    icon: BookOpen,
    title: "Référentiels",
    description: "Consulter, ajouter ou importer les entrées documentaires et les signes.",
  },
  {
    href: "/admin/backup",
    icon: DatabaseBackup,
    title: "Sauvegarde et restauration",
    description: "Exporter les données locales ou restaurer une archive ORACLEK.",
  },
  {
    href: "/admin/diagnostics",
    icon: HeartPulse,
    title: "Diagnostic",
    description: "Vérifier la base, les dossiers, les polices et les données de référence.",
  },
  {
    href: "/admin/help",
    icon: HelpCircle,
    title: "Aide",
    description: "Manuel de l'oracle et guides pratiques par système.",
  },
  {
    href: "/admin/about",
    icon: Info,
    title: "À propos et méthode",
    description: "Finalité, limites et principe de prudence.",
  },
];

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration" };

export default async function AdminPage() {
  await getAdminPageUser();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Administration"
        description="Référentiels, sauvegarde, diagnostic et aide. Ces fonctions ne concernent pas la saisie des consultations."
        actions={<Settings className="h-5 w-5 text-[#a87926]" />}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Card className="transition hover:-translate-y-0.5 hover:border-[#c9a227] hover:shadow-md">
                <CardContent className="flex gap-4 py-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f7f0d8] text-[#8a6416]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">{item.title}</h2>
                    <p className="mt-1 text-sm text-[#6b7280]">{item.description}</p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#a87926]" />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
