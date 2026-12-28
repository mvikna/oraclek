import { LIVRES } from "@/lib/livres";

/* Carte d'un livre de la Collection Kamitométrie : couverture, titre, sommaire,
 * bouton « Acheter sur Lulu » (lien externe) — utilisée par la boutique et
 * par le module Formation. */

export function LivreCard({ compact = false }: { compact?: boolean }) {
  return (
    <>
      {LIVRES.map((livre) => (
        <article
          key={livre.key}
          className={`flex gap-4 rounded-2xl border border-[#e7e2d8] bg-white p-4 ${compact ? "" : "sm:p-5"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={livre.couverture}
            alt={`Couverture — ${livre.titre}`}
            width={compact ? 96 : 150}
            height={compact ? 154 : 240}
            className={`shrink-0 rounded-md object-cover shadow-md ring-1 ring-[#e7e2d8] ${compact ? "h-[154px] w-[96px]" : "h-[240px] w-[150px]"}`}
            draggable={false}
          />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a87926]">
              Collection Kamitométrie
            </p>
            <h3 className={`font-serif font-semibold text-[#1e1b4b] ${compact ? "text-base" : "text-xl"}`}>{livre.titre}</h3>
            <p className="text-xs italic leading-snug text-[#6b7280]">{livre.sousTitre}</p>
            <p className="mt-1 text-xs font-medium text-[#374151]">{livre.auteur}</p>
            {!compact ? (
              <ul className="mt-2 space-y-0.5 text-xs leading-snug text-[#374151]">
                {livre.auSommaire.map((point) => (
                  <li key={point}>— {point}</li>
                ))}
              </ul>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a
                href={livre.lulu}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e1b4b] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#312e81]"
              >
                Acheter sur Lulu <span aria-hidden>↗</span>
              </a>
              <span className="text-[10px] text-[#6b7280]">{livre.format}</span>
            </div>
          </div>
        </article>
      ))}
    </>
  );
}
