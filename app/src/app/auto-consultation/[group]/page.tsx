import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OniromancieForm } from "@/components/consult/oniromancie-form";
import { StellometrieForm } from "@/components/consult/stellometrie-form";
import { MedicometrieForm } from "@/components/consult/medicometrie-form";
import { ArchimetrieForm } from "@/components/consult/archimetrie-form";
import { isConsultGroup } from "@/lib/constants";

export const metadata = { title: "Auto-Consultation" };

export default async function AutoConsultationGroupPage({
  params,
}: {
  params: Promise<{ group: string }>;
}) {
  const { group } = await params;
  /* La Géomancie a été retirée : les anciens liens renvoient vers l'accueil. */
  if (["geomancie", "cauris", "noix"].includes(group)) redirect("/auto-consultation");
  if (!isConsultGroup(group)) notFound();

  const back = (
    <Link
      href="/auto-consultation"
      className="inline-flex items-center gap-2 text-sm font-semibold text-[#1e1b4b] hover:underline"
    >
      <ArrowLeft className="h-4 w-4" /> Retour aux domaines de l&apos;Auto-Consultation
    </Link>
  );

  /* Le même moteur que la consultation praticien, en mode Auto-Consultation :
     aucune fiche client n'est requise, le diagnostic seul est délivré et la
     mention de renvoi accompagne tout le parcours. */
  if (group === "oniromancie") {
    return (
      <div className="space-y-4">
        {back}
        <OniromancieForm clients={[]} autoConsultation />
      </div>
    );
  }
  if (group === "astromancie") {
    return (
      <div className="space-y-4">
        {back}
        <StellometrieForm clients={[]} autoConsultation />
      </div>
    );
  }
  if (group === "medicometrie") {
    return (
      <div className="space-y-4">
        {back}
        <MedicometrieForm clients={[]} autoConsultation />
      </div>
    );
  }
  if (group === "archimetrie") {
    return (
      <div className="space-y-4">
        {back}
        <ArchimetrieForm clients={[]} autoConsultation />
      </div>
    );
  }

  notFound();
}
