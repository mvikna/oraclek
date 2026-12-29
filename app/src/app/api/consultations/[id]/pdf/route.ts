import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth";
import { getConsultation } from "@/lib/consultation";
import { estCadreAutoConsultation } from "@/lib/maison-de-vie";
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

/* Rapport PDF destiné uniquement au client : le praticien l'imprime ou le lui
 * remet. Servi pour une séance enregistrée comme pour une analyse en cours
 * (brouillon) — le rapport est complet dès la fin de l'analyse. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const consultation = getConsultation(Number(id));
  const estAutoConsultation = estCadreAutoConsultation(consultation?.cadre);
  /* Le rapport d'une consultation Auto-Consultation est remis directement à
     l'utilisateur du parcours public ; les autres rapports restent réservés
     à l'espace praticien. */
  if (!estAutoConsultation && !(await getApiUser())) {
    return new Response("Non autorisé", { status: 401 });
  }
  if (!consultation || (consultation.status !== "saved" && consultation.status !== "draft")) {
    return new Response("Consultation introuvable", { status: 404 });
  }
  const buffer = await generateConsultationPdf(consultation);
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${nomFichier(consultation.code, estAutoConsultation ? null : consultation.client_name)}"`,
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store",
    },
  });
}
