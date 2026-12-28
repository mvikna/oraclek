import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin", "latin-ext"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "ORACLEK — Maison de Vie IKNA", template: "%s · ORACLEK" },
  description:
    "ORACLEK, application de la Maison de Vie IKNA, organise la pratique oraculaire kémite, les clients, les sources documentaires et les rendez-vous.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${lora.variable}`}>
      <body className="min-h-screen bg-[#faf8f3] font-sans text-[#1f2937] antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
