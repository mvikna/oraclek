import Link from "next/link";
import Image from "next/image";
import { Mail } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAdminPageUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "À propos et méthode" };

export default async function AboutPage() {
  await getAdminPageUser();
  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à l'administration
      </Link>
      <PageHeader
        eyebrow="Documentation et méthode"
        title="À propos d'ORACLEK"
        description="Une application locale pour organiser les consultations, les clients et les sources documentaires."
      />

      <Card className="overflow-hidden">
        <CardContent className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center">
          <Image
            src="/branding/prof-achiepo-yapo.jpeg"
            alt="Prof. ACHIEPO Yapo"
            width={160}
            height={160}
            className="h-40 w-40 shrink-0 rounded-2xl object-cover object-top ring-1 ring-[#e7e2d8]"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a87926]">Auteure</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1e1b4b]">Prof. ACHIEPO Yapo</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6b7280]">
              Auteure de la démarche ORACLEK, portée par la Maison de Vie IKNA.
            </p>
            <a
              href="mailto:kamite.komain@gmail.com"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a] hover:underline"
            >
              <Mail className="h-4 w-4" /> kamite.komain@gmail.com
            </a>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Finalité</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-[#374151]">
              ORACLEK est l'application compagnon de <em>Pratique Oraculaire Kémite</em>, le manuel de
              base des prêtres animistes (Maison de Vie IKNA). Elle met en pratique les quatre
              activités du praticien de l'oracle — Onirométrie (lire la nuit), Stellométrie (lire le
              ciel), Médicométrie (réparer le corps) et Archimétrie (bâtir le monde) — selon la
              chaîne mesurer, lire, agir et vérifier. Elle permet d'enregistrer un client, de
              consigner une consultation, de consulter un référentiel sourcé et de produire un
              rapport. Elle n'attribue aucune signification traditionnelle non vérifiée.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Principe de prudence</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-[#374151]">
              Les interprétations doivent être rapportées à leurs sources et à leur statut
              documentaire. Elles ne sont pas présentées comme des faits scientifiquement démontrés ni
              comme des certitudes prédictives. La dimension rituelle (Héka) accompagne le soin et
              l'acte : elle ne les remplace pas et ne se substitue ni à un médecin, ni à un agent de
              santé, ni à un tradipraticien compétent. Le praticien de l'oracle demeure responsable
              de la consultation et oriente devant tout signe de danger.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ce que fait l'application</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-[#374151]">
              <li>Registre des clients séparé des consultations.</li>
              <li>Quatre activités en assistants guidés : 36 décans et périodes de douze ans, 36 images du songe en trois classes, 60 cas en 19 spécialités (dont chirurgie crânienne et urgences vitales, médecine vétérinaire et Héka) et pharmacopée de 51 plantes avec 18 recettes, huit tables de calcul d'Archimétrie (unités, cordeau, seked, volumes, stabilité, luminosité, arpentage de Héron, proportions sacrées).</li>
              <li>Référentiel sourcé des quatre activités, import CSV et statuts documentaires.</li>
              <li>Formation : trois niveaux (apprenti, praticien, maître), jalons par public et exercices corrigés du manuel.</li>
              <li>Rendez-vous, invitations à usage unique, rapport PDF destiné au client et sauvegarde.</li>
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Limites</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-[#374151]">
              <li>Pas de reconnaissance automatique des figures.</li>
              <li>Pas de calcul d'éphémérides historiques : le ciel se lit selon le calendrier conventionnel du manuel (1<sup>er</sup> Thout = 19 juillet), pas par astronomie de position.</li>
              <li>Corpus de 36 images oniromantiques chargé (table du manuel), non validé par une autorité scientifique ; aucun songe n'est reconnu automatiquement.</li>
              <li>Une base, un poste : les dossiers restent sur l'appareil ; le transfert se fait par la sauvegarde ZIP.</li>
              <li>La téléconsultation est un agenda et une invitation, pas une salle vidéo intégrée.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 py-5">
          <Badge variant="gold">ORACLEK v4.0.0</Badge>
          <p className="text-sm text-[#6b7280]">
            Refonte complète : Next.js, React, SQLite local, PDF Unicode et interface responsive.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
