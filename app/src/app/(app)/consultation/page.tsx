import { Dashboard } from "@/components/dashboard/page-dashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Consultation" };

/* /consultation rend la même page que la racine : même contenu, mêmes cartes
   de domaine et mêmes statistiques. */
export default function ConsultationPage() {
  return <Dashboard />;
}
