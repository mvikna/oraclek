/* Données de la prescription Médicométrie partagées côté serveur et client :
 * types de la fiche sérialisée, enrichissement par les monographies, et
 * segmentation de la prescription archivée (fiches structurées conservées
 * dans la colonne « result » de la consultation). */

import { MED_INGREDIENTS } from "./engines/medicometrie";
import { MED_MONOGRAPHIES } from "./engines/medicometrie-monographies";
import { MED_MONOGRAPHIES_PRO, type MedMonographiePro } from "./engines/medicometrie-monographies-pro";
import type { MedFiche } from "./engines/medicometrie-fiches";

export type MedMonographieJson = {
  nom: string;
  kemit: string;
  latin: string;
  nature: string;
  description: string;
  proprietes: string[];
  roleTypique: string;
  preparation: string;
  conservation: string;
  precautions: string;
  pharaonique: boolean;
  attestation: string;
  /** Volet professionnel : identification de la matière, principes connus,
   * usage traditionnel africain et surveillance clinique. */
  pro: MedMonographiePro | null;
};

/** Monographies professionnelles d'une consultation archivée : chaque fiche
 * sérialisée embarque le volet `pro` de ses éléments (le JSON de la colonne
 * « result » le conserve tel quel). */
export function monographiesProDeFiches(fiches: MedFicheJson[]): MedMonographiePro[] {
  const vues = new Set<string>();
  const pros: MedMonographiePro[] = [];
  for (const fiche of fiches) {
    for (const el of fiche.elements ?? []) {
      const pro = el.monographie?.pro ?? MED_MONOGRAPHIES_PRO[el.key];
      if (pro && !vues.has(pro.key)) {
        vues.add(pro.key);
        pros.push(pro);
      }
    }
  }
  return pros;
}

export type MedFicheElementJson = {
  key: string;
  nom: string;
  kemit: string;
  role: string;
  quantite: string;
  note: string;
  groupe: string;
  picto: string;
  monographie: MedMonographieJson | null;
};

export type MedPriseJson = {
  voie: string;
  dose: string;
  frequence: string;
  moment: string;
  remarque: string;
  duree: string;
};

export type MedFicheJson = {
  code: string;
  indication: string;
  source: string;
  composition: string;
  elements?: MedFicheElementJson[];
  modeComposition?: string[];
  modePrise?: MedPriseJson;
  preparation: string;
  administration: string;
  duree: string;
  precautions: string;
  ingredients?: string[];
};

/** Enrichit une fiche du formulaire thérapeutique : nom kémite, picto et
 * monographie complète embarquée pour chaque élément retenu. */
export function ficheJsonDe(fiche: MedFiche): MedFicheJson {
  const elementJson = (element: MedFiche["elements"][number]): MedFicheElementJson => {
    const def = MED_INGREDIENTS[element.key];
    const mono = MED_MONOGRAPHIES[element.key] ?? null;
    const kemit = def ? (def.label.match(/\(([^)]+)\)$/)?.[1] ?? "") : "";
    return {
      key: element.key,
      nom: element.nom,
      kemit,
      role: element.role,
      quantite: element.quantite,
      note: element.note,
      groupe: element.groupe ?? "",
      picto: def?.picto ?? "",
      monographie: mono
        ? {
            nom: mono.nom,
            kemit: mono.kemit ?? "",
            latin: mono.latin ?? "",
            nature: mono.nature,
            description: mono.description,
            proprietes: mono.proprietes,
            roleTypique: mono.roleTypique,
            preparation: mono.preparation,
            conservation: mono.conservation,
            precautions: mono.precautions,
            pharaonique: mono.pharaonique,
            attestation: mono.attestation ?? "",
            pro: MED_MONOGRAPHIES_PRO[element.key] ?? null,
          }
        : null,
    };
  };
  return {
    code: fiche.code,
    indication: fiche.indication,
    source: fiche.source,
    composition: fiche.composition,
    elements: fiche.elements.map(elementJson),
    modeComposition: fiche.modeComposition,
    modePrise: {
      voie: fiche.modePrise.voie,
      dose: fiche.modePrise.dose,
      frequence: fiche.modePrise.frequence,
      moment: fiche.modePrise.moment ?? "",
      remarque: fiche.modePrise.remarque ?? "",
      duree: fiche.modePrise.duree,
    },
    preparation: fiche.preparation,
    administration: fiche.administration,
    duree: fiche.duree,
    precautions: fiche.precautions ?? "",
  };
}

