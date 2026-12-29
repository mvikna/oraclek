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
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f3] px-4 py-10 sm:px-6">
      <div className={wide ? "w-full max-w-xl" : "w-full max-w-md"}>
          <div className="mb-8 flex items-center gap-3">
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
    </main>
  );
}
