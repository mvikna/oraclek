"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { loginAction, type LoginState } from "./actions";

const TYPES_COMPTE = [
  {
    value: "oracle",
    label: "Oracle",
    detail: "Prêtre Guérisseur Komian ou Oracle Tradipraticien",
  },
  {
    value: "administrateur",
    label: "Administrateur",
    detail: "Gestion des comptes, du savoir et de la sauvegarde",
  },
] as const;

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [role, setRole] = useState<"administrateur" | "oracle">("oracle");
  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm text-[#991b1b]">
          {state.error}
        </div>
      ) : null}
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
          Type de compte
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {TYPES_COMPTE.map((type) => {
            const active = role === type.value;
            return (
              <label
                key={type.value}
                className={`cursor-pointer rounded-xl border p-3 transition ${
                  active
                    ? "border-[#c9a227] bg-[#fffaf0] ring-2 ring-[#c9a227]/30"
                    : "border-[#d6d3c9] bg-white hover:bg-[#f5f2e9]"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={type.value}
                  checked={active}
                  onChange={() => setRole(type.value)}
                  className="sr-only"
                />
                <span className="flex items-center gap-2 text-sm font-semibold text-[#1e1b4b]">
                  <span
                    aria-hidden
                    className={`grid h-4 w-4 place-items-center rounded-full border ${
                      active ? "border-[#c9a227]" : "border-[#c4bfb3]"
                    }`}
                  >
                    {active ? <span className="h-2 w-2 rounded-full bg-[#c9a227]" /> : null}
                  </span>
                  {type.label}
                </span>
                <span className="mt-1 block text-[11px] leading-snug text-[#6b7280]">
                  {type.detail}
                </span>
              </label>
            );
          })}
        </div>
        <p className="text-[11px] text-[#6b7280]">
          Un compte Oracle accède à la pratique et aux dossiers ; un compte Administrateur accède en
          plus à l&apos;administration et à la gestion des comptes.
        </p>
      </fieldset>
      <div className="space-y-1.5">
        <Label htmlFor="username">Identifiant</Label>
        <Input id="username" name="username" autoComplete="username" required minLength={3} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Mot de passe</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={12}
        />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}

/* Porte d'entrée publique : l'Auto-Consultation est l'action principale de
   l'écran d'accueil, accessible sans identifiant ni mot de passe. */
export function AutoConsultationEntree() {
  const services = [
    { nom: "Stellométrie", detail: "Regard sur la naissance" },
    { nom: "Onirométrie", detail: "Lecture du songe" },
    { nom: "Archimétrie", detail: "Lecture de l'édifice" },
    { nom: "Médicométrie", detail: "Lecture des signes du corps" },
  ];
  return (
    <section
      aria-labelledby="entree-auto-consultation"
      className="relative overflow-hidden rounded-2xl p-6 text-white sm:p-7"
      style={{
        background: "linear-gradient(125deg, #1e1b4b 0%, #312e81 58%, #4c1d95 100%)",
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.13)_1px,transparent_0)] [background-size:20px_20px]" />
      <div className="relative">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#f1d48a]/40 bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f1d48a]">
          Accès libre · sans compte
        </p>
        <h3
          id="entree-auto-consultation"
          className="mt-3 font-serif text-2xl font-semibold tracking-tight sm:text-[26px]"
        >
          Commencer une Auto-Consultation
        </h3>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/80">
          Vous cherchez une première orientation ? Choisissez un service, saisissez vos repères, et
          recevez immédiatement votre diagnostic. Aucune inscription ne vous sera demandée.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2">
          {services.map((service) => (
            <div
              key={service.nom}
              className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-sm"
            >
              <p className="text-sm font-semibold text-[#f8e7b0]">{service.nom}</p>
              <p className="mt-0.5 text-[11px] text-white/65">{service.detail}</p>
            </div>
          ))}
        </div>

        <Link
          href="/auto-consultation"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c9a227] px-4 py-3 text-sm font-semibold text-[#1e1b4b] shadow-lg shadow-black/20 transition hover:bg-[#d8b23a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d48a] active:scale-[0.99]"
        >
          Démarrer mon Auto-Consultation
          <span aria-hidden>→</span>
        </Link>

        <p className="mt-3 text-[11px] leading-relaxed text-white/55">
          L&apos;Auto-Consultation se limite au diagnostic. Pour une consultation accompagnée et une
          prescription, adressez-vous à un Prêtre Guérisseur Komian ou à un Oracle Tradipraticien
          Professionnel.
        </p>
      </div>
    </section>
  );
}

/* Porte d'entrée du praticien, volontairement secondaire sur l'écran. */
export function PraticienEntree({ children }: { children: React.ReactNode }) {
  return (
    <section id="entree-praticien" aria-label="Espace praticien" className="mt-6">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-[#eee9df]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9ca3af]">
          Espace praticien
        </span>
        <span className="h-px flex-1 bg-[#eee9df]" />
      </div>
      <div className="mt-4 rounded-xl border border-[#eee9df] bg-[#faf8f3] p-4 sm:p-5">
        <p className="mb-4 text-center text-xs leading-relaxed text-[#6b7280]">
          Prêtre Guérisseur Komian, Oracle Tradipraticien Professionnel (compte Oracle) ou
          Administrateur : connectez-vous pour retrouver vos clients, vos dossiers et vos
          prescriptions.
        </p>
        {children}
      </div>
    </section>
  );
}
