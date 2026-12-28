import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PdfButton } from "@/components/ui/pdf-button";
import { Badge } from "@/components/ui/badge";
import { getConsultation, matchesForConsultation } from "@/lib/consultation";
import { domainLabel, systemLabel } from "@/lib/constants";
import { formatDate, statusLabel } from "@/lib/utils";
import { PictoAge } from "@/lib/pictos";
import { observationSummary } from "@/lib/observations";
import {
  fichesDeResult,
  prescriptionSegmentee,
  type MedFicheJson,
} from "@/lib/med-fiche-data";
import { MedFicheBlock } from "@/components/consult/med-fiche";

export const dynamic = "force-dynamic";

export default async function ConsultationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const consultation = getConsultation(Number(id));
  if (!consultation || consultation.status !== "saved") notFound();
  const matches = matchesForConsultation(consultation);

  return (
    <div className="space-y-6">
      <div className="no-print">
        <Link href="/history" className="text-sm font-semibold text-[#1e3a8a] hover:underline">
          ← Retour à l'historique
        </Link>
      </div>
      <PageHeader
        eyebrow={domainLabel(consultation.module)}
        title="Fiche de consultation"
        description={`${consultation.code} · ${formatDate(consultation.created_at)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PdfButton consultationId={consultation.id} vue="patient" variant="primary" label="PDF pour le client" />
            <PdfButton consultationId={consultation.id} vue="praticien" label="PDF praticien" />
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[140px_1fr] gap-x-4 gap-y-3 text-sm">
              <dt className="text-[#6b7280]">Nom</dt>
              <dd className="font-semibold text-[#1e1b4b]">{consultation.client_name ?? "Non renseigné"}</dd>
              <dt className="text-[#6b7280]">Référence</dt>
              <dd className="font-mono text-xs text-[#374151]">{consultation.client_code ?? "—"}</dd>
              <dt className="text-[#6b7280]">Âge</dt>
              <dd className="flex items-center gap-2">
                <PictoAge range={consultation.client_age ?? "Non renseigné"} size={36} />
                <span>{consultation.client_age ?? "Non renseigné"}</span>
              </dd>
              <dt className="text-[#6b7280]">Genre</dt>
              <dd>{consultation.client_sex ?? "Non renseigné"}</dd>
              <dt className="text-[#6b7280]">Contact</dt>
              <dd>{consultation.client_contact ?? "Non renseigné"}</dd>
              <dt className="text-[#6b7280]">Localité</dt>
              <dd>{consultation.client_location ?? "Non renseignée"}</dd>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Consultation</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[140px_1fr] gap-x-4 gap-y-3 text-sm">
              <dt className="text-[#6b7280]">Système</dt>
              <dd>{systemLabel(consultation.system)}</dd>
              <dt className="text-[#6b7280]">Cadre</dt>
              <dd>{consultation.cadre ?? "Non renseigné"}</dd>
              <dt className="text-[#6b7280]">Question</dt>
              <dd className="whitespace-pre-wrap">
                {[consultation.question_theme, consultation.question_detail].filter(Boolean).join(" — ") || "Non renseignée"}
              </dd>
              <dt className="text-[#6b7280]">Signe</dt>
              <dd><Badge variant="gold">{consultation.sign ?? "—"}</Badge></dd>
              <dt className="text-[#6b7280]">Signature</dt>
              <dd>{consultation.signature ?? "Non renseignée"}</dd>
              <dt className="text-[#6b7280]">Source</dt>
              <dd>{consultation.source ?? "Non renseignée"}</dd>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Signes observés</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm text-[#374151]">
            {[observationSummary(consultation.observation_type), consultation.observation_detail]
              .filter(Boolean)
              .join(" — ") || "Aucune observation renseignée."}
          </p>
          {consultation.image_path ? (
            <img
              src={`/api/uploads/${consultation.image_path.split("/").pop()}`}
              alt="Photographie de la configuration"
              className="mt-4 max-h-96 rounded-xl border border-[#e7e2d8] object-contain"
            />
          ) : null}
        </CardContent>
      </Card>

      {(() => {
        const diagnostic = consultation.interpretation ?? "";
        const prescription = consultation.caveat ?? "";
        const conseil = consultation.conseil ?? "";
        const source = consultation.source ?? "";
        if (!diagnostic && !prescription && !conseil) return null;
        return (
          <>
            {diagnostic ? (
              <Card>
                <CardHeader>
                  <CardTitle>Diagnostic</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#374151]">{diagnostic}</p>
                </CardContent>
              </Card>
            ) : null}
            {prescription ? (
              <Card>
                <CardHeader>
                  <CardTitle>Prescription</CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const fiches = fichesDeResult(consultation.result);
                    if (!fiches.length) {
                      return (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#374151]">
                          {prescription}
                        </p>
                      );
                    }
                    const { suite, rituel } = prescriptionSegmentee(prescription);
                    return (
                      <div className="space-y-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a6d1f]">
                          Formules retenues — chaque élément porte sa fiche, ses modes de
                          composition et de prise
                        </p>
                        {fiches.map((fiche) => (
                          <MedFicheBlock key={fiche.code} fiche={fiche} />
                        ))}
                        {suite ? (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#374151]">
                            {suite}
                          </p>
                        ) : null}
                        {rituel ? (
                          <div className="rounded-lg border border-[#c9a227]/40 bg-[#fbf6e9] p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a6d1f]">
                              Volet rituel (chapitre 25)
                            </p>
                            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#374151]">
                              {rituel}
                            </p>
                          </div>
                        ) : null}
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            ) : null}
            {conseil ? (
              <Card>
                <CardHeader>
                  <CardTitle>Conseil</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#374151]">{conseil}</p>
                  {source ? <p className="mt-3 text-xs text-[#6b7280]">{source}</p> : null}
                </CardContent>
              </Card>
            ) : null}
          </>
        );
      })()}

      <Card>
        <CardHeader>
          <CardTitle>Correspondances documentaires</CardTitle>
        </CardHeader>
        <CardContent>
          {matches.length ? (
            <div className="space-y-3">
              {matches.map((match) => (
                <div key={match.id} className="rounded-xl border border-[#eee9df] bg-[#fbfaf6] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1e1b4b]">{match.title}</p>
                    <Badge variant="gold">{statusLabel(match.status)}</Badge>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[#374151]">{match.meaning}</p>
                  <p className="mt-1 text-xs text-[#6b7280]">Source : {match.source || "Non renseignée"}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#6b7280]">
              Aucune correspondance exacte dans le référentiel local au moment de la consultation.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
