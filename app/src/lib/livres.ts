/* Les livres de la Collection Kamitométrie (Maison de Vie IKNA) — vendus sur la
 * boutique Lulu de l'auteur. L'application renvoie vers la boutique ; elle ne
 * gère ni le paiement ni la livraison. Les couvertures (public/img/livres) sont
 * les pages de garde officielles des volumes publiés (Édition IKNA). */

export type Livre = {
  key: string;
  titre: string;
  sousTitre: string;
  auteur: string;
  /** Activité de l'application correspondante : clef de la Formation et
   * clef du module de consultation (astromancie, oniromancie…). */
  activite: "stellometrie" | "onirometrie" | "archimetrie" | "medicometrie";
  module: "astromancie" | "oniromancie" | "archimetrie" | "medicometrie";
  couverture: string;
  auSommaire: string[];
  lulu: string;
  format: string;
};

export const LIVRES: Livre[] = [
  {
    key: "stellometrie",
    titre: "Stellométrie",
    sousTitre: "L’Astrologie Astronomique Animiste — l’oracle des 36 décans",
    auteur: "Prof. Achiepo Yapó",
    activite: "stellometrie",
    module: "astromancie",
    couverture: "/img/livres/stellometrie.jpg",
    auSommaire: [
      "Le calendrier pharaonique et les trente-six décans",
      "Le triplet du ciel (décan, phase lunaire, statut du jour) et l’indice I(j)",
      "La consultation stellaire et le choix du moment",
    ],
    lulu: "https://www.lulu.com/fr/shop/achiepo-yapo/stellom%C3%A9trie/paperback/product-w466pee.html",
    format: "Broché · Collection Kamitométrie · 2026",
  },
  {
    key: "onirometrie",
    titre: "Onirométrie",
    sousTitre: "L’Oniromancie Scientifique Animiste — le songe comme signe",
    auteur: "Prof. Achiepo Yapó",
    activite: "onirometrie",
    module: "oniromancie",
    couverture: "/img/livres/onirometrie.jpg",
    auSommaire: [
      "Le songe comme signe et les trois classes (message, écho, cauchemar)",
      "Le carnet, la méthode en quatre étapes et l’indice d’orientation I = (F − D)/T",
      "Incubation, annulation et protection",
    ],
    lulu: "https://www.lulu.com/shop/achiepo-yapo/onirom%C3%A9trie/paperback/product-zmjjpye.html",
    format: "Broché · Collection Kamitométrie · 2026",
  },
  {
    key: "archimetrie",
    titre: "Archimétrie",
    sousTitre: "L’Architecture Cosmologique Animiste — mesures, tracé, stabilité",
    auteur: "Prof. Achiepo Yapó",
    activite: "archimetrie",
    module: "archimetrie",
    couverture: "/img/livres/archimetrie.jpg",
    auSommaire: [
      "Les fondements mathématiques : cordeau, arpentage de Héron, pentes, nombre d’or",
      "Les mesures et l’orientation : coudée royale, seked, rite de fondation",
      "Les calculs de chantier : volumes, matériaux, main-d’œuvre, stabilité",
    ],
    lulu: "https://www.lulu.com/shop/achiepo-yapo/archim%C3%A9trie/paperback/product-p688pne.html",
    format: "Broché · Collection Kamitométrie · 2026",
  },
  {
    key: "medicometrie",
    titre: "Médicométrie",
    sousTitre: "La Médecine Cosmologique Animiste — examen, triple verdict, formulaire",
    auteur: "Prof. Achiepo Yapó",
    activite: "medicometrie",
    module: "medicometrie",
    couverture: "/img/livres/medicometrie.jpg",
    auSommaire: [
      "L’examen en cinq temps, la table des cas et le triple verdict",
      "Plaies, fractures, chirurgie, spécialités de la tête aux pieds",
      "La pharmacopée, les recettes, la posologie et l’Héka",
    ],
    lulu: "https://www.lulu.com/shop/achiepo-yapo/m%C3%A9dicom%C3%A9trie/paperback/product-m2rrp94.html",
    format: "Broché · Collection Kamitométrie · 2026",
  },
];

/* Le manuel de base, qui intègre les quatre activités en une seule chaîne.
 * ISBN en cours d’attribution : pas encore de lien d’achat. */
export const MANUEL_DE_BASE = {
  titre: "Pratique Oraculaire Kémite",
  sousTitre: "Le Manuel de Base des Prêtres Animistes",
  auteur: "Prof. Achiepo Yapó",
  note: "Édition 2026 — ISBN en cours d’attribution sur Lulu. Il intègre les quatre activités en une seule chaîne : les fondements, la Stellométrie, l’Onirométrie, l’Archimétrie, la Médicométrie, la pharmacopée et la transmission.",
};

export function livrePourActivite(cle: string): Livre | null {
  return LIVRES.find((livre) => livre.activite === cle || livre.module === cle) ?? null;
}
