import { createHash } from "node:crypto";
import Image from "next/image";
import { db } from "@/lib/db";
import { InviteForm } from "./invite-form";

export const dynamic = "force-dynamic";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const appointment = db
    .prepare(
      `SELECT a.id, a.code, a.scheduled_at, a.system, a.duration_minutes, a.status
       FROM appointments a WHERE a.invite_token_hash=?`,
    )
    .get(tokenHash) as
    | {
        id: number;
        code: string;
        scheduled_at: string;
        system: string;
        duration_minutes: number;
        status: string;
      }
    | undefined;

  const invalid = !appointment || ["annulé", "terminé"].includes(appointment.status);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f3] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <Image
            src="/branding/logo-ikna.jpg"
            alt="Logo Maison de Vie IKNA"
            width={40}
            height={40}
            className="h-10 w-10 rounded-xl object-cover ring-1 ring-[#c9a227]/60"
          />
          <div className="text-left">
            <span className="block font-serif text-lg font-semibold tracking-[0.14em] text-[#1e1b4b]">ORACLEK</span>
            <span className="block text-[10px] font-medium text-[#a87926]">Maison de Vie IKNA</span>
          </div>
        </div>
        <div className="rounded-2xl border border-[#e7e2d8] bg-white p-6 shadow-sm sm:p-8">
          {invalid ? (
            <div className="text-center">
              <p className="font-serif text-xl font-semibold text-[#1e1b4b]">Invitation invalide</p>
              <p className="mt-2 text-sm text-[#6b7280]">
                Ce lien a été révoqué, est expiré ou correspond à un rendez-vous clôturé.
              </p>
            </div>
          ) : (
            <InviteForm
              token={token}
              summary={{
                code: appointment.code,
                scheduledAt: appointment.scheduled_at,
                system: appointment.system,
                durationMinutes: appointment.duration_minutes,
              }}
            />
          )}
        </div>
        <p className="mt-6 text-center text-xs text-[#9ca3af]">
          ORACLEK · Invitation à durée unique
        </p>
      </div>
    </main>
  );
}
