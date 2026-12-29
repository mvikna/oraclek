import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { isPublicDemo, getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { AutoConsultationEntree, PraticienEntree, LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (isPublicDemo()) redirect("/");
  if (await getSessionUser()) redirect("/");
  const count = (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  if (count === 0) redirect("/setup");
  return (
    <AuthShell
      wide
      title="Bienvenue sur ORACLEK"
      description="L'Auto-Consultation libre pour un premier diagnostic, ou l'espace praticien (comptes Oracle ou Administrateur)."
    >
      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <AutoConsultationEntree />
        <PraticienEntree>
          <LoginForm />
        </PraticienEntree>
      </div>
    </AuthShell>
  );
}
