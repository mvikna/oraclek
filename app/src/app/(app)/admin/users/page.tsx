import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { getAdminPageUser, listUsers } from "@/lib/auth";
import { UsersManager } from "./users-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Comptes" };

export default async function UsersPage() {
  const admin = await getAdminPageUser();
  const users = listUsers();
  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à l&apos;administration
      </Link>
      <PageHeader
        eyebrow="Administration"
        title="Comptes"
        description="Deux types de compte : Oracle (pratique, clients, dossiers) et Administrateur (pratique + administration, référentiels, sauvegarde et gestion des comptes)."
      />
      <UsersManager
        users={users.map((user) => ({
          id: user.id,
          username: user.username,
          role: user.role,
          createdAt: user.createdAt,
        }))}
        currentUserId={admin.id}
      />
    </div>
  );
}