/** Reconstruit une fiche sérialisée (lecture archivée) depuis un JSON libre. */
export function ficheJsonDeData(data: unknown): MedFicheJson | null {
  if (!data || typeof data !== "object") return null;
  const fiche = data as Partial<MedFicheJson>;
  if (!fiche.code) return null;
  return {
    code: fiche.code,
    indication: fiche.indication ?? "",
    source: fiche.source ?? "",
    composition: fiche.composition ?? "",
    elements: Array.isArray(fiche.elements) ? (fiche.elements as MedFicheElementJson[]) : [],
    modeComposition: Array.isArray(fiche.modeComposition) ? fiche.modeComposition : [],
    modePrise: fiche.modePrise ?? undefined,
    preparation: fiche.preparation ?? "",
    administration: fiche.administration ?? "",
    duree: fiche.duree ?? "",
    precautions: fiche.precautions ?? "",
  };
}

/** Monographie complète d'un élément d'une fiche archivée : le JSON conservé
 * passe tel quel ; les fiches antérieures au volet pro le relisent depuis
 * MED_MONOGRAPHIES et MED_MONOGRAPHIES_PRO. */
export function monographieDeElement(el: MedFicheElementJson): MedMonographieJson {
  const mono = MED_MONOGRAPHIES[el.key];
  if (mono) {
    return {
      nom: mono.nom,
      kemit: mono.kemit ?? "",
      latin: mono.latin ?? "",
      nature: mono.nature,
      description: mono.description,
      proprietes: mono.proprietes,
      roleTypique: mono.roleTypique,
      preparation: mono.preparation,
      conservation: mono.conservation,
      precautions: mono.precautions,
      pharaonique: mono.pharaonique,
      attestation: mono.attestation ?? "",
      pro: el.monographie?.pro ?? MED_MONOGRAPHIES_PRO[el.key] ?? null,
    };
  }
  return (
    el.monographie ?? {
      nom: el.nom,
      kemit: "",
      latin: "",
      nature: "",
      description: el.note,
      proprietes: [],
      roleTypique: el.role,
      preparation: "",
      conservation: "",
      precautions: "",
      pharaonique: false,
      attestation: "",
      pro: null,
    }
  );
}

/** Fiches conservées avec une consultation (colonne « result », JSON). */
export function fichesDeResult(result: string | null | undefined): MedFicheJson[] {
  if (!result) return [];
  try {
    const data = JSON.parse(result) as { fiches?: unknown };
    if (!Array.isArray(data.fiches)) return [];
    return data.fiches
      .map((fiche) => ficheJsonDeData(fiche))
      .filter((fiche): fiche is MedFicheJson => Boolean(fiche));
  } catch {
    return [];
  }
}

/* Segmente la prescription texte archivée quand les fiches structurées sont
 * conservées : la partie « Aspect physique — … » est retirée (les fiches la
 * portent déjà), la suite se lit après elle (complément ciblé, posologie,
 * gestes, abstentions, verdicts) et le volet rituel se détache. */
const MARQUEURS_SUITE = [
  "Complément ciblé du remède — ",
  "Posologie ajustée — ",
  "Traitements propres ",
  "Geste pour ",
  "Abstention pour ",
  "Verdict défavorable pour ",
];

export function prescriptionSegmentee(texte: string): { suite: string; rituel: string } {
  const rituelIdx = texte.indexOf("Le rite — ");
  const tete = rituelIdx === -1 ? texte : texte.slice(0, rituelIdx);
  const rituel =
    rituelIdx === -1 ? "" : texte.slice(rituelIdx + "Le rite — ".length).trim();
  const physiqueIdx = tete.indexOf("Ce qu'il faut faire — ");
  if (physiqueIdx === -1) return { suite: tete.trim(), rituel };
  let fin = tete.length;
  for (const marqueur of MARQUEURS_SUITE) {
    const i = tete.indexOf(marqueur, physiqueIdx + 1);
    if (i !== -1 && i < fin) fin = i;
  }
  const avant = tete.slice(0, physiqueIdx).trim();
  const apres = tete.slice(fin).trim();
  return { suite: [avant, apres].filter(Boolean).join(" "), rituel };
}
