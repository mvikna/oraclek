import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import { CheckCircle2, XCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { db, reportsDir, uploadsDir } from "@/lib/db";
import { getAdminPageUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Diagnostic" };

export default async function DiagnosticsPage() {
  await getAdminPageUser();
  const version = (db.prepare("SELECT value FROM settings WHERE key='version'").get() as { value: string } | undefined)?.value ?? "4.0.0";
  const counts = {
    clients: (db.prepare("SELECT COUNT(*) AS n FROM clients").get() as { n: number }).n,
    consultations: (db.prepare("SELECT COUNT(*) AS n FROM consultations WHERE status='saved'").get() as { n: number }).n,
    appointments: (db.prepare("SELECT COUNT(*) AS n FROM appointments").get() as { n: number }).n,
    knowledge: (db.prepare("SELECT COUNT(*) AS n FROM knowledge").get() as { n: number }).n,
    signs: (db.prepare("SELECT COUNT(*) AS n FROM signs").get() as { n: number }).n,
  };
  const checks = [
    { label: "Base SQLite", ok: true, detail: "Accessible en lecture et écriture" },
    { label: "Dossier des images", ok: fs.existsSync(uploadsDir), detail: uploadsDir },
    { label: "Dossier des rapports", ok: fs.existsSync(reportsDir), detail: reportsDir },
    {
      label: "Polices PDF",
      ok: fs.existsSync(path.join(process.cwd(), "public", "fonts", "DejaVuSans.ttf")),
      detail: "DejaVu Sans (diacritiques)",
    },
    {
      label: "Données de référence",
      ok: fs.existsSync(path.join(process.cwd(), "public", "data", "ifa_256.csv")),
      detail: "36 décades égyptiennes · motifs du Livre des rêves",
    },
    { label: "Version", ok: true, detail: `ORACLEK ${version}` },
  ];

  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
        ← Retour à l'administration
      </Link>
      <PageHeader
        eyebrow="Administration"
        title="Diagnostic"
        description="Vérifiez la présence des ressources locales et les compteurs de données."
      />
      <Card>
        <CardHeader>
          <CardTitle>Ressources</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <THead>
              <TR>
                <TH>Vérification</TH>
                <TH>État</TH>
                <TH>Détail</TH>
              </TR>
            </THead>
            <TBody>
              {checks.map((check) => (
                <TR key={check.label}>
                  <TD className="font-medium text-[#1e1b4b]">{check.label}</TD>
                  <TD>
                    <Badge variant={check.ok ? "success" : "danger"}>
                      {check.ok ? <CheckCircle2 className="mr-1 h-3 w-3" /> : <XCircle className="mr-1 h-3 w-3" />}
                      {check.ok ? "OK" : "Absent"}
                    </Badge>
                  </TD>
                  <TD className="text-xs text-[#6b7280]">{check.detail}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Compteurs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Clients", counts.clients],
              ["Consultations", counts.consultations],
              ["Rendez-vous", counts.appointments],
              ["Références", counts.knowledge],
              ["Signes", counts.signs],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl border border-[#e7e2d8] bg-[#fbfaf6] p-3">
                <p className="text-2xl font-semibold text-[#1e1b4b]">{value}</p>
                <p className="text-xs text-[#6b7280]">{label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
