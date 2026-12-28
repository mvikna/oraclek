import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Livre } from "@/lib/livres";

const PATTERNS: Record<string, string> = {
  dots: "bg-[radial-gradient(circle_at_1px_1px,rgba(245,222,150,0.35)_1px,transparent_0)] [background-size:18px_18px]",
  stars:
    "bg-[radial-gradient(circle_at_20%_30%,rgba(245,222,150,0.55)_0_2px,transparent_3px),radial-gradient(circle_at_70%_60%,rgba(255,255,255,0.35)_0_1.5px,transparent_2.5px)] [background-size:70px_70px,90px_90px]",
  moon: "bg-[radial-gradient(circle_at_25%_35%,rgba(255,255,255,0.45)_0_18px,transparent_19px),radial-gradient(circle_at_70%_65%,rgba(255,255,255,0.25)_0_10px,transparent_11px)] [background-size:120px_120px]",
  diagonal: "bg-[repeating-linear-gradient(135deg,rgba(245,222,150,0.16)_0_2px,transparent_2px_18px)]",
  grid: "bg-[linear-gradient(rgba(245,222,150,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(245,222,150,0.12)_1px,transparent_1px)] [background-size:26px_26px]",
};

/* Carte d'un domaine : l'image-icône donne accès au service (lien principal
 * qui couvre toute la carte) ; la couverture du livre correspondant, quand
 * elle est fournie, se pose en haut à droite du corps — en face du nom du
 * service — et
 * porte le lien d'achat Lulu : un seul bloc pour le service et son livre,
 * sans étiquette ni menu supplémentaire. */
export function DomainCard({
  href,
  title,
  description,
  systems,
  symbol,
  image,
  pattern,
  accent,
  livre,
  className,
}: {
  href: string;
  title: string;
  description: string;
  systems: string;
  symbol: string;
  image?: string;
  pattern: string;
  accent: string;
  livre?: Livre | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-[#e7e2d8] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
        className,
      )}
    >
      {/* Lien principal : toute la carte ouvre le service. */}
      <Link href={href} aria-label={title} className="absolute inset-0 z-0">
        <span className="sr-only">{title}</span>
      </Link>
      <div
        className={cn(
          "relative flex h-32 items-center justify-center",
          PATTERNS[pattern] ?? PATTERNS.dots,
        )}
        style={{ backgroundColor: accent }}
      >
        {image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={image}
            alt=""
            width={92}
            height={92}
            className="h-[92px] w-[92px] rounded-xl bg-white/95 object-contain p-1.5 shadow-sm"
          />
        ) : (
          <span className="font-serif text-4xl text-[#f5e6a8] drop-shadow-sm">{symbol}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className={cn("flex gap-3", livre ? "pr-1" : "")}>
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className={cn("font-serif font-semibold leading-tight text-[#1e1b4b]", livre ? "text-[17px]" : "text-xl")}>{title}</h3>
            <p className="mt-1 text-sm text-[#6b7280]">{description}</p>
          </div>
          {livre ? (
            /* Couverture du livre : lien d'achat Lulu, en haut à droite du corps
               de la carte, en face du nom du service — au-dessus du lien principal. */
            <a
              href={livre.lulu}
              target="_blank"
              rel="noopener noreferrer"
              title={`Acheter « ${livre.titre} » sur Lulu`}
              className="relative z-10 block shrink-0 self-start transition group-hover:-translate-y-0.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={livre.couverture}
                alt={`Couverture — ${livre.titre}`}
                width={58}
                height={82}
                className="h-[82px] w-[58px] rounded object-cover shadow-lg ring-1 ring-[#d6d3c9]"
                draggable={false}
              />
            </a>
          ) : null}
        </div>
        {/* Ligne dorée : toujours sur une seule ligne, toute la largeur de la carte. */}
        <p className="mt-3 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wide text-[#a87926]">
          {systems}
        </p>
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-[#1e1b4b] group-hover:text-[#a87926]">
          Accéder <span aria-hidden>→</span>
        </span>
      </div>
    </div>
  );
}
