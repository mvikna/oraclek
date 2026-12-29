"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { DateNaissanceField } from "@/components/ui/date-naissance";
import { HorlogeField } from "@/components/ui/horloge";
import { AGE_RANGES, LOCATIONS } from "@/lib/constants";
import { PictoAge, PictoFemme, PictoGenreIndetermine, PictoHomme } from "@/lib/pictos";
import { createClientAction, updateClientAction, type ClientState } from "./actions";

export type ClientFormValue = {
  id?: number;
  name: string;
  age_range: string | null;
  sex: string | null;
  contact: string | null;
  location: string | null;
  notes: string | null;
  birth_date?: string | null;
  birth_time?: string | null;
};

const SEX_OPTIONS = [
  { value: "Féminin", Picto: PictoFemme },
  { value: "Masculin", Picto: PictoHomme },
];

/*
 * Correction tactile : sur certains navigateurs mobiles, un appui sur l'image
 * à l'intérieur d'un label n'active pas le bouton radio caché. Les enfants sont
 * en pointer-events-none (l'appui atterrit toujours sur le label) et un onClick
 * de secours déclenche aussi la sélection (idempotent).
 */
function RadioCard({
  checked,
  onPick,
  children,
  caption,
}: {
  checked: boolean;
  onPick: () => void;
  children: React.ReactNode;
  caption: string;
}) {
  function handleCardClick(event: React.MouseEvent<HTMLLabelElement>) {
    if ((event.target as HTMLElement).tagName === "INPUT") return;
    onPick();
  }
  return (
    <label
      onClick={handleCardClick}
      className={`relative flex min-h-[104px] flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-3 py-3 text-center transition ${
        checked
          ? "border-[#c9a227] bg-[#fffaf0] ring-2 ring-[#c9a227]/30"
          : "border-[#d6d3c9] bg-white hover:bg-[#f5f2e9]"
      }`}
    >
      <span className="pointer-events-none flex flex-col items-center gap-1">{children}</span>
      <span className="pointer-events-none text-xs font-medium text-[#1f2937]">{caption}</span>
      <span
        aria-hidden
        className={`pointer-events-none absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full ${
          checked
            ? "bg-[#469d63] text-white"
            : "border border-[#d6d3c9] bg-white text-transparent"
        }`}
      >
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
    </label>
  );
}

/* La tranche d'âge est déduite de la date de naissance ; elle reste modifiable. */
function trancheFromBirthDate(iso: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const birth = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const month = now.getMonth() - birth.getMonth();
  if (month < 0 || (month === 0 && now.getDate() < birth.getDate())) age -= 1;
  if (age < 0 || age > 130) return null;
  if (age >= 80) return "80 ans et plus";
  const lower = Math.floor(age / 10) * 10;
  return `${lower}\u2013${lower + 9}`;
}

export function ClientForm({ client }: { client?: ClientFormValue }) {
  const action = client
    ? (prev: ClientState, formData: FormData) => updateClientAction(client.id as number, prev, formData)
    : createClientAction;
  const [state, formAction, pending] = useActionState<ClientState, FormData>(action, {});
  const [sex, setSex] = useState(client?.sex ?? "");
  const [ageRange, setAgeRange] = useState(client?.age_range ?? "Non renseigné");
  const [birthDate, setBirthDate] = useState(client?.birth_date ?? "");
  const [birthTime, setBirthTime] = useState(client?.birth_time ?? "");

  function handleBirthDateChange(value: string) {
    setBirthDate(value);
    const tranche = trancheFromBirthDate(value);
    if (tranche) setAgeRange(tranche);
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-sm text-[#991b1b]">
          {state.error}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="name">Nom et prénoms</Label>
          <Input
            id="name"
            name="name"
            required
            minLength={2}
            defaultValue={client?.name ?? ""}
            placeholder="Nom complet"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Genre</Label>
          <div className="flex gap-2">
            <RadioCard
              checked={sex === ""}
              onPick={() => setSex("")}
              caption="Non renseigné"
            >
              <input
                type="radio"
                name="sex"
                value=""
                checked={sex === ""}
                onChange={() => setSex("")}
                className="sr-only"
              />
              <PictoGenreIndetermine size={88} />
            </RadioCard>
            {SEX_OPTIONS.map((option) => {
              const checked = sex === option.value;
              return (
                <RadioCard
                  key={option.value}
                  checked={checked}
                  onPick={() => setSex(option.value)}
                  caption={option.value}
                >
                  <input
                    type="radio"
                    name="sex"
                    value={option.value}
                    checked={checked}
                    onChange={() => setSex(option.value)}
                    className="sr-only"
                  />
                  <option.Picto size={88} />
                </RadioCard>
              );
            })}
          </div>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Tranche d&apos;âge</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {AGE_RANGES.map((range) => (
              <RadioCard
                key={range}
                checked={ageRange === range}
                onPick={() => setAgeRange(range)}
                caption={range}
              >
                <input
                  type="radio"
                  name="ageRange"
                  value={range}
                  checked={ageRange === range}
                  onChange={() => setAgeRange(range)}
                  className="sr-only"
                />
                <PictoAge range={range} size={72} />
              </RadioCard>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Date de naissance *</Label>
          <DateNaissanceField
            name="birthDate"
            value={birthDate}
            onChange={handleBirthDateChange}
            required
          />
          <p className="text-xs text-[#6b7280]">
            Obligatoire : elle fixe le décan de naissance en Stellométrie et déduit la tranche d&apos;âge.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label>Heure de naissance</Label>
          <HorlogeField name="birthTime" value={birthTime} onChange={setBirthTime} />
          <p className="text-xs text-[#6b7280]">Facultative : elle affine la lecture pour les oracles qui l&apos;emploient.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact">Téléphone / contact</Label>
          <Input id="contact" name="contact" defaultValue={client?.contact ?? ""} placeholder="Contact facultatif" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Localité</Label>
          <Input id="location" name="location" list="locations" defaultValue={client?.location ?? ""} placeholder="Ville ou localité" />
          <datalist id="locations">
            {LOCATIONS.map((location) => (
              <option key={location} value={location} />
            ))}
          </datalist>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notes administratives</Label>
          <Textarea id="notes" name="notes" defaultValue={client?.notes ?? ""} placeholder="Informations utiles au suivi du client" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : client ? "Enregistrer les modifications" : "Enregistrer le client"}
        </Button>
        <Link href={client ? `/clients/${client.id}` : "/clients"} className="inline-flex items-center rounded-lg border border-[#d6d3c9] bg-white px-4 py-2 text-sm font-semibold text-[#1e1b4b] hover:bg-[#f5f2e9]">
          Annuler
        </Link>
      </div>
    </form>
  );
}
