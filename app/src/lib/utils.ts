import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function randomHex(length: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(Math.ceil(length / 2)));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, length)
    .toUpperCase();
}

function dateStamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}${mm}${dd}`;
}

export function clientCode(): string {
  return `CLI-${dateStamp()}-${randomHex(6)}`;
}

export function consultationCode(): string {
  return `ORK-${dateStamp()}-${randomHex(6)}`;
}

export function appointmentCode(): string {
  return `ORK-TC-${randomHex(10)}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" }).format(date);
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function formatAbidjan(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Abidjan",
  }).format(date);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    "à vérifier": "À vérifier",
    documenté: "Documenté",
    validé: "Validé",
    contesté: "Contesté",
    planifié: "Planifié",
    confirmé: "Confirmé",
    terminé: "Terminé",
    annulé: "Annulé",
    draft: "Brouillon",
    saved: "Enregistré",
  };
  return labels[status] ?? status;
}

/* Coupe un texte d'ingénierie (diagnostic, prescription, conseil) en phrases
   lisibles : une phrase par item, pour des rubriques aérées plutôt qu'un
   bloc dense. Les initiales suivies d'un point (« P. Carlsberg ») et les
   fragments qui commencent par une minuscule sont recollés à leur phrase. */
export function couperPhrases(texte: string): string[] {
  const protege = texte.replace(/\b([A-ZÀ-ÖØ-Þ])\. /g, "$1.\u00A0");
  const phrases = protege
    .split(/(?<=[.!?…])\s+(?=[«A-ZÀ-ÖØ-Þ0-9])/)
    .map((phrase) => phrase.trim())
    .filter(Boolean);
  const recolle: string[] = [];
  for (const phrase of phrases) {
    if (recolle.length && /^[a-zà-öø-ÿ]/.test(phrase)) {
      recolle[recolle.length - 1] += ` ${phrase}`;
    } else {
      recolle.push(phrase);
    }
  }
  return recolle;
}
