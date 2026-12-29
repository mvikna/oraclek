"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { setupAction, type SetupState } from "./actions";

export function SetupForm() {
  const [state, formAction, pending] = useActionState<SetupState, FormData>(setupAction, {});
  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm text-[#991b1b]">
          {state.error}
        </div>
      ) : null}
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
          autoComplete="new-password"
          required
          minLength={12}
        />
        <p className="text-xs text-[#6b7280]">Au moins 12 caractères.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirm">Confirmer le mot de passe</Label>
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={12} />
      </div>
      <p className="text-xs leading-relaxed text-[#6b7280]">
        Ce premier compte est le compte <strong>Administrateur</strong> : il pourra ensuite créer
        les comptes Oracle et Administrateur depuis « Administration → Comptes ».
      </p>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Création…" : "Créer le compte Administrateur"}
      </Button>
    </form>
  );
}
