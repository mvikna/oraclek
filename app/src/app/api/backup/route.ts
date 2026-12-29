import { getAdminApiUser, isPublicDemo } from "@/lib/auth";
import { createBackup } from "@/lib/backup";

export const dynamic = "force-dynamic";

export async function GET() {
  if (isPublicDemo()) {
    return new Response("Sauvegarde désactivée sur la démonstration publique.", { status: 403 });
  }
  if (!(await getAdminApiUser())) return new Response("Non autorisé", { status: 401 });
  const buffer = createBackup();
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="ORACLEK_sauvegarde_${new Date().toISOString().slice(0, 10)}.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
