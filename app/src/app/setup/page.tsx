import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { db } from "@/lib/db";
import { isPublicDemo, getSessionUser } from "@/lib/auth";
import { SetupForm } from "./setup-form";
import { AutoConsultationEntree, PraticienEntree } from "../login/login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Configuration initiale" };

export default async function SetupPage() {
  if (isPublicDemo()) redirect("/");
  if (await getSessionUser()) redirect("/");
  const count = (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  if (count > 0) redirect("/login");
  return (
    <AuthShell
      wide
      title="Configuration initiale"
      description="Créez le compte Administrateur local, puis les comptes Oracle, ou commencez directement une Auto-Consultation sans compte."
    >
      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <AutoConsultationEntree />
        <PraticienEntree>
          <SetupForm />
        </PraticienEntree>
      </div>
    </AuthShell>
  );
}
