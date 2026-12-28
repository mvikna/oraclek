"use client";

import { DREAM_PICTOS } from "@/lib/pictos";
import { CircleHelp } from "lucide-react";

export function DreamMotifCard({
  motif,
}: {
  motif: { key: string; label: string; verdict: string; meaning?: string };
}) {
  const Picto = DREAM_PICTOS[motif.key] ?? CircleHelp;
  const favorable = motif.verdict === "favorable";
  return (
    <div
      className={`rounded-xl border p-3 text-center ${
        favorable ? "border-[#9fc7a8] bg-[#f2faf4]" : "border-[#e5a58a] bg-[#fdf1e7]"
      }`}
    >
      <span className="mx-auto block w-fit text-[#1e1b4b]">
        <Picto size={48} />
      </span>
      <p className="mt-1 text-xs font-semibold leading-tight text-[#1f2937]">{motif.label}</p>
      <span
        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
          favorable ? "bg-[#e6f4ea] text-[#2f5d3a]" : "bg-[#fdeae0] text-[#9a3412]"
        }`}
      >
        {favorable ? "Bon présage" : "Mauvais présage"}
      </span>
      {motif.meaning ? (
        <p className="mt-1 text-[11px] leading-snug text-[#374151]">{motif.meaning}</p>
      ) : null}
    </div>
  );
}
