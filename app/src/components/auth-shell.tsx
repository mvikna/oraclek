import type { ReactNode } from "react";
import Image from "next/image";

export function AuthShell({
  title,
  description,
  children,
  wide = false,
}: {
  title: string;
  description: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#1e1b4b] p-10 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,162,39,0.22)_0_2px,transparent_3px)] [background-size:34px_34px]" />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#c9a227]/30" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full border border-[#c9a227]/20" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <Image
              src="/branding/logo-ikna.jpg"
              alt="Logo Maison de Vie IKNA"
              width={44}
              height={44}
              className="h-11 w-11 rounded-xl object-cover ring-1 ring-[#c9a227]/60"
            />
            <div>
              <span className="block font-serif text-xl font-semibold tracking-[0.14em]">ORACLEK</span>
              <span className="block text-[11px] font-medium text-[#f1d48a]">Maison de Vie IKNA</span>
            </div>
          </div>
          <h1 className="mt-16 max-w-lg font-serif text-4xl leading-tight text-[#f5e6a8]">
            Un espace calme pour la pratique oraculaire kémite.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65">
            Clients, configurations, sources documentaires, rendez-vous et rapports : chaque élément
            reste à sa place, avec la trace de son origine.
          </p>
        </div>
        <div className="relative text-xs text-white/40">
          <p>Stellométrie · Onirométrie · Médicométrie · Archimétrie</p>
          <p className="mt-1">Maison de Vie IKNA · ORACLEK v4.0</p>
          <p className="mt-0.5">kamite.komain@gmail.com</p>
        </div>
      </div>

      <div className="flex min-h-screen items-center justify-center bg-[#faf8f3] px-4 py-10 sm:px-6">
        <div className={wide ? "w-full max-w-xl" : "w-full max-w-md"}>
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Image
              src="/branding/logo-ikna.jpg"
              alt="Logo Maison de Vie IKNA"
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl object-cover ring-1 ring-[#c9a227]/60"
            />
            <div>
              <span className="block font-serif text-lg font-semibold tracking-[0.14em] text-[#1e1b4b]">ORACLEK</span>
              <span className="block text-[10px] font-medium text-[#a87926]">Maison de Vie IKNA</span>
            </div>
          </div>
          <div className="rounded-2xl border border-[#e7e2d8] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-[#1e1b4b]">{title}</h2>
            <p className="mt-2 text-sm text-[#6b7280]">{description}</p>
            <div className="mt-6">{children}</div>
          </div>
          <p className="mt-6 text-center text-xs text-[#9ca3af]">
            Fonctionnement local · Données conservées sur votre appareil
          </p>
        </div>
      </div>
    </main>
  );
}
