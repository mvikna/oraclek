"use client";

import { buttonVariants } from "@/components/ui/button";

export type ClientOption = {
  id: number;
  name: string;
  code: string;
  /** Naissance consignée sur la fiche : extraite telle quelle dans les formulaires. */
  birth_date: string | null;
  birth_time: string | null;
  age_range: string | null;
};

/** Lien stylé « secondaire » réutilisé par les formulaires de consultation. */
export function buttonVariantsLink() {
  return buttonVariants("ghost");
}
