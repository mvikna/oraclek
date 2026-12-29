import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Lock, Mail, Phone } from "lucide-react";
import { MAISON_DE_VIE } from "@/lib/maison-de-vie";

export const metadata: Metadata = {
  title: { default: "Auto-Consultation", template: "%s · Auto-Consultation · ORACLEK" },
  description:
    "Parcours Auto-Consultation grand public d'ORACLEK — Maison de Vie IKNA, aux côtés des Prêtres Guérisseurs Komians et des Oracles Tradipraticiens Professionnels.",
};

export default function AutoConsultationLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#faf8f3]">
      <header className="sticky top-0 z-20 border-b border-[#e7e2d8] bg-[#faf8f3]/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/auto-consultation" className="flex items-center gap-3">
            <Image
              src="/branding/logo-ikna.jpg"
              alt="Logo Maison de Vie IKNA"
              width={38}
              height={38}
              className="h-9 w-9 rounded-xl object-cover ring-1 ring-[#c9a227]/60"
            />
            <span className="leading-tight">
              <span className="block font-serif text-base font-semibold tracking-[0.12em] text-[#1e1b4b]">
                ORACLEK
              </span>
              <span className="block text-[10px] font-medium text-[#a87926]">
                Auto-Consultation · {MAISON_DE_VIE.nom}
              </span>
            </span>
          </Link>
          <Link
            href="/login"
            className="ml-auto inline-flex items-center gap-2 rounded-lg border border-[#d6d3c9] bg-white px-3 py-2 text-xs font-semibold text-[#1e1b4b] transition hover:bg-[#f5f2e9]"
          >
            <Lock className="h-3.5 w-3.5" /> Espace praticien
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>

      <footer className="border-t border-[#e7e2d8] bg-white/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-[#6b7280] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            {MAISON_DE_VIE.nom} · ORACLEK — outil destiné aux Prêtres Guérisseurs Komians et aux
            Oracles Tradipraticiens Professionnels.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={MAISON_DE_VIE.telephoneLien}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1e1b4b] hover:underline"
            >
              <Phone className="h-3.5 w-3.5" /> {MAISON_DE_VIE.telephone}
            </a>
            <a
              href={MAISON_DE_VIE.emailLien}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1e1b4b] hover:underline"
            >
              <Mail className="h-3.5 w-3.5" /> {MAISON_DE_VIE.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
