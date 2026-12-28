import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { isPublicDemo, getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (isPublicDemo()) redirect("/");
  if (await getSessionUser()) redirect("/");
  const count = (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  if (count === 0) redirect("/setup");
  return (
    <AuthShell
      title="Connexion de l'oracle"
      description="Accédez à votre espace de consultation et à vos données locales."
    >
      <LoginForm />
    </AuthShell>
  );
}
