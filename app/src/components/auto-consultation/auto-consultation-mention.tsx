import { Mail, Phone } from "lucide-react";
import {
  MAISON_DE_VIE,
  MENTION_AUTO_CONSULTATION,
  MENTION_PRESCRIPTIONS_AUTO_CONSULTATION,
} from "@/lib/maison-de-vie";
import { cn } from "@/lib/utils";

/* Mention de renvoi affichée dans tout le parcours Auto-Consultation : elle
 * rappelle la vocation d'ORACLEK (Prêtres Guérisseurs Komians, Oracles
 * Tradipraticiens Professionnels) et met la Maison de Vie IKNA à disposition
 * du grand public. */
export function AutoConsultationMention({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#c9a227]/50 bg-[#fffaf0] p-4 text-[#1e1b4b] sm:p-5",
        className,
      )}
    >
      <p className="font-serif text-base font-semibold text-[#1e1b4b]">
        Un Prêtre Guérisseur Komian ou un Oracle Tradipraticien Professionnel vous accompagne
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-[#4b5563]">{MENTION_AUTO_CONSULTATION}</p>
      <p className="mt-3 text-sm leading-relaxed text-[#1e1b4b]">
        Pour une consultation accompagnée, la {MAISON_DE_VIE.nom} se tient à votre disposition :{" "}
        <span className="font-semibold">{MAISON_DE_VIE.praticien}</span>.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <a
          href={MAISON_DE_VIE.telephoneLien}
          className="inline-flex items-center gap-2 rounded-lg border border-[#c9a227]/60 bg-white px-3 py-1.5 text-sm font-semibold text-[#1e1b4b] transition hover:bg-[#f5e9c8]"
        >
          <Phone className="h-4 w-4" /> {MAISON_DE_VIE.telephone}
        </a>
        <a
          href={MAISON_DE_VIE.emailLien}
          className="inline-flex items-center gap-2 rounded-lg border border-[#c9a227]/60 bg-white px-3 py-1.5 text-sm font-semibold text-[#1e1b4b] transition hover:bg-[#f5e9c8]"
        >
          <Mail className="h-4 w-4" /> {MAISON_DE_VIE.email}
        </a>
      </div>
    </div>
  );
}

/* Message de renvoi affiché à la place des parties de prescription
 * (traitements, remèdes, rituels) dans l'Auto-Consultation. */
export function AutoConsultationPrescriptionMention({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#c9a227]/50 bg-[#fffaf0] p-4 text-[#1e1b4b] sm:p-5",
        className,
      )}
    >
      <p className="font-serif text-base font-semibold text-[#1e1b4b]">
        Diagnostic seul — le traitement, les remèdes et les rituels sont délivrés par un praticien
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-[#4b5563]">
        {MENTION_PRESCRIPTIONS_AUTO_CONSULTATION}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-[#1e1b4b]">
        La {MAISON_DE_VIE.nom} se tient à votre disposition :{" "}
        <span className="font-semibold">{MAISON_DE_VIE.praticien}</span>.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <a
          href={MAISON_DE_VIE.telephoneLien}
          className="inline-flex items-center gap-2 rounded-lg border border-[#c9a227]/60 bg-white px-3 py-1.5 text-sm font-semibold text-[#1e1b4b] transition hover:bg-[#f5e9c8]"
        >
          <Phone className="h-4 w-4" /> {MAISON_DE_VIE.telephone}
        </a>
        <a
          href={MAISON_DE_VIE.emailLien}
          className="inline-flex items-center gap-2 rounded-lg border border-[#c9a227]/60 bg-white px-3 py-1.5 text-sm font-semibold text-[#1e1b4b] transition hover:bg-[#f5e9c8]"
        >
          <Mail className="h-4 w-4" /> {MAISON_DE_VIE.email}
        </a>
      </div>
    </div>
  );
}
