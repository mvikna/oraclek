import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { db } from "@/lib/db";
import { isPublicDemo, getSessionUser } from "@/lib/auth";
import { SetupForm } from "./setup-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Configuration initiale" };

export default async function SetupPage() {
  if (isPublicDemo()) redirect("/");
  if (await getSessionUser()) redirect("/");
  const count = (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  if (count > 0) redirect("/login");
  return (
    <AuthShell
      title="Configuration initiale"
      description="Créez le compte local de l'oracle. Aucun compte distant n'est nécessaire."
    >
      <SetupForm />
    </AuthShell>
  );
}
