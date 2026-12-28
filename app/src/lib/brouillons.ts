"use client";

/* Brouillons de consultation : chaque formulaire sauvegarde ses saisies dans le
 * navigateur (localStorage) au fil de la saisie et les restaure à l'ouverture
 * — une actualisation, un changement d'onglet ou une coupure ne perd plus
 * l'examen en cours. Le brouillon s'efface dès que la consultation est rendue
 * (ou depuis le bandeau « Tout effacer »). Clé : oraclek:brouillon:<formulaire>:<champ>. */

import { useCallback, useEffect, useRef, useState } from "react";

const PREFIXE = "oraclek:brouillon:";

export function cleBrouillon(form: string, nom: string): string {
  return `${PREFIXE}${form}:${nom}`;
}

/** Un état qui se souvient : valeur initiale au premier rendu (identique côté
 * serveur), restauration du brouillon après hydratation, sauvegarde à chaque
 * changement. */
export function useBrouillon<T>(
  form: string,
  nom: string,
  initial: T | (() => T),
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [valeur, setValeur] = useState<T>(initial);
  const miroir = useRef<T>(valeur);
  miroir.current = valeur;
  const cle = cleBrouillon(form, nom);

  /* Restoration après hydratation (jamais au premier rendu : le serveur ne
     connaît pas localStorage). */
  useEffect(() => {
    try {
      const brut = window.localStorage.getItem(cle);
      if (brut !== null) setValeur(JSON.parse(brut) as T);
    } catch {
      /* stockage indisponible : saisie sans brouillon */
    }
  }, [cle]);

  const set = useCallback<React.Dispatch<React.SetStateAction<T>>>(
    (action) => {
      const prochain =
        typeof action === "function" ? (action as (courant: T) => T)(miroir.current) : action;
      miroir.current = prochain;
      try {
        window.localStorage.setItem(cle, JSON.stringify(prochain));
      } catch {
        /* quota dépassé ou navigation privée : on continue sans sauvegarde */
      }
      setValeur(prochain);
    },
    [cle],
  );

  return [valeur, set];
}

/** True quand au moins un champ sauvegardé existe pour ce formulaire. */
export function useBrouillonActif(form: string): boolean {
  const [actif, setActif] = useState(false);
  useEffect(() => {
    setActif(Object.keys(window.localStorage).some((cle) => cle.startsWith(`${PREFIXE}${form}:`)));
  }, [form]);
  return actif;
}

/** Efface le brouillon d'un formulaire (après rendu de la consultation ou sur
 * demande explicite). */
export function effacerBrouillon(form: string): void {
  try {
    const prefixe = `${PREFIXE}${form}:`;
    for (const cle of Object.keys(window.localStorage)) {
      if (cle.startsWith(prefixe)) window.localStorage.removeItem(cle);
    }
  } catch {
    /* stockage indisponible */
  }
}
