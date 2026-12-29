import { DomainChooser } from "@/components/consult/domain-chooser";
import { AutoConsultationMention } from "@/components/auto-consultation/auto-consultation-mention";
import { MAISON_DE_VIE } from "@/lib/maison-de-vie";

export const metadata = { title: "Auto-Consultation" };

export default function AutoConsultationPage() {
  return (
    <div className="space-y-6">
      <section
        className="relative overflow-hidden rounded-2xl p-6 text-white sm:p-8"
        style={{ background: "linear-gradient(120deg, #1e1b4b 0%, #312e81 60%, #4c1d95 100%)" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:20px_20px]" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f1d48a]">
            Parcours grand public
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Auto-Consultation
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75">
            ORACLEK est l&apos;outil de la {MAISON_DE_VIE.nom}, conçu pour les Prêtres Guérisseurs
            Komians et les Oracles Tradipraticiens Professionnels. Le parcours Auto-Consultation
            vous permet de bénéficier, en toute autonomie, d&apos;un premier diagnostic des quatre
            services : Stellométrie, Onirométrie, Archimétrie et Médicométrie.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/75">
            L&apos;Auto-Consultation se limite au diagnostic : les traitements, remèdes et rituels
            ne relèvent pas de ce parcours. Pour une consultation accompagnée et une prescription,
            adressez-vous à un Prêtre Guérisseur Komian ou à un Oracle Tradipraticien
            Professionnel : la {MAISON_DE_VIE.nom} est à votre disposition.
          </p>
        </div>
      </section>

      <AutoConsultationMention />

      <DomainChooser
        eyebrow="Auto-Consultation"
        basePath="/auto-consultation"
        description="Choisissez le domaine à explorer : Divination ou Ingénierie. Chaque service possède son formulaire propre et vous rend un diagnostic."
      />
    </div>
  );
}
