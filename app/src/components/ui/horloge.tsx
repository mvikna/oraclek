"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function parseHeure(value: string): { heure: number; minute: number } | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return null;
  return { heure: Number(match[1]), minute: Number(match[2]) };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/* Sélection de l'heure de naissance sur une horloge : un cadran gradué de 12
   heures (mode « Heures ») et de 60 minutes (mode « Minutes »), avec la
   période matin / après-midi. La valeur échangée reste « HH:MM » (ou vide si
   l'heure est facultative et non renseignée). */
export function HorlogeField({
  value,
  onChange,
  name,
  className,
}: {
  value: string;
  onChange: (valeur: string) => void;
  /** Nom d'un champ caché pour la soumission d'un formulaire classique. */
  name?: string;
  className?: string;
}) {
  const parsed = parseHeure(value);
  const [heure, setHeure] = useState(parsed?.heure ?? 12);
  const [minute, setMinute] = useState(parsed?.minute ?? 0);
  const [active, setActive] = useState(Boolean(parsed));
  const [mode, setMode] = useState<"heure" | "minute">("heure");

  useEffect(() => {
    const next = parseHeure(value);
    if (next) {
      if (next.heure !== heure) setHeure(next.heure);
      if (next.minute !== minute) setMinute(next.minute);
      if (!active) setActive(true);
    } else if (active) {
      setActive(false);
      setHeure(12);
      setMinute(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function emettre(h: number, m: number) {
    setHeure(h);
    setMinute(m);
    setActive(true);
    onChange(`${pad2(h)}:${pad2(m)}`);
  }

  function effacer() {
    setActive(false);
    setHeure(12);
    setMinute(0);
    onChange("");
  }

  function clicCadran(event: React.MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(x, y) < 10) return;
    const deg = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
    if (mode === "heure") {
      const h12 = Math.round(deg / 30) % 12; // 0 = 12 heures
      const base = h12 === 0 ? 0 : h12;
      emettre(base + (heure >= 12 ? 12 : 0), minute);
    } else {
      emettre(heure, Math.round(deg / 6) % 60);
    }
  }

  const heure12 = heure % 12 === 0 ? 12 : heure % 12;
  const angleHeure = ((heure % 12) + minute / 60) * 30;
  const angleMinute = minute * 6;
  const apresMidi = heure >= 12;

  function pointRayon(deg: number, rayon: number) {
    const rad = (deg * Math.PI) / 180;
    return { x: 100 + Math.sin(rad) * rayon, y: 100 - Math.cos(rad) * rayon };
  }

  const aiguilleHeure = pointRayon(angleHeure, 44);
  const aiguilleMinute = pointRayon(angleMinute, 64);

  return (
    <div className={cn("rounded-xl border border-[#d6d3c9] bg-white p-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-lg bg-[#f5f2e9] p-0.5">
          <button
            type="button"
            onClick={() => setMode("heure")}
            className={`rounded-md px-2 py-1 text-xs font-semibold ${
              mode === "heure" ? "bg-white text-[#1e1b4b] shadow-sm" : "text-[#6b7280]"
            }`}
          >
            Heures
          </button>
          <button
            type="button"
            onClick={() => setMode("minute")}
            className={`rounded-md px-2 py-1 text-xs font-semibold ${
              mode === "minute" ? "bg-white text-[#1e1b4b] shadow-sm" : "text-[#6b7280]"
            }`}
          >
            Minutes
          </button>
        </div>
        <p className="font-mono text-lg font-semibold text-[#1e1b4b]">
          {active ? `${pad2(heure)}:${pad2(minute)}` : "--:--"}
        </p>
      </div>

      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label="Horloge de sélection de l'heure"
        onClick={clicCadran}
        className="mx-auto mt-2 block h-48 w-48 cursor-pointer touch-none select-none"
      >
        <circle cx="100" cy="100" r="92" fill="#fffaf0" stroke="#c9a227" strokeWidth="2" />
        <circle cx="100" cy="100" r="82" fill="#ffffff" stroke="#e7e2d8" strokeWidth="1" />
        {Array.from({ length: 60 }, (_, index) => {
          const deg = index * 6;
          const exterieur = pointRayon(deg, 82);
          const interieur = pointRayon(deg, index % 5 === 0 ? 74 : 78);
          return (
            <line
              key={index}
              x1={interieur.x}
              y1={interieur.y}
              x2={exterieur.x}
              y2={exterieur.y}
              stroke={index % 5 === 0 ? "#a87926" : "#d6d3c9"}
              strokeWidth={index % 5 === 0 ? 1.4 : 0.8}
            />
          );
        })}
        {Array.from({ length: 12 }, (_, index) => {
          const numero = index + 1;
          const { x, y } = pointRayon(numero * 30, 62);
          const actif = mode === "heure" && numero === heure12;
          return (
            <text
              key={numero}
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize="12"
              fontWeight={actif ? 700 : 500}
              fill={actif ? "#1e1b4b" : "#6b7280"}
            >
              {numero}
            </text>
          );
        })}
        {mode === "minute"
          ? Array.from({ length: 12 }, (_, index) => {
              const m = index * 5;
              const { x, y } = pointRayon(m * 6, 66);
              return (
                <text
                  key={`m-${m}`}
                  x={x}
                  y={y + 3}
                  textAnchor="middle"
                  fontSize="7"
                  fill={m === minute ? "#a87926" : "#9ca3af"}
                >
                  {pad2(m)}
                </text>
              );
            })
          : null}
        <line
          x1="100"
          y1="100"
          x2={aiguilleHeure.x}
          y2={aiguilleHeure.y}
          stroke="#1e1b4b"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity={active ? 1 : 0.35}
        />
        <line
          x1="100"
          y1="100"
          x2={aiguilleMinute.x}
          y2={aiguilleMinute.y}
          stroke="#a87926"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity={active ? 1 : 0.35}
        />
        <circle cx="100" cy="100" r="5" fill="#1e1b4b" />
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-lg bg-[#f5f2e9] p-0.5">
          <button
            type="button"
            onClick={() => emettre(heure % 12, minute)}
            className={`rounded-md px-2 py-1 text-xs font-semibold ${
              !apresMidi ? "bg-white text-[#1e1b4b] shadow-sm" : "text-[#6b7280]"
            }`}
          >
            Matin (0–11)
          </button>
          <button
            type="button"
            onClick={() => emettre((heure % 12) + 12, minute)}
            className={`rounded-md px-2 py-1 text-xs font-semibold ${
              apresMidi ? "bg-white text-[#1e1b4b] shadow-sm" : "text-[#6b7280]"
            }`}
          >
            Après-midi (12–23)
          </button>
        </div>
        {active ? (
          <button
            type="button"
            onClick={effacer}
            className="text-xs font-semibold text-[#6b7280] underline hover:text-[#1e1b4b]"
          >
            Effacer
          </button>
        ) : null}
      </div>
      <p className="mt-1 text-[11px] text-[#6b7280]">
        {mode === "heure"
          ? "Cliquez sur l'heure sur le cadran, puis choisissez les minutes."
          : "Cliquez sur la minute sur le cadran."}
      </p>

      {name ? <input type="hidden" name={name} value={value} /> : null}
    </div>
  );
}
