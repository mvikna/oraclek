import { NextRequest, NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth";
import { getConsultation, matchesForConsultation } from "@/lib/consultation";
import { generateConsultationPdf } from "@/lib/pdf";

export const dynamic = "force-dynamic";

/** Nom de fichier lisible : code de consultation + nom du client, sans accents
 * ni espaces (ORK-20261227-A5A65C-Awa-Kone.pdf). */
function nomFichier(code: string, client: string | null): string {
  const slug = (client ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${code}${slug ? `-${slug}` : ""}.pdf`;
}

/* Rapport PDF téléchargeable : le praticien l'imprime lui-même ou l'envoie au
 * client. Servi pour une séance enregistrée comme pour une analyse en cours
 * (brouillon) — le rapport est complet dès la fin de l'analyse. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await getApiUser())) return new Response("Non autorisé", { status: 401 });
  /* vue=patient : rapport destiné au client (sans références ni annexes). */
  const publicPdf = request.nextUrl.searchParams.get("vue") === "patient" ? "patient" : "praticien";
  const { id } = await params;
  const consultation = getConsultation(Number(id));
  if (!consultation || (consultation.status !== "saved" && consultation.status !== "draft")) {
    return new Response("Consultation introuvable", { status: 404 });
  }
  const buffer = await generateConsultationPdf(consultation, matchesForConsultation(consultation), {
    public: publicPdf,
  });
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${nomFichier(consultation.code, consultation.client_name).replace(/\.pdf$/, "")}${publicPdf === "patient" ? "-patient" : ""}.pdf"`,
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store",
    },
  });
}
