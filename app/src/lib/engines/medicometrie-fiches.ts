/* Formulaire thérapeutique opérationnel — Médicométrie, chapitre 26,
 * enrichi des formules documentées dans les chapitres de spécialités (7 à 21).
 * Règle de prescription : le remède le plus efficace, pas une liste d'ingrédients —
 * chaque fiche retient ses éléments (avec leur rôle et leur raison), son mode de
 * composition pas à pas et son mode de prise explicite (voie, dose, fréquence,
 * durée). Chaque élément renvoie à sa fiche-matière complète
 * (MED_MONOGRAPHIES, medicometrie-monographies.ts).
 * Les quantités sont converties en unités contemporaines (millilitres),
 * l'unité pharaonique d'origine restant entre parenthèses :
 * 1 hin ≈ 450 mL et 1 ro = 1/32 hin ≈ 14 mL.
 * Les textes `composition`, `preparation`, `administration` et `duree`
 * (lecture en langage, PDF, fiches archivées) sont dérivés des éléments
 * structurés — ils ne se divisent jamais d'eux-mêmes. */

export type MedFicheElement = {
  /** Clef de l'ingrédient (MED_INGREDIENTS, MED_MONOGRAPHIES). */
  key: string;
  /** Nom court tel qu'il se lit dans la composition (« Jus de grenade »). */
  nom: string;
  /** Rôle dans le remède : Principe actif, Co-actif, Véhicule, Conservateur, Adjuvant, Correctif. */
  role: string;
  /** Quantité retenue, en mL avec l'unité pharaonique entre parenthèses. */
  quantite: string;
  /** Pourquoi cet élément est retenu dans CE remède (une clause). */
  note: string;
  /** Groupe de la composition quand la fiche porte deux préparations (crise/fond, pommade/bain…). */
  groupe?: string;
};

export type MedPrise = {
  /** Voie et forme : Boire, Cataplasme, Mèche de lin, Gouttes, Gargariser… */
  voie: string;
  /** Dose par prise. */
  dose: string;
  /** Fréquence des prises. */
  frequence: string;
  /** Moment ou pose de la prise (à jeun, au coucher, tête penchée en avant…). */
  moment?: string;
  /** Remarque de prise : garde-fou, ajustement, mesure d'accompagnement. */
  remarque?: string;
  /** Durée totale du traitement. */
  duree: string;
};

export type MedFiche = {
  code: string;
  indication: string;
  source: string;
  /** Éléments retenus — le remède le plus efficace, chacun avec sa raison. */
  elements: MedFicheElement[];
  /** Mode de composition, pas à pas. */
  modeComposition: string[];
  /** Mode de prise explicite. */
  modePrise: MedPrise;
  /* Textes dérivés (langage du scribe) — ne pas saisir à la main. */
  composition: string;
  preparation: string;
  administration: string;
  duree: string;
  precautions?: string;
};

type MedFicheBrute = Omit<MedFiche, "composition" | "preparation" | "administration" | "duree">;

const FICHES_BRUTES: Record<string, MedFicheBrute> = {
  "F-001": {
    code: "F-001",
    indication: "Céphalée, migraine",
    source: "Ebers 625–640",
    elements: [
      { key: "menthe", nom: "Menthe", role: "Principe actif", quantite: "28 mL (2 ro)", note: "Le froid de la menthe éteint la douleur de la tempe." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "42 mL (3 ro)", note: "La résine antalgique et purificatrice du cataplasme." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Tient la pâte, protège et soigne la peau." },
      { key: "moringa", nom: "Huile de moringa", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Huile fine qui détend la pâte et lisse la pose." },
    ],
    modeComposition: [
      "Broyer l'encens au mortier jusqu'à poudre fine.",
      "Mélanger la poudre au miel, puis détendre à l'huile de moringa tiède.",
      "Ajouter la menthe broyée en dernier pour garder son froid.",
    ],
    modePrise: {
      voie: "Cataplasme sur le front et les tempes",
      dose: "Toute la pâte préparée, posée sur un lin fin",
      frequence: "2 fois par jour",
      duree: "3 à 4 jours",
      remarque: "Retirer le cataplasme si la peau chauffe.",
    },
    precautions: "Cataplasme : ne pas poser sur une plaie du cuir chevelu ; menthe : arrêter si la peau rougit. Céphalée brutale « en coup de tonnerre », raideur de nuque, fièvre et vomissements, ou céphalée avec trouble de la vue et de la parole : URGENCE-PRATICIEN (hémorragie, méningite, hypertension). Céphalée qui revient avec la règle ou au réveil : reprendre l'examen.",
  },
  "F-002": {
    code: "F-002",
    indication: "Douleur ostéoarticulaire",
    source: "Ebers 385 ; Smith 42",
    elements: [
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte la chaleur et amollit l'articulation." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "56 mL (4 ro)", note: "Antalgique et antiseptique de la résine." },
      { key: "myrrhe", nom: "Myrrhe", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Assèche l'inflammation de l'articulation." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Tient l'onguent et adoucit la peau." },
      { key: "cire", nom: "Cire d'abeille", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Donne le corps ferme de l'onguent." },
    ],
    modeComposition: [
      "Fondre la cire dans l'huile de ricin chauffée, hors du feu dès la fonte.",
      "Broyer l'encens et la myrrhe, les mélanger au miel.",
      "Incorporer les poudres à l'huile tiède jusqu'à onguent lisse.",
    ],
    modePrise: {
      voie: "Massage de l'articulation",
      dose: "Une noix d'onguent par massage",
      frequence: "Matin et soir",
      duree: "14 jours",
      remarque: "Un lin chaud posé après le massage prolonge la chaleur.",
    },
    precautions: "Ne jamais masser une articulation rouge, chaude et gonflée (arthrite aiguë, infection) ni un mollet dur et douloureux (phlébite) — renvoyer. Traumatisme avec déformation ou impotence : radiographie. Peau lésée : pas de massage.",
  },
  "F-003": {
    code: "F-003",
    indication: "Douleur neuropathique",
    source: "Ebers 690",
    elements: [
      { key: "saule", nom: "Jus de feuilles de saule", role: "Principe actif", quantite: "56 mL (1/8 hin)", note: "La salicine du saule éteint la douleur de trajet." },
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Porte le jus et glisse le massage." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Résine purificatrice du massage." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Tient le mélange et nourrit la peau." },
    ],
    modeComposition: [
      "Presser les feuilles de saule pour en tirer le jus.",
      "Mélanger le jus au miel, puis détendre à l'huile de ricin.",
      "Broyer l'encens et l'incorporer en dernier.",
    ],
    modePrise: {
      voie: "Massage doux sur le trajet de la douleur",
      dose: "Quelques gouttes à chaque passage",
      frequence: "3 fois par jour",
      duree: "Selon l'évolution",
      remarque: "Mains propres et peau sèche avant la pose.",
    },
    precautions: "Peau lésée, anesthésiée ou irradiée : pas de massage vigoureux ; douleur avec perte de force progressive, troubles sphinctériens ou fonte musculaire : lésion nerveuse ou médullaire — renvoyer au praticien.",
  },
  "F-004": {
    code: "F-004",
    indication: "Convulsions, épilepsie (traitement de fond)",
    source: "Ebers 645",
    elements: [
      { key: "grenade", nom: "Racine de grenade", role: "Principe actif", quantite: "42 mL (3 ro)", note: "L'écorce racinaire tient les accès." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Purifie la potion pendant sa préparation." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Couvre l'amertume de la racine." },
      { key: "biere", nom: "Bière", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Liquide de décoction et de prise." },
    ],
    modeComposition: [
      "Bouillir la racine de grenade dans la bière 10 minutes.",
      "Filtrer au linge fin.",
      "Ajouter l'encens broyé et le miel hors du feu.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "Matin et soir",
      duree: "7 jours",
      remarque: "Ne jamais interrompre la potion au milieu de la cure.",
    },
    precautions: "Pendant la crise : protéger la tête, éloigner les objets dangereux, ne rien introduire dans la bouche, position latérale de sécurité.",
  },
  "F-005": {
    code: "F-005",
    indication: "Paralysie, troubles du mouvement",
    source: "Ebers 680",
    elements: [
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte le réchauffement des membres endormis." },
      { key: "oignon", nom: "Oignon broyé", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Réchauffe et tire vers dehors." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Purifie et antiseptise le massage." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Tient l'onguent et nourrit la peau." },
      { key: "cire", nom: "Cire d'abeille", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Corps de l'onguent." },
    ],
    modeComposition: [
      "Fondre la cire dans l'huile chaude.",
      "Ajouter l'oignon broyé, puis l'encens et le miel hors du feu.",
    ],
    modePrise: {
      voie: "Massage vigoureux des membres atteints",
      dose: "Assez d'onguent pour couvrir le membre",
      frequence: "Matin et soir",
      duree: "Selon l'évolution",
    },
    precautions: "Rééducation en quatre volets : mobilisation passive quotidienne, bains thermaux avec décoctions de plantes, applications stimulantes (huile de ricin et moutarde), rééducation active.",
  },
  "F-006": {
    code: "F-006",
    indication: "Cœur qui bat trop fort, palpitations",
    source: "Ebers (remèdes cardiaques)",
    elements: [
      { key: "genievre", nom: "Baies de genièvre", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Stimulant doux du cœur qui traîne." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Couvre et tient la potion." },
      { key: "biere", nom: "Bière", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Liquide de décoction et de prise." },
    ],
    modeComposition: [
      "Écraser les baies de genièvre au mortier.",
      "Bouillir dans la bière 5 minutes, filtrer au linge fin.",
      "Mieler hors du feu.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "Matin et soir",
      moment: "Au calme, assis",
      duree: "7 jours",
      remarque: "Repos au calme pendant toute la cure.",
    },
    precautions: "Variantes documentées : battements irréguliers — coriandre, miel et vin (calmant, régulateur) ; cœur fatigué — fenugrec, miel, huile d'olive (tonique, nutritif).",
  },
  "F-007": {
    code: "F-007",
    indication: "Fièvre périodique, paludisme",
    source: "Ebers (accès fébriles)",
    elements: [
      { key: "absinthe", nom: "Absinthe", role: "Principe actif", quantite: "42 mL (3 ro)", note: "L'amer qui fait baisser les accès." },
      { key: "genievre", nom: "Baies de genièvre", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Soutient le corps et lave les humeurs." },
      { key: "ricin", nom: "Huile de ricin", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "La purge qui suit les accès." },
      { key: "encens", nom: "Encens", role: "Adjuvant", quantite: "14 mL (1 ro) par fumigation", note: "Fumigation du soir contre les moustiques." },
    ],
    modeComposition: [
      "Décocter l'absinthe et le genièvre séparément, filtrer.",
      "Réserver l'huile de ricin pour la purge du jour d'accalmie.",
      "Le soir, brûler l'encens sur les charbons pour la fumigation de la chambre.",
    ],
    modePrise: {
      voie: "Boire les décoctions",
      dose: "Une tasse (150 mL) de décoction par prise",
      frequence: "Absinthe le matin à jeun pendant l'accès ; genièvre le soir",
      duree: "Le temps des accès, puis 3 jours",
      remarque: "Purge d'huile de ricin le matin d'un jour sans fièvre ; dormir sous la fumigation.",
    },
    precautions: "En zone d'endémie, tout accès fébrile suppose un test rapide de paludisme ; fièvre avec trouble de la conscience, convulsions, urine noire, ictère ou hémorragie : paludisme grave — URGENCE. Absinthe : adulte seulement, jamais pendant grossesse et allaitement, deux semaines au plus. Purge de ricin : jamais chez la femme enceinte ni le jeune enfant.",
  },
  "F-010": {
    code: "F-010",
    indication: "Plaie simple",
    source: "Smith 1–10 ; Ebers",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique et cicatrisant du pansement." },
      { key: "graisse", nom: "Graisse de bœuf", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Corps de la pâte qui protège la plaie." },
      { key: "farine_orge", nom: "Farine d'orge", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Absorbe et tient la pâte." },
    ],
    modeComposition: [
      "Mélanger la farine à la graisse fondue tiède.",
      "Ajouter le miel et travailler en pâte homogène.",
    ],
    modePrise: {
      voie: "Poser sur la plaie",
      dose: "Une couche fine, recouverte de lin",
      frequence: "1 fois par jour",
      duree: "Jusqu'à cicatrisation (3 à 7 jours)",
      remarque: "Nettoyer à l'eau bouillie refroidie avant chaque pansement.",
    },
    precautions: "Nettoyer à l'eau bouillie refroidie avant chaque pansement ; plaie profonde, puncture, morsure, bords excoriés ou signes d'infection (rougeur qui s'étend, pus, fièvre, douleur croissante) : renvoyer. Vérifier la vaccination antitétanique.",
  },
  "F-011": {
    code: "F-011",
    indication: "Plaie infectée, suppuration",
    source: "Ebers 204",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique majeur de la plaie qui puise." },
      { key: "resine", nom: "Résine de térébinthe", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Film antiseptique qui isole la suppuration." },
      { key: "myrrhe", nom: "Myrrhe", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Assèche la suppuration." },
      { key: "graisse", nom: "Graisse de bœuf", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Corps du pansement." },
      { key: "farine_orge", nom: "Farine d'orge", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Épaissit et retient la pâte." },
    ],
    modeComposition: [
      "Chauffer doucement la graisse et la résine jusqu'à coulée.",
      "Ajouter la myrrhe broyée et le miel hors du feu.",
      "Incorporer la farine pour épaissir la pâte.",
    ],
    modePrise: {
      voie: "Pansement sur la plaie nettoyée",
      dose: "Une couche épaisse, couverte de lin",
      frequence: "1 fois par jour",
      duree: "7 jours",
      remarque: "Rougeur qui grandit autour de la plaie, fièvre : praticien.",
    },
    precautions: "Plaie qui s'étend, fièvre, ganglions douloureux, douleur disproportionnée ou odeur fétide : infection profonde (abcès, fasciite, gangrène) — URGENCE ; le pansement miellé ne remplace pas le débridement d'une plaie nécrotique. Diabétique : réévaluer à chaque pansement.",
  },
  "F-012": {
    code: "F-012",
    indication: "Brûlure thermique ou solaire",
    source: "Ebers ; Hearst",
    elements: [
      { key: "aloe", nom: "Gel d'aloès", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Le gel frais qui couvre et apaise la brûlure." },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique et film humide de la peau brûlée." },
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Amollit et étale la lotion." },
    ],
    modeComposition: [
      "Recueillir le gel d'aloès à froid, sans le chauffer.",
      "Mélanger au miel, puis détendre à l'huile de ricin.",
    ],
    modePrise: {
      voie: "Appliquer sans couvrir",
      dose: "Une couche fine sur la brûlure",
      frequence: "3 fois par jour",
      duree: "Jusqu'à cicatrisation",
      remarque: "Ne jamais percer la cloque ; brûlure étendue : praticien.",
    },
    precautions: "Brûlure étendue (plus de la paume du patient), profonde (blanche, insensible), du visage, des mains, des organes génitaux ou de l'enfant : URGENCE. Refroidir à l'eau courante quinze minutes avant la pose. Brûlure électrique ou chimique : praticien.",
  },
  "F-013": {
    code: "F-013",
    indication: "Dermatite, eczéma",
    source: "Ebers (inflammations cutanées)",
    elements: [
      { key: "argile", nom: "Argile verte", role: "Principe actif", quantite: "70 mL (5 ro)", note: "Absorbe le suintement et refroidit.", groupe: "Forme aiguë" },
      { key: "eau", nom: "Eau froide", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Détend le cataplasme frais.", groupe: "Forme aiguë" },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Assouplit et protège la peau lésée.", groupe: "Forme aiguë" },
      { key: "ricin", nom: "Huile de ricin", role: "Principe actif", quantite: "56 mL (1/8 hin)", note: "Nourrit la peau sèche de la forme chronique.", groupe: "Forme chronique" },
      { key: "acacia", nom: "Gomme d'acacia", role: "Adjuvant", quantite: "28 mL (2 ro)", note: "Gel protecteur des lésions.", groupe: "Forme chronique" },
      { key: "resine", nom: "Résine de térébinthe", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Film qui protège de la gratture.", groupe: "Forme chronique" },
    ],
    modeComposition: [
      "Forme aiguë : détendre l'argile dans l'eau froide, mieler légèrement.",
      "Forme chronique : dissoudre la gomme d'acacia dans l'huile tiède, ajouter la résine.",
    ],
    modePrise: {
      voie: "Forme aiguë : cataplasme frais ; forme chronique : mélange émollient",
      dose: "Cataplasme épais sur les lésions / couche fine émolliente",
      frequence: "Chaque jour",
      duree: "Selon l'évolution",
      remarque: "Grattage : couper les ongles du malade pour épargner la peau.",
    },
    precautions: "Pas de cataplasme d'argile sur une peau infectée (suintement, pus, croûtes jaunes) ; dermatose avec fièvre, atteinte des muqueuses ou décollement : URGENCE (Lyell, Stevens-Johnson). Eczéma du nourrisson : adapter la posologie ; allergie à la gomme d'acacia ou aux résines : arrêter.",
  },
  "F-014": {
    code: "F-014",
    indication: "Gale, démangeaison (heh)",
    source: "Ebers (remède pour chasser la démangeaison)",
    elements: [
      { key: "soufre", nom: "Soufre broyé", role: "Principe actif", quantite: "28 mL (2 ro)", note: "Tue le parasite de la gale." },
      { key: "graisse", nom: "Graisse animale", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Porte le soufre et amollit les croûtes." },
    ],
    modeComposition: [
      "Broyer le soufre très fin.",
      "Mélanger à la graisse fondue tiède — pommade à un cinquième.",
    ],
    modePrise: {
      voie: "Application sur les zones atteintes après lavage",
      dose: "Une couche fine",
      frequence: "Matin et soir",
      duree: "5 jours",
      remarque: "Laver draps et vêtements au grand chaud le même jour, pour ne pas reprendre le parasite.",
    },
    precautions: "Peau du visage et du nourrisson : pommade plus faible ; gale étendue à tout le corps : praticien. Traiter toute la famille en même temps et laver literie et vêtements à chaud ; démangeaisons qui persistent deux semaines après la seconde application : renvoyer. Soufre : ne pas poser sur les muqueuses.",
  },
  "F-015": {
    code: "F-015",
    indication: "Ulcère cutané, plaie chronique",
    source: "Ebers (ulcères cutanés)",
    elements: [
      { key: "biere", nom: "Bière chaude", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Lavage antiseptique de l'ulcère.", groupe: "Nettoyage" },
      { key: "sel", nom: "Sel marin", role: "Adjuvant", quantite: "14 mL (1 ro)", note: "Resserré et asséché le lavage.", groupe: "Nettoyage" },
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique et force de granulation.", groupe: "Pansement" },
      { key: "resine", nom: "Résine de térébinthe", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Film qui isole l'ulcère nettoyé.", groupe: "Pansement" },
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Amollit les bords et glisse le lin.", groupe: "Pansement" },
    ],
    modeComposition: [
      "Préparer le lavage : sel dissous dans la bière chaude.",
      "Nettoyer l'ulcère, débrider les tissus morts si nécessaire (praticien).",
      "Mélanger miel, résine et huile tièdes pour le pansement, poser sur lin.",
    ],
    modePrise: {
      voie: "Pansement après lavage",
      dose: "Une couche épaisse sur l'ulcère",
      frequence: "Changement quotidien du pansement",
      duree: "Jusqu'à cicatrisation",
      remarque: "Surveiller la granulation : ulcère qui s'enfonce ou suinte noir — praticien.",
    },
    precautions: "Ulcère artériel (pied froid, pouls abolis, douleur nocturne), ulcère avec atteinte de l'os (os visible, son creux à la sonde) ou bord perlé et induré (cancer) : renvoyer. Lavage au sel : solution faible ; ne jamais laisser le sel en dépôt sur la plaie.",
  },
  "F-016": {
    code: "F-016",
    indication: "Envenimation hémotoxique (vipère), saignement",
    source: "Brooklyn (antihémorragique)",
    elements: [
      { key: "acacia", nom: "Gomme d'acacia", role: "Principe actif", quantite: "56 mL (4 ro)", note: "Retient le saignement (antihémorragique)." },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique de la morsure." },
      { key: "natron", nom: "Natron", role: "Adjuvant", quantite: "28 mL (2 ro)", note: "Nettoie et dessèche la morsure." },
      { key: "eau", nom: "Eau", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Dissout le gel de gomme." },
    ],
    modeComposition: [
      "Dissoudre la gomme et le natron dans l'eau.",
      "Ajouter le miel hors du feu.",
    ],
    modePrise: {
      voie: "Appliquer sur la morsure, puis boire le reste",
      dose: "Application locale + boire 112 mL (1/4 hin)",
      frequence: "Une fois",
      duree: "Urgence — praticien",
      remarque: "Immobiliser le membre mordu, ne pas faire saigner, évacuer vers le praticien.",
    },
    precautions: "Conduite d'urgence : immobiliser le membre, ne pas faire saigner, évacuer vers le praticien. Morsure au cou, à la tête ou chez l'enfant, trouble de la conscience, saignements des gencives ou urine noire : envenimation grave — évacuation immédiate. Retirer bagues et bracelets avant le gonflement ; jamais d'alcool ni de garrot.",
  },
  "F-020": {
    code: "F-020",
    indication: "Troubles digestifs, dyspepsie",
    source: "Ebers 1–50",
    elements: [
      { key: "cumin", nom: "Cumin", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Chasse le gaz et la lourdeur de l'estomac." },
      { key: "coriandre", nom: "Coriandre", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Relâche l'estomac nerveux." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Couvre et tient la potion." },
      { key: "biere", nom: "Bière tiède", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte la potion sans heurt." },
    ],
    modeComposition: [
      "Broyer cumin et coriandre.",
      "Infuser les poudres dans la bière tiède 5 minutes.",
      "Mieler hors du feu.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "1 fois après chaque repas",
      duree: "5 jours",
    },
    precautions: "Dyspepsie avec amaigrissement, dysphagie, vomissements répétés, selles noires ou anémie : URGENCE (ulcère, cancer) — endoscopie. Cumin et coriandre : aucune contre-indication aux doses du formulaire.",
  },
  "F-021": {
    code: "F-021",
    indication: "Diarrhée",
    source: "Ebers 55–80",
    elements: [
      { key: "grenade", nom: "Jus de grenade", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Astringent qui retient les selles." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Panse et antiseptise l'intestin." },
      { key: "farine_bled", nom: "Farine de blé", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Épaissit la bouillie de la prise." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Détend la potion." },
    ],
    modeComposition: [
      "Mélanger le jus de grenade au miel.",
      "Détendre à l'eau tiède, épaissir à la farine de blé.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "3 fois par jour",
      duree: "3 jours",
      remarque: "Selles sanglantes ou fièvre : renvoyer au praticien.",
    },
    precautions: "Diarrhée avec sang, fièvre, déshydratation (soif, yeux cernés, pli cutané, urines rares) ou plus de trois jours : réhydrater (sels de réhydratation orale) et renvoyer. Nourrisson : pesée quotidienne ; la potion ne remplace pas la réhydratation.",
  },
  "F-022": {
    code: "F-022",
    indication: "Constipation",
    source: "Ebers 81–100",
    elements: [
      { key: "ricin", nom: "Huile de ricin", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "La purge douce du matin." },
      { key: "miel", nom: "Miel", role: "Correctif", quantite: "56 mL (1/8 hin)", note: "Adoucit la prise de l'huile." },
      { key: "biere", nom: "Bière tiède", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte la purge." },
    ],
    modeComposition: [
      "Mélanger l'huile de ricin au miel.",
      "Détendre dans la bière tiède.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "225 mL (1/2 hin) de potion",
      frequence: "1 fois par jour",
      moment: "À jeun, au lever",
      duree: "2 jours",
      remarque: "Inefficace à 48 heures : ne pas répéter la purge — réévaluer l'examen (occlusion, fécalome, cause médicale).",
    },
    precautions: "Constipation récente avec vomissements, ventre gonflé et dur, ou arrêt des gaz : occlusion — URGENCE. Huile de ricin : jamais chez la femme enceinte, le nourrisson ni le sujet avec douleur abdominale inexpliquée. Ne pas dépasser deux jours.",
  },
  "F-023": {
    code: "F-023",
    indication: "Parasites intestinaux",
    source: "Ebers 101–130",
    elements: [
      { key: "grenade", nom: "Écorce de racine de grenade", role: "Principe actif", quantite: "56 mL (4 ro)", note: "Paralyse les vers sans nuire à l'hôte." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Couvre l'amertume et panse l'intestin." },
      { key: "biere", nom: "Bière", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Liquide de décoction de l'écorce." },
    ],
    modeComposition: [
      "Bouillir l'écorce de racine dans la bière 10 minutes.",
      "Filtrer au linge fin.",
      "Mieler hors du feu.",
    ],
    modePrise: {
      voie: "Boire à jeun",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "1 fois par jour",
      moment: "Le matin",
      duree: "3 jours consécutifs",
      remarque: "Dose enfant = moitié ; purgatif ensuite pour évacuer les vers morts.",
    },
    precautions: "Variantes documentées : absinthe (Artemisia) en décoction, graines de courge écrasées ; purgatif ensuite pour évacuer les vers morts ; prévention : lavage des aliments, éviter l'eau stagnante.",
  },
  "F-024": {
    code: "F-024",
    indication: "Affection du foie",
    source: "Ebers (pour guérir le foie)",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Pansement doux du foie fatigué." },
      { key: "ricin", nom: "Huile de ricin", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Purge légère du premier matin, pour dégager." },
      { key: "biere", nom: "Bière douce", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte le miel en potion douce." },
    ],
    modeComposition: [
      "Mélanger le miel dans la bière douce.",
      "Réserver l'huile de ricin pour la purge du premier matin.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "Matin et soir",
      duree: "7 jours",
      remarque: "Diététique kémite en même temps : pain frais, bière douce, ni gras ni fermenté.",
    },
    precautions: "Ictère, urines noires, selles décolorées, fièvre, confusion ou hémorragie : hépatite, cirrhose ou abcès — URGENCE (test rapide des hépatites). Dans l'affection du foie, faire bouillir la décoction (l'alcool s'évapore) ou substituer l'eau à la bière.",
  },
  "F-025": {
    code: "F-025",
    indication: "Dysenterie (diarrhée sanglante)",
    source: "Ebers (table des affections intestinales)",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique intestinal du pansement." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Assèche et purifie la paroi." },
      { key: "resine", nom: "Résine de térébinthe", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Film qui panse la paroi lésée." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Détend la potion." },
    ],
    modeComposition: [
      "Broyer l'encens et la résine très fin.",
      "Dissoudre les poudres dans l'eau tiède, mieler.",
    ],
    modePrise: {
      voie: "Boire entre les repas",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "3 fois par jour",
      duree: "5 jours",
      remarque: "Ni gras ni fermenté pendant la cure.",
    },
    precautions: "Sang dans les selles avec fièvre, déshydratation (soif, pli cutané, urines rares), selles glairo-sanglantes abondantes ou plus de 48 heures : dysenterie bacillaire ou amibiase — URGENCE, réhydrater (sels de réhydratation orale) et renvoyer. Nourrisson et femme enceinte : renvoyer d'emblée. La potion ne remplace pas la réhydratation.",
  },
  "F-030": {
    code: "F-030",
    indication: "Toux, bronchite",
    source: "Ebers 205–250",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "225 mL (1/2 hin)", note: "Adoucit et couvre la gorge qui tousse." },
      { key: "fenugrec", nom: "Fenugrec", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Émollient de la respiration." },
      { key: "oignon", nom: "Jus d'oignon", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Ouvre et antiseptise les bronches." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Assèche et purifie le sirop." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Détend le sirop." },
    ],
    modeComposition: [
      "Presser l'oignon pour le jus.",
      "Infuser le fenugrec dans l'eau tiède, filtrer.",
      "Mélanger miel, jus d'oignon et encens broyé au filtrat.",
    ],
    modePrise: {
      voie: "Boire à la cuiller",
      dose: "Une cuillerée (28 mL — 2 ro) par prise",
      frequence: "4 fois par jour",
      duree: "7 jours",
    },
    precautions: "Toux avec essoufflement, respiration rapide (30 par minute ou plus), douleur de poitrine, crachats sanglants, fièvre élevée ou cyanose : URGENCE (pneumonie). Nourrisson : tirage, geignement, refus de téter — URGENCE. Toux de plus de trois semaines : rechercher la tuberculose.",
  },
  "F-031": {
    code: "F-031",
    indication: "Congestion nasale, rhinite",
    source: "Ebers 325",
    elements: [
      { key: "menthe", nom: "Menthe", role: "Principe actif", quantite: "70 mL (5 ro)", note: "Ouvre le nez en vapeur fraîche." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Purifie l'air respiré." },
      { key: "eau", nom: "Eau bouillante", role: "Véhicule", quantite: "450 mL (1 hin)", note: "Porte la vapeur." },
    ],
    modeComposition: [
      "Verser l'eau bouillante sur la menthe et l'encens.",
      "Couvrir et laisser infuser 5 minutes.",
    ],
    modePrise: {
      voie: "Inhalation des vapeurs, tête couverte",
      dose: "La jatte entière préparée",
      frequence: "10 minutes, 3 fois par jour",
      duree: "Selon l'évolution",
      remarque: "Yeux fermés, sans approcher la vapeur brûlante du visage.",
    },
    precautions: "Inhalation : eau chaude non bouillante, à distance du visage, jamais sans surveillance chez l'enfant (brûlure). Rhinite avec fièvre élevée, douleur pulsatile du visage, œdème de l'orbite ou trouble de la vue : sinusite compliquée — URGENCE.",
  },
  "F-032": {
    code: "F-032",
    indication: "Respiration difficile (shewet nedjem)",
    source: "Ebers (pour calmer la respiration difficile)",
    elements: [
      { key: "encens", nom: "Encens", role: "Principe actif", quantite: "14 mL (1 ro) par fumigation, sur charbons", note: "Fumigation brève qui ouvre la respiration." },
      { key: "ricin", nom: "Huile de ricin chauffée", role: "Co-actif", quantite: "112 mL (1/4 hin)", note: "Vapeur adoucissante des bronches." },
      { key: "pavot", nom: "Pavot (shepen)", role: "Co-actif", quantite: "14 mL (1 ro)", note: "Une seule cuillerée calmante de la crise dure." },
    ],
    modeComposition: [
      "Poser l'encens sur les charbons pour la fumigation.",
      "Chauffer l'huile de ricin et préparer l'inhalation de vapeur.",
      "En crise dure : une cuillerée de shepen miellé — dose unique.",
    ],
    modePrise: {
      voie: "Inhalations pendant les crises",
      dose: "Fumigation brève + vapeur d'huile chaude",
      frequence: "Pendant les crises",
      duree: "Selon les crises",
      remarque: "Le pavot : dose unique et faible, jamais chez l'enfant.",
    },
    precautions: "Détresse respiratoire (respiration rapide, tirage, lèvres bleues, parole impossible), fièvre élevée avec douleur de poitrine, ou crise qui dure malgré la fumigation : URGENCE-PRATICIEN. Fumigation : pièce aérée, durée brève ; jamais chez l'asthmatique en crise ni le nourrisson. Pavot : une seule prise par crise, jamais chez l'enfant.",
  },
  "F-040": {
    code: "F-040",
    indication: "Infection urinaire, cystite",
    source: "Ebers 250",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique des voies urinaires." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Purifie la potion." },
      { key: "acacia", nom: "Gomme d'acacia", role: "Adjuvant", quantite: "28 mL (2 ro)", note: "Gel doux qui panse la vessie irritée." },
      { key: "biere", nom: "Bière", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte la potion et fait courir l'eau." },
    ],
    modeComposition: [
      "Tiédir la bière.",
      "Dissoudre la gomme d'acacia dans la bière tiède.",
      "Ajouter l'encens broyé et le miel hors du feu.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "Matin et soir",
      duree: "7 jours",
      remarque: "Boire de l'eau entre les prises — ne jamais retenir l'eau.",
    },
    precautions: "Fièvre, douleur lombaire, frissons, vomissements ou urine trouble et fétide : pyélonéphrite — URGENCE. Homme, femme enceinte, enfant : renvoyer. Sang dans les urines ou rétention : pratiquer un examen.",
  },
  "F-041": {
    code: "F-041",
    indication: "Œdèmes, rétention d'eau",
    source: "Berlin 3038",
    elements: [
      { key: "genievre", nom: "Baies de genièvre", role: "Principe actif", quantite: "70 mL (5 ro)", note: "Fait courir l'eau retenue." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Couvre la potion." },
      { key: "biere", nom: "Bière", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Liquide de décoction et de prise." },
    ],
    modeComposition: [
      "Écraser les baies et les bouillir dans la bière 5 minutes.",
      "Filtrer, mieler hors du feu.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "Matin et soir",
      duree: "10 jours",
    },
    precautions: "Œdèmes des deux jambes avec essoufflement, prise de poids rapide, urines rares : insuffisance cardiaque ou rénale — URGENCE. Cure de dix jours au plus ; reins faibles : renvoyer.",
  },
  "F-042": {
    code: "F-042",
    indication: "Sang dans les urines (hématurie)",
    source: "Ebers (remède pour arrêter le sang dans les urines)",
    elements: [
      { key: "acacia", nom: "Feuilles d'acacia broyées", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Pansent les voies urinaires irritées." },
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique des voies." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Assèche et purifie." },
      { key: "ricin", nom: "Huile de ricin", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Assèche et porte le remède." },
      { key: "biere", nom: "Bière chaude", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Liquide d'infusion des feuilles." },
    ],
    modeComposition: [
      "Infuser les feuilles d'acacia broyées dans la bière chaude 5 minutes.",
      "Filtrer, puis ajouter le miel, l'encens broyé et l'huile de ricin hors du feu.",
      "Réserver quelques feuilles broyées pour la compresse tiède.",
    ],
    modePrise: {
      voie: "Boire + compresse tiède de feuilles sur les lombes",
      dose: "112 mL (1/4 hin) par prise ; compresse renouvelée tiède",
      frequence: "Matin et soir",
      duree: "7 jours",
    },
    precautions: "Sang abondant, caillots, fièvre, douleur lombaire ou vomissements : URGENCE-PRATICIEN. Hématurie qui persiste après la cure, ou urines rouges sans douleur après 50 ans : rechercher la bilharziose (test) et une tumeur de la vessie — renvoyer. Grossesse : renvoyer.",
  },
  "F-043": {
    code: "F-043",
    indication: "Reins enflammés (pyélonéphrite)",
    source: "Ebers 258",
    elements: [
      { key: "grenade", nom: "Jus de grenade", role: "Principe actif", quantite: "225 mL (1/2 hin)", note: "Astringent des reins enflammés." },
      { key: "ail", nom: "Ail broyé", role: "Co-actif", quantite: "14 mL (1 ro)", note: "Antiseptique de l'intérieur." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Couvre et panse." },
      { key: "biere", nom: "Bière", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Porte la potion." },
    ],
    modeComposition: [
      "Mélanger le jus de grenade au miel.",
      "Ajouter l'ail broyé puis la bière, filtrer.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "4 fois par jour",
      moment: "Repos allongé au calme après chaque prise",
      duree: "10 jours",
    },
    precautions: "Fièvre élevée avec frissons, confusion, vomissements, douleur lombaire d'un côté ou urine fétide : pyélonéphrite aiguë — URGENCE (antibiothérapie à décider par le praticien). Enfant, femme enceinte, homme, diabétique : renvoyer. Cure de dix jours au plus ; ail cru : brûlure d'estomac — donner au cours du repas.",
  },
  "F-044": {
    code: "F-044",
    indication: "Colique néphrétique, calculs urinaires",
    source: "Ebers 265 et 270",
    elements: [
      { key: "saule", nom: "Feuilles de saule", role: "Principe actif", quantite: "70 mL (5 ro)", note: "Éteint la douleur de la crise.", groupe: "Crise" },
      { key: "pavot", nom: "Pavot", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Calmant de la douleur intenable.", groupe: "Crise" },
      { key: "biere", nom: "Bière chaude", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Liquide d'infusion de la crise.", groupe: "Crise" },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Couvre la potion de crise.", groupe: "Crise" },
      { key: "fenugrec", nom: "Fenugrec", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Adoucit les voies au long cours.", groupe: "Fond" },
      { key: "cumin", nom: "Cumin", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Relâche la crampe des voies.", groupe: "Fond" },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Couvre la potion de fond.", groupe: "Fond" },
      { key: "eau", nom: "Eau", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Liquide de décoction du fond.", groupe: "Fond" },
    ],
    modeComposition: [
      "Crise : infuser les feuilles de saule dans la bière chaude, ajouter pavot et miel.",
      "Fond : bouillir fenugrec et cumin dans l'eau, filtrer, mieler.",
    ],
    modePrise: {
      voie: "Crise : boire d'un trait ; fond : boire en potion",
      dose: "Crise : une tasse entière ; fond : 112 mL (1/4 hin) par prise",
      frequence: "Crise ponctuelle (renouveler si douleur après 2 heures) ; fond matin, midi et soir",
      duree: "Crise ponctuelle ; fond 14 jours",
      remarque: "Boire plus d'un litre d'eau par jour pour laver les voies.",
    },
    precautions: "Le pavot ne dépasse pas trois jours consécutifs (dépression respiratoire à forte dose). Rétention aiguë d'urine : URGENCE-PRATICIEN.",
  },
  "F-045": {
    code: "F-045",
    indication: "Oreille qui coule (otorrhée)",
    source: "Ebers 295 (pansement auriculaire)",
    elements: [
      { key: "myrrhe", nom: "Myrrhe", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Antiseptique de la mèche et du conduit." },
      { key: "moringa", nom: "Huile de moringa", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Huile fine et stable du pansement auriculaire." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Antiseptique doux de la mèche." },
    ],
    modeComposition: [
      "Broyer la myrrhe fin.",
      "Mélanger à l'huile de moringa tiède et au miel.",
    ],
    modePrise: {
      voie: "Mèche de lin imprégnée dans le conduit auditif",
      dose: "Une mèche fine, introduite délicatement",
      frequence: "Mèche renouvelée chaque jour",
      duree: "7 jours",
      remarque: "Ne jamais enfoncer la mèche — s'arrêter à la résistance.",
    },
    precautions: "Suspicion de tympan percé (douleur vive, baisse d'audition, écoulement après un rhume) : pas de mèche huileuse — renvoyer. Fièvre, douleur intense, rougeur derrière l'oreille, vertiges ou paralysie faciale : mastoïdite — URGENCE.",
  },
  "F-046": {
    code: "F-046",
    indication: "Surdité, oreilles bouchées",
    source: "Ebers 308",
    elements: [
      { key: "natron", nom: "Natron", role: "Principe actif", quantite: "14 mL (1 ro)", note: "Détache le cérumen (céruménolytique)." },
      { key: "sel", nom: "Sel marin", role: "Co-actif", quantite: "14 mL (1 ro)", note: "Assèche le conduit." },
      { key: "olive", nom: "Huile d'olive", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Huile douce des gouttes." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Adoucit et tient." },
    ],
    modeComposition: [
      "Tiédir l'huile d'olive.",
      "Dissoudre le natron et le sel, mieler hors du feu.",
    ],
    modePrise: {
      voie: "Gouttes dans chaque oreille",
      dose: "3 gouttes tièdes par oreille",
      frequence: "Matin et soir",
      duree: "Selon l'évolution",
    },
    precautions: "Le natron dissout le cérumen (action céruménolytique) ; surdité après un coup sur la tête : renvoyer au praticien.",
  },
  "F-047": {
    code: "F-047",
    indication: "Sinusite, douleur du visage",
    source: "Ebers 325 (pâte nasale)",
    elements: [
      { key: "acacia", nom: "Poudre d'acacia", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Assèche et panse les sinus." },
      { key: "farine_bled", nom: "Farine de blé", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Liant de la pâte." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Tient la pâte et panse." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "q.s.p. — environ 28 mL (2 ro)", note: "Détend la pâte molle." },
    ],
    modeComposition: [
      "Mélanger les poudres au miel.",
      "Détendre à l'eau tiède pour une pâte molle.",
    ],
    modePrise: {
      voie: "Appliquer sur les sinus maxillaires (sous les yeux) et frontaux",
      dose: "Une couche épaisse, recouverte d'un linge chaud",
      frequence: "2 poses de 30 minutes par jour",
      duree: "Selon l'évolution",
    },
    precautions: "Pas d'application sur la peau lésée ni sur l'œil ; sinusite avec fièvre élevée, œdème de l'orbite, vision double ou confusion : complication orbitaire ou cérébrale — URGENCE. Enfant : application courte.",
  },
  "F-048": {
    code: "F-048",
    indication: "Saignement de nez (épistaxis)",
    source: "Ebers 333",
    elements: [
      { key: "acacia", nom: "Gomme d'acacia", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Retient le saignement de la mèche." },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Antiseptique doux de la narine." },
      { key: "natron", nom: "Natron", role: "Adjuvant", quantite: "14 mL (1 ro)", note: "Resserré le gel." },
      { key: "eau", nom: "Eau fraîche", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Dissout le gel." },
    ],
    modeComposition: [
      "Dissoudre la gomme et le natron dans l'eau fraîche.",
      "Ajouter le miel.",
    ],
    modePrise: {
      voie: "Mèche de lin imprégnée dans la narine qui saigne",
      dose: "Une mèche fine + compression des ailes du nez",
      frequence: "Une fois, 10 minutes",
      moment: "Tête penchée en avant",
      duree: "Jusqu'à l'hémostase",
    },
    precautions: "Saignement qui ne s'arrête pas après 20 minutes de compression, répété chaque jour, des deux narines, avec ecchymoses ou sous anticoagulants : URGENCE-PRATICIEN (trouble de l'hémostase). Ne jamais introduire la mèche à l'aveugle ; faire mesurer la tension. Ne pas se moucher pendant 24 heures.",
  },
  "F-049": {
    code: "F-049",
    indication: "Enrouement, voix éteinte (laryngite)",
    source: "Ebers 342",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "225 mL (1/2 hin)", note: "Couvre la gorge et redonne la voix." },
      { key: "reglisse", nom: "Jus de réglisse", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Adoucit le larynx enflammé." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Assèche et purifie." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Détend le sirop." },
    ],
    modeComposition: [
      "Bouillir la racine de réglisse, la presser pour le jus.",
      "Broyer l'encens fin.",
      "Mélanger miel, jus de réglisse et encens dans l'eau tiède.",
    ],
    modePrise: {
      voie: "Boire à la cuiller",
      dose: "Une cuillerée (28 mL — 2 ro) par prise",
      frequence: "4 fois par jour",
      duree: "5 jours",
      remarque: "Repos de la voix : ne pas parler pendant le traitement.",
    },
    precautions: "Voix éteinte avec bruit respiratoire aigu (stridor), tirage, difficulté à avaler ou à respirer, fièvre élevée, salivation abondante : épiglottite ou laryngite compliquée — URGENCE, ne rien faire avaler. Enrouement de plus de trois semaines : laryngoscopie.",
  },
  "F-050": {
    code: "F-050",
    indication: "Angine, pharyngite",
    source: "Ebers 338",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique et pansement de la gorge." },
      { key: "vinaigre", nom: "Vinaigre", role: "Co-actif", quantite: "112 mL (1/4 hin)", note: "Acide qui tue les microbes de la gorge." },
      { key: "oignon", nom: "Jus d'oignon", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Antiseptique du pharynx." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Détend le gargarisme." },
    ],
    modeComposition: [
      "Mélanger le vinaigre à l'eau tiède.",
      "Ajouter le miel et le jus d'oignon.",
    ],
    modePrise: {
      voie: "Gargariser en fond de gorge",
      dose: "Une gorgée à chaque gargarisme",
      frequence: "3 fois par jour",
      duree: "5 jours",
      remarque: "Ne pas avaler le gargarisme.",
    },
    precautions: "Alternative documentée : cataplasme chaud d'oignon cuit appliqué sur la gorge externe. Ne peut avaler sa salive : URGENCE-PRATICIEN.",
  },
  "F-051": {
    code: "F-051",
    indication: "Otite, douleur d'oreille",
    source: "Ebers 295",
    elements: [
      { key: "grenade", nom: "Jus de grenade", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Astringent de l'inflammation du conduit." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Antiseptique des gouttes." },
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Huile tiède des gouttes." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Tient et adoucit." },
    ],
    modeComposition: [
      "Chauffer l'huile de ricin doucement.",
      "Mélanger jus de grenade, miel et encens broyé.",
      "Filtrer au linge fin.",
    ],
    modePrise: {
      voie: "Gouttes dans l'oreille douloureuse",
      dose: "3 à 4 gouttes tièdes",
      frequence: "2 fois par jour",
      duree: "7 jours",
      remarque: "Tympan percé ou oreille qui coule : ne rien verser — praticien.",
    },
    precautions: "Tympan percé ou suspicion : pas de gouttes — renvoyer. Fièvre élevée, douleur intense, rougeur ou gonflement derrière l'oreille, vertiges, paralysie faciale : URGENCE. Nourrisson irritable avec fièvre : examen.",
  },
  "F-052": {
    code: "F-052",
    indication: "Carie, abcès dentaire",
    source: "Ebers 350",
    elements: [
      { key: "encens", nom: "Encens", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Antiseptique de la cavité." },
      { key: "cumin", nom: "Cumin", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Relâche la douleur de la dent." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Tient la pâte et panse." },
    ],
    modeComposition: [
      "Broyer l'encens et le cumin fin.",
      "Mélanger au miel en pâte ferme.",
    ],
    modePrise: {
      voie: "Pâte placée dans la cavité dentaire",
      dose: "Une petite boule de pâte",
      frequence: "Renouvelée après chaque repas",
      duree: "Jusqu'à soulagement",
    },
    precautions: "Bain de bouche antiseptique : miel 112 mL (1/4 hin), bière 225 mL (1/2 hin), natron 28 mL (2 ro), myrrhe 28 mL (2 ro), se rincer 3 fois par jour pendant 5 jours. Dent irrécupérable : extraction au forceps après anesthésie à l'encens et au pavot, compression de l'alvéole au miel, bain de bouche 3 jours.",
  },
  "F-053": {
    code: "F-053",
    indication: "Gingivite, gencives qui saignent",
    source: "Ebers 365",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Panse et antiseptise les gencives.", groupe: "Pâte gingivale" },
      { key: "natron", nom: "Natron", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Nettoie les gencives.", groupe: "Pâte gingivale" },
      { key: "myrrhe", nom: "Myrrhe", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Assèche et resserre.", groupe: "Pâte gingivale" },
      { key: "sel", nom: "Sel", role: "Adjuvant", quantite: "14 mL (1 ro)", note: "Resserre les tissus.", groupe: "Pâte gingivale" },
      { key: "grenade", nom: "Écorce de grenade", role: "Principe actif", quantite: "70 mL (5 ro)", note: "Astringent du bain de bouche.", groupe: "Bain de bouche" },
      { key: "vinaigre", nom: "Vinaigre", role: "Co-actif", quantite: "112 mL (1/4 hin)", note: "Acide astringent du bain.", groupe: "Bain de bouche" },
      { key: "eau", nom: "Eau", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Détend le bain.", groupe: "Bain de bouche" },
    ],
    modeComposition: [
      "Broyer les poudres fin et les mélanger au miel (pâte gingivale).",
      "Bouillir l'écorce de grenade, refroidir, ajouter le vinaigre (bain de bouche).",
    ],
    modePrise: {
      voie: "Masser les gencives avec la pâte ; rincer au bain de bouche",
      dose: "Une noix de pâte ; une gorgée de bain de bouche",
      frequence: "Pâte matin et soir ; bain de bouche 3 fois par jour",
      duree: "5 à 7 jours",
      remarque: "Ne pas avaler le bain de bouche.",
    },
    precautions: "Saignement des gencives avec purpura, fièvre, ulcérations ou altération de l'état général : maladie systémique ou hémorragique — URGENCE. Bain de bouche : ne pas avaler ; rincer à l'eau claire après (émail). Grossesse : myrrhe en bain de bouche seulement, jamais avalée.",
  },
  "F-054": {
    code: "F-054",
    indication: "Lombalgie, dos courbé",
    source: "Ebers 390 ; Smith 40–42",
    elements: [
      { key: "saule", nom: "Feuilles de saule", role: "Principe actif", quantite: "56 mL (4 ro)", note: "Éteint la douleur du dos.", groupe: "Massage" },
      { key: "cumin", nom: "Cumin", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Réchauffe la zone.", groupe: "Massage" },
      { key: "fenugrec", nom: "Fenugrec", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Amollit les points douloureux.", groupe: "Massage" },
      { key: "moringa", nom: "Huile de moringa", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Huile du massage infusée aux plantes.", groupe: "Massage" },
      { key: "argile", nom: "Argile", role: "Adjuvant", quantite: "70 mL (5 ro)", note: "Porte la chaleur du cataplasme.", groupe: "Cataplasme chaud" },
      { key: "vinaigre", nom: "Vinaigre", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Active la chaleur de l'argile.", groupe: "Cataplasme chaud" },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Assouplit la pâte.", groupe: "Cataplasme chaud" },
      { key: "farine_bled", nom: "Farine de blé", role: "Adjuvant", quantite: "42 mL (3 ro)", note: "Liant de la pâte épaisse.", groupe: "Cataplasme chaud" },
    ],
    modeComposition: [
      "Chauffer l'huile de moringa, infuser les plantes broyées 2 heures, filtrer.",
      "Mélanger le cataplasme : argile, vinaigre, miel et farine en pâte épaisse.",
    ],
    modePrise: {
      voie: "Masser le bas du dos ; poser le cataplasme chaud",
      dose: "Assez d'huile pour un massage de 10 minutes ; cataplasme sur la zone douloureuse",
      frequence: "Massage matin et soir ; cataplasme une fois par jour",
      moment: "Cataplasme 30 minutes sous lin chaud",
      duree: "10 jours",
    },
    precautions: "Douleur irradiant dans la jambe avec faiblesse ou perte de sensibilité : lésion vertébrale possible, renvoyer au praticien.",
  },
  "F-055": {
    code: "F-055",
    indication: "Polyarthrite, articulations gonflées",
    source: "Ebers 405",
    elements: [
      { key: "myrrhe", nom: "Myrrhe", role: "Principe actif", quantite: "56 mL (4 ro)", note: "Assèche l'inflammation des articulations." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "56 mL (4 ro)", note: "Antalgique de la résine." },
      { key: "ricin", nom: "Huile de ricin", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Huile du massage simultané." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Tient la potion." },
      { key: "biere", nom: "Bière tiède", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte la potion." },
    ],
    modeComposition: [
      "Broyer la myrrhe et l'encens.",
      "Mélanger au miel, détendre à la bière tiède.",
      "Réserver l'huile de ricin pour le massage.",
    ],
    modePrise: {
      voie: "Boire la potion + masser les articulations",
      dose: "112 mL (1/4 hin) par prise ; huile au massage",
      frequence: "Matin et soir",
      duree: "20 jours",
    },
    precautions: "La myrrhe est à éviter en cas de grossesse (stimulant utérin). Articulation rouge, chaude et gonflée avec fièvre : arthrite infectieuse — URGENCE, ne pas masser. Polyarthrite avec amaigrissement, fièvre ou atteinte des yeux : maladie systémique — renvoyer.",
  },
  "F-056": {
    code: "F-056",
    indication: "Convulsions fébriles de l'enfant",
    source: "Ebers 415–420",
    elements: [
      { key: "saule", nom: "Infusion de feuilles de saule", role: "Principe actif", quantite: "225 mL (1/2 hin) versés dans le bain", note: "Fait baisser la fièvre par le bain tiède.", groupe: "Bain tiède" },
      { key: "eau", nom: "Eau du bain tiède", role: "Véhicule", quantite: "q.s.p. — un bain complet (environ 20 L)", note: "Un bain complet tiède (37 °C), jamais froid.", groupe: "Bain tiède" },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "14 mL (1 ro)", note: "Une cuillerée miellée dans l'eau tiède à boire.", groupe: "Boisson" },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "112 mL (1/4 hin) — un verre", note: "Un verre d'eau tiède porte la cuillerée de miel.", groupe: "Boisson" },
    ],
    modeComposition: [
      "Préparer l'infusion de feuilles de saule (deux poignées) et la verser dans l'eau du bain tiède.",
      "Préparer l'eau miellée tiède pour la boisson.",
    ],
    modePrise: {
      voie: "Bain tiède après la crise ; boisson tiède",
      dose: "Un bain complet tiède ; 14 mL (1 ro) de miel dans un verre d'eau tiède",
      frequence: "Selon la fièvre",
      duree: "Selon la fièvre",
      remarque: "Pendant la crise : allonger l'enfant sur le côté, éloigner les objets dangereux, ne rien introduire dans la bouche, ne pas le maintenir de force, mesurer la durée.",
    },
    precautions: "Si la crise dure plus de 5 minutes ou se répète, le pronostic est incertain (« C'est une maladie que je combattrai ») : praticien responsable.",
  },
  "F-057": {
    code: "F-057",
    indication: "Diarrhée du nourrisson (réhydratation)",
    source: "Ebers 428",
    elements: [
      { key: "eau", nom: "Eau bouillie refroidie", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Base de la réhydratation." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Force douce et pansement de l'intestin." },
      { key: "grenade", nom: "Jus de grenade", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Astringent doux qui retient les selles." },
      { key: "natron", nom: "Natron", role: "Adjuvant", quantite: "une pincée (2 à 3 g)", note: "Rapporte les sels perdus par la diarrhée." },
    ],
    modeComposition: [
      "Mélanger le miel et le jus de grenade dans l'eau bouillie refroidie.",
      "Ajouter une pincée de natron.",
    ],
    modePrise: {
      voie: "Verser dans la bouche de l'enfant",
      dose: "14 mL (1 ro) par prise",
      frequence: "Toutes les heures",
      moment: "Au doigt propre ou à la mèche de lin",
      duree: "Jusqu'à amélioration",
    },
    precautions: "Si l'enfant ne s'améliore pas en 24 heures, le pronostic est réservé : praticien responsable. Fontanelle déprimée : déshydratation grave.",
  },
  "F-058": {
    code: "F-058",
    indication: "Éruption fébrile de l'enfant",
    source: "Ebers 435",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Panse et antiseptise les lésions." },
      { key: "farine_bled", nom: "Farine de blé", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Liant de la lotion." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Détend la lotion." },
    ],
    modeComposition: [
      "Mélanger la farine au miel.",
      "Détendre à l'eau tiède en lotion fluide.",
    ],
    modePrise: {
      voie: "Appliquer sur les lésions cutanées",
      dose: "Une couche fine",
      frequence: "2 fois par jour",
      duree: "Selon l'éruption",
      remarque: "Repos au lit, hydratation régulière (eau miellée), bouillie d'orge, bain tiède quotidien.",
    },
    precautions: "Isolement des autres enfants — la contagiosité est reconnue par la source. Fièvre élevée avec cou raide, somnolence, purpura (taches qui ne s'effacent pas à la pression), déshydratation ou convulsions : URGENCE-PRATICIEN. Nourrisson de moins de trois mois avec fièvre : URGENCE. Ne pas percer les vésicules ; couper les ongles de l'enfant.",
  },
  "F-059": {
    code: "F-059",
    indication: "Hémorroïdes",
    source: "Ebers 455",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique et pansement de la marge.", groupe: "Pommade" },
      { key: "myrrhe", nom: "Myrrhe", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Assèche et resserre.", groupe: "Pommade" },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Antalgique de la résine.", groupe: "Pommade" },
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Amollit la pommade.", groupe: "Pommade" },
      { key: "graisse", nom: "Graisse de bœuf", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Corps de la pommade.", groupe: "Pommade" },
      { key: "grenade", nom: "Écorce de grenade", role: "Co-actif", quantite: "70 mL (5 ro)", note: "Astringent du bain de siège.", groupe: "Bain de siège" },
      { key: "saule", nom: "Feuilles de saule", role: "Co-actif", quantite: "56 mL (4 ro)", note: "Apaise l'inflammation du siège.", groupe: "Bain de siège" },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "q.s.p. — un bassin (environ 5 L)", note: "Assez d'eau tiède (37 °C) pour le siège.", groupe: "Bain de siège" },
    ],
    modeComposition: [
      "Faire fondre la graisse, ajouter la myrrhe et l'encens broyés, puis le miel.",
      "Préparer la décoction d'écorce de grenade et l'infusion de feuilles de saule pour le bain de siège.",
    ],
    modePrise: {
      voie: "Pommade sur la marge anale ; bain de siège tiède",
      dose: "Une couche de pommade ; un siège de 15 minutes",
      frequence: "Pommade matin et soir après la selle ; siège 2 fois par jour",
      duree: "Selon l'évolution",
    },
    precautions: "Saignement anal abondant ou répété, amaigrissement, modification du transit : cancer du côlon à écarter — coloscopie. Hémorroïde étranglée (dure, bleue, très douloureuse), fièvre, thrombose : URGENCE. Grossesse : myrrhe en application locale seulement.",
  },
  "F-060": {
    code: "F-060",
    indication: "Conjonctivite, infection oculaire",
    source: "Ebers 405–430",
    elements: [
      { key: "cuivre", nom: "Sulfate de cuivre", role: "Principe actif", quantite: "14 mL (1 ro)", note: "Le collyre astringent des yeux rouges." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Antiseptique du collyre." },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Antiseptique doux du collyre." },
      { key: "eau", nom: "Eau bouillie refroidie", role: "Véhicule", quantite: "112 mL (1/4 hin)", note: "Porte le collyre, toujours bouillie." },
    ],
    modeComposition: [
      "Broyer le sulfate de cuivre très fin.",
      "Dissoudre dans l'eau bouillie refroidie.",
      "Ajouter l'encens et le miel, filtrer au linge fin plusieurs fois.",
    ],
    modePrise: {
      voie: "Goutte au collyre dans chaque œil",
      dose: "1 goutte par œil",
      frequence: "2 fois par jour",
      duree: "5 jours",
      remarque: "Poser au pinceau d'ibis, masser doucement les paupières, bandage de lin la nuit.",
    },
    precautions: "Usage externe uniquement ; ne jamais ingérer le sulfate de cuivre. Application au collyre : plume d'ibis, massage doux des paupières, protection par bandage de lin.",
  },
  "F-061": {
    code: "F-061",
    indication: "Fistule anale",
    source: "Ebers 462",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique du trajet fistuleux." },
      { key: "myrrhe", nom: "Myrrhe", role: "Co-actif", quantite: "56 mL (4 ro)", note: "Assèche et resserre le trajet." },
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Glisse la mèche." },
    ],
    modeComposition: [
      "Mélanger la myrrhe broyée au miel.",
      "Détendre à l'huile de ricin.",
    ],
    modePrise: {
      voie: "Mèche de lin imprégnée dans le trajet fistuleux",
      dose: "Une mèche fine",
      frequence: "Renouvelée chaque jour",
      duree: "Jusqu'à cicatrisation",
      remarque: "Fistule rebelle : séton de lin maintenu dans le trajet pour drainer et cicatriser, changé tous les 3 jours.",
    },
    precautions: "Fistule rebelle : séton documenté — fil de lin maintenu dans le trajet pour drainer et cicatriser, changé tous les 3 jours. Abcès chaud : drainage par le praticien.",
  },
  "F-062": {
    code: "F-062",
    indication: "Fissure anale, prurit",
    source: "Ebers 465",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Panse la fissure." },
      { key: "acacia", nom: "Gomme d'acacia", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Gel protecteur de la fissure." },
      { key: "graisse", nom: "Graisse d'oie", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Corps de la pommade." },
      { key: "cire", nom: "Cire d'abeille", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Tient la pommade." },
    ],
    modeComposition: [
      "Faire fondre la graisse et la cire.",
      "Ajouter la gomme et le miel hors du feu.",
    ],
    modePrise: {
      voie: "Application sur la fissure",
      dose: "Une noix de pommade",
      frequence: "3 fois par jour",
      duree: "Jusqu'à cicatrisation",
      remarque: "Éviter la constipation pendant toute la cure.",
    },
    precautions: "Prévention documentée : régime riche en fibres et hydratation pour supprimer la cause mécanique (l'effort de défécation).",
  },
  "F-063": {
    code: "F-063",
    indication: "Piqûre de scorpion",
    source: "Brooklyn (traitement antiscorpion)",
    elements: [
      { key: "ail", nom: "Ail", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Antiseptique de la piqûre." },
      { key: "oignon", nom: "Oignon", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Tire le venin vers dehors." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Tient la pâte et panse." },
      { key: "ricin", nom: "Huile de ricin", role: "Véhicule", quantite: "56 mL (1/8 hin)", note: "Glisse la pose et le bandage." },
    ],
    modeComposition: [
      "Broyer ail et oignon en pâte.",
      "Mélanger au miel, détendre à l'huile de ricin.",
    ],
    modePrise: {
      voie: "Appliquer sur la piqûre",
      dose: "Une couche épaisse, bandage dessus",
      frequence: "Une fois, renouveler si la douleur revient",
      duree: "Urgence — praticien",
    },
    precautions: "Convulsions chez l'enfant, palpitations fortes ou respiration difficile : URGENCE-PRATICIEN. Rassurer le patient, immobiliser le membre piqué, retirer bagues et bracelets ; pas d'alcool. Enfant de moins de cinq ans, piqûre au cou ou à la tête, ou signes généraux dans les deux heures : évacuation immédiate. Ne pas inciser ni faire de garrot.",
  },
  "F-064": {
    code: "F-064",
    indication: "Intoxication orale (plante vénéneuse)",
    source: "Ebers (émétique)",
    elements: [
      { key: "natron", nom: "Natron", role: "Principe actif", quantite: "56 mL (4 ro)", note: "Provoque le vomissement qui évacue le poison." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte le natron." },
      { key: "miel", nom: "Miel", role: "Correctif", quantite: "56 mL (1/8 hin)", note: "Adoucit la potion de secours." },
    ],
    modeComposition: [
      "Dissoudre le natron dans l'eau tiède.",
      "Ajouter le miel.",
    ],
    modePrise: {
      voie: "Boire d'un trait pour provoquer le vomissement",
      dose: "La potion entière (225 mL)",
      frequence: "Une fois",
      duree: "Urgence — praticien",
    },
    precautions: "Somnolence marquée avec respiration lente (pavot) ou battements irréguliers (colchique, if) : URGENCE-PRATICIEN.",
  },
  "F-070": {
    code: "F-070",
    indication: "Contraception",
    source: "Kahun",
    elements: [
      { key: "acacia", nom: "Gomme d'acacia", role: "Principe actif", quantite: "56 mL (4 ro)", note: "Libère l'acide lactique spermicide." },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Tient le pessaire et panse." },
      { key: "natron", nom: "Natron", role: "Adjuvant", quantite: "14 mL (1 ro)", note: "Resserre et alcalinise le pessaire." },
    ],
    modeComposition: [
      "Broyer la gomme d'acacia sèche en poudre fine.",
      "Mêler la poudre au miel, incorporer le natron et former un pessaire ferme.",
    ],
    modePrise: {
      voie: "Insertion intravaginale",
      dose: "Un pessaire",
      frequence: "Avant le rapport",
      duree: "Selon besoin",
    },
    precautions: "Grossesse suspectée ou confirmée (retard de règles) : aucun pessaire — renvoyer à la praticienne. Irritation, brûlure ou écoulement après la pose : retirer le pessaire, changer de matière (miel et natron sans gomme, autre recette traditionnelle) et renvoyer si les signes persistent. Méthode traditionnelle : elle ne protège pas des infections transmises lors du rapport et son efficacité n'est pas garantie — informer la patiente.",
  },
  "F-071": {
    code: "F-071",
    indication: "Stimulation de la lactation",
    source: "Ebers ; Kahun",
    elements: [
      { key: "fenugrec", nom: "Fenugrec", role: "Principe actif", quantite: "70 mL (5 ro)", note: "Fait monter le lait de la mère." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Force et douceur de la potion." },
      { key: "biere", nom: "Bière tiède", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte la potion nourrissante." },
    ],
    modeComposition: [
      "Bouillir le fenugrec dans la bière tiède 10 minutes.",
      "Filtrer, mieler hors du feu.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "225 mL (1/2 hin) par prise",
      frequence: "2 fois par jour",
      duree: "Selon besoin",
    },
    precautions: "Diabétique sous traitement : surveiller la glycémie (potentialisation). Pas de bière alcoolisée pendant l'allaitement : faire bouillir la décoction ou substituer l'eau. Enfant qui ne prend pas de poids : consulter.",
  },
  "F-072": {
    code: "F-072",
    indication: "Pertes vaginales, vaginite",
    source: "Kahun",
    elements: [
      { key: "natron", nom: "Natron", role: "Principe actif", quantite: "28 mL (2 ro)", note: "Lavage antiseptique de la vaginite." },
      { key: "eau", nom: "Eau bouillie tiède", role: "Véhicule", quantite: "450 mL (1 hin)", note: "Porte le lavage." },
      { key: "acacia", nom: "Gomme d'acacia", role: "Co-actif", quantite: "56 mL (4 ro)", note: "Gel du pessaire médicamenteux." },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Antiseptique doux du pessaire." },
      { key: "encens", nom: "Encens", role: "Adjuvant", quantite: "14 mL (1 ro)", note: "Fumigation douce pour les douleurs hautes." },
    ],
    modeComposition: [
      "Dissoudre le natron dans l'eau bouillie tiède pour le lavage antiseptique.",
      "Mélanger gomme, miel et natron en pessaire médicamenteux.",
      "Pour les douleurs hautes : fumigation d'encens sur les charbons.",
    ],
    modePrise: {
      voie: "Lavage intravaginal + pessaire",
      dose: "Un lavage complet ; un pessaire",
      frequence: "Lavage matin et soir ; pessaire au coucher",
      duree: "7 jours",
      remarque: "La fumigation se fait au bord du lit, jamais sur la peau.",
    },
    precautions: "Fièvre ou douleurs pelviennes fortes : praticienne. Pessaires et fumigations restent d'usage traditionnel, sous contrôle de la praticienne.",
  },
  "F-073": {
    code: "F-073",
    indication: "Fécondité, grossesse — suivi du Kahun",
    source: "Kahun cas 18–19",
    elements: [
      { key: "acacia", nom: "Gomme d'acacia", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Gel du pessaire nourrissant." },
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "56 mL (1/8 hin)", note: "Nourrit et panse." },
      { key: "encens", nom: "Encens", role: "Adjuvant", quantite: "14 mL (1 ro)", note: "Fumigation douce." },
    ],
    modeComposition: [
      "Préparer le pessaire au miel et à la gomme d'acacia.",
      "Préparer la fumigation douce d'encens.",
    ],
    modePrise: {
      voie: "Pessaire intravaginal ; fumigation douce",
      dose: "Un pessaire ; une brève fumigation",
      frequence: "Selon la table du Papyrus Kahun",
      duree: "Selon besoin",
      remarque: "Tests documentés à l'appui : test à l'ail (cas 18), test vomitif à la bière et à la plante khenemet (cas 19), test des deux sachets (orge et épeautre humidifiés d'urine).",
    },
    precautions: "Grossesse confirmée : suivi du praticien — la fumigation cesse et aucun pessaire ne se pose. Saignement, douleur pelvienne ou fièvre pendant la cure : renvoyer. Fumigation : pièce aérée, jamais pendant la grossesse.",
  },
  "F-080": {
    code: "F-080",
    indication: "Anxiété, stress, troubles du sommeil",
    source: "Ebers 699",
    elements: [
      { key: "lotus", nom: "Lotus", role: "Principe actif", quantite: "70 mL (5 ro)", note: "Le calme large de la fleur." },
      { key: "grenade", nom: "Jus de grenade", role: "Co-actif", quantite: "112 mL (1/4 hin)", note: "Resserré et nourrit l'esprit agité." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Purifie et accompagne le rite." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Tient la potion." },
    ],
    modeComposition: [
      "Infuser le lotus dans l'eau chaude, filtrer.",
      "Mélanger au miel, au jus de grenade et à l'encens broyé.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "42 mL (3 ro) par prise",
      frequence: "Au coucher ou en cas de crise d'angoisse",
      duree: "Selon besoin",
    },
    precautions: "Angoisse avec douleur de poitrine, essoufflement, palpitations prolongées ou malaise : éliminer une cause somatique — URGENCE. Idées noires, perte de poids, insomnie totale : dépression — renvoyer. Lotus : somnolence, pas de conduite après la prise.",
  },
  "F-081": {
    code: "F-081",
    indication: "Tristesse, perte d'élan vital",
    source: "Ebers 698",
    elements: [
      { key: "lotus", nom: "Lotus", role: "Principe actif", quantite: "70 mL (5 ro)", note: "Remonte l'humeur, adoucit l'esprit." },
      { key: "encens", nom: "Encens", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Accompagne le rite de la préparation." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Force douce de la potion." },
      { key: "biere", nom: "Bière douce", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte la potion du matin et du soir." },
    ],
    modeComposition: [
      "Infuser le lotus dans la bière douce, filtrer.",
      "Mieler et ajouter l'encens broyé.",
    ],
    modePrise: {
      voie: "Boire",
      dose: "112 mL (1/4 hin) par prise",
      frequence: "Matin et soir",
      duree: "21 jours minimum",
      remarque: "Mesures non médicamenteuses prescrites en même temps (Ebers 698) : promenade quotidienne au bord du Nil, musique et chant (harpe, flûte, percussions), compagnie des proches (ne pas laisser le patient seul), bains parfumés à l'huile de lotus et à la myrrhe, activité occupationnelle (jardinage, artisanat).",
    },
    precautions: "Idées de mort, projet suicidaire, isolement complet, refus de se nourrir : URGENCE — ne pas laisser le patient seul. Tristesse de plus de deux semaines avec amaigrissement : dépression — renvoyer. Lotus : pas d'enfant.",
  },
  "F-090": {
    code: "F-090",
    indication: "Morsure de serpent venimeux",
    source: "Brooklyn",
    elements: [
      { key: "ail", nom: "Ail", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Antiseptique du secours." },
      { key: "oignon", nom: "Oignon", role: "Co-actif", quantite: "42 mL (3 ro)", note: "Tire le venin vers dehors." },
      { key: "natron", nom: "Natron", role: "Adjuvant", quantite: "28 mL (2 ro)", note: "Nettoie la morsure." },
      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "112 mL (1/4 hin)", note: "Panse la morsure." },
      { key: "biere", nom: "Bière", role: "Véhicule", quantite: "225 mL (1/2 hin)", note: "Porte la potion et le marc." },
    ],
    modeComposition: [
      "Broyer ail et oignon, les mélanger à la bière.",
      "Dissoudre le natron, mieler.",
    ],
    modePrise: {
      voie: "Boire la potion + appliquer le marc sur la morsure",
      dose: "112 mL (1/4 hin) par prise ; marc en pansement compressif",
      frequence: "Une fois",
      duree: "Urgence — praticien",
      remarque: "Soins locaux d'abord : nettoyer, inciser légèrement si venin coagulant, aspirer, bandage compressif.",
    },
    precautions: "Soins d'urgence : rassurer le patient (l'anxiété aggrave l'envenimation), immobiliser le membre mordu, nettoyer à l'eau et au natron, inciser légèrement si venin coagulant, aspirer le venin, pansement compressif. Venin hémotoxique de vipère : fiche F-016.",
  },
  /* ————— Chapitre 18 : chirurgie crânienne et urgences vitales ————— */
  "F-091": {
    code: "F-091",
    indication: "Plaie du cuir chevelu, os intact (degré 1)",
    source: "Smith cas 1–2 ; chapitre 18",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique et cicatrisant du pansement de la plaie du cuir chevelu." },
      { key: "resine", nom: "Résine de térébinthe", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Film qui ferme la plaie rapprochée et la garde de l'infection." },
      { key: "farine_orge", nom: "Farine d'orge", role: "Adjuvant", quantite: "56 mL (1/8 hin)", note: "Absorbe le sang et tient la pâte sur le cuir chevelu." },
      { key: "eau", nom: "Eau bouillie refroidie", role: "Véhicule", quantite: "q.s.p. — environ 225 mL (1/2 hin)", note: "Lavage de la plaie avant tout pansement." },
    ],
    modeComposition: [
      "Nettoyer la plaie à l'eau bouillie refroidie, sans raser sans eau bouillie.",
      "Rapprocher les bords de la plaie avec les mains propres, sans suturer si les bords ne se joignent pas.",
      "Enduire de miel mêlé de résine de térébinthe broyée, saupoudrer de farine d'orge, poser un lin propre.",
    ],
    modePrise: {
      voie: "Pansement sur la plaie du cuir chevelu",
      dose: "Une couche épaisse, recouverte de lin",
      frequence: "1 fois par jour",
      duree: "5 à 7 jours",
      remarque: "Surveiller 48 heures : fièvre, raideur de nuque, somnolence, vomissements — renvoyer.",
    },
    precautions: "Os intact seulement : tout enfoncement, écoulement clair par la plaie, le nez ou l'oreille, perte de conscience ou pupilles inégales est une urgence (fiche F-093). Vérifier la vaccination antitétanique ; ne pas donner de saule ni de plante qui fluidifie le sang.",
  },
  "F-092": {
    code: "F-092",
    indication: "Fracture de la voûte sans dépression (degré 2)",
    source: "Smith cas 3–6 ; chapitre 18",
    elements: [
      { key: "argile", nom: "Argile", role: "Principe actif", quantite: "q.s.p. — un cataplasme froid (environ 300 g)", note: "Le froid du cataplasme calme la douleur de la voûte autour du choc." },
      { key: "eau", nom: "Eau froide bouillie", role: "Véhicule", quantite: "q.s.p. — environ 225 mL (1/2 hin)", note: "Délaye l'argile en pâte froide." },
      { key: "encens", nom: "Encens", role: "Adjuvant", quantite: "14 mL (1 ro)", note: "Purification de la chambre du blessé." },
    ],
    modeComposition: [
      "Délayer l'argile dans l'eau froide bouillie jusqu'à pâte épaisse.",
      "Étaler la pâte sur un lin, en anneau autour du point d'impact, jamais sur une plaie ouverte.",
      "Brûler l'encens dans la chambre, à l'écart du blessé.",
    ],
    modePrise: {
      voie: "Cataplasme froid autour du choc, jamais sur une plaie",
      dose: "Un anneau épais de pâte, sur lin",
      frequence: "Renouvelé 3 fois par jour",
      moment: "Patient demi-assis, tête surélevée",
      duree: "48 heures de surveillance",
      remarque: "Surveiller chaque heure : conscience, pupilles, motricité des quatre membres, respiration.",
    },
    precautions: "Somnolence croissante, vomissements répétés, pupilles inégales, écoulement clair par le nez ou l'oreille, paralysie d'un côté : URGENCE-PRATICIEN (fiche F-093). Rien par la bouche si le patient somnole ; pas de saule ni de pavot. Scanner ou avis chirurgical selon le praticien.",
  },
  "F-093": {
    code: "F-093",
    indication: "Urgence crânienne ou vitale — gestes qui sauvent avant tout remède",
    source: "Chapitre 18 (degrés 3 et 4 ; règle ABC)",
    elements: [
      { key: "eau", nom: "Eau bouillie refroidie", role: "Véhicule", quantite: "q.s.p. — environ 225 mL (1/2 hin)", note: "Nettoie la peau autour de la plaie, jamais dans une plaie pénétrante." },
      { key: "natron", nom: "Natron", role: "Adjuvant", quantite: "une pincée (2 à 3 g)", note: "Solution faible pour laver les mains de l'aidant avant le geste." },
    ],
    modeComposition: [
      "Se laver les mains à l'eau et au natron dissous faible.",
      "Dégager les voies aériennes ; si le patient respire, le tourner sur le côté (position latérale de sécurité).",
      "Comprimer toute hémorragie avec un linge propre ; couvrir la plaie sans toucher un enfoncement ; ne rien introduire dans la plaie.",
    ],
    modePrise: {
      voie: "Gestes d'urgence — pas de remède avant la règle ABC",
      dose: "Une fois, jusqu'à l'arrivée des secours",
      frequence: "Une fois",
      duree: "Urgence — transport sans délai",
      remarque: "Appeler à l'aide ; ne pas déplacer sauf nécessité ; ne rien donner à boire à un patient inconscient.",
    },
    precautions: "La trépanation est un geste de chirurgie moderne (neurochirurgien, anesthésie, imagerie) : aucune pratique traditionnelle ne doit l'imiter. Les plantes, les prières et les gestes traditionnels viennent après la règle ABC, jamais avant.",
  },
  /* ————— Chapitre 27 : médecine vétérinaire ————— */
  "F-094": {
    code: "F-094",
    indication: "Bétail fiévreux qui ne mange pas",
    source: "Kahun (traités vétérinaires) ; chapitre 27",
    elements: [
      { key: "ail", nom: "Ail", role: "Principe actif", quantite: "42 mL (3 ro)", note: "Antiseptique de l'eau de boisson de la bête fiévreuse." },
      { key: "natron", nom: "Natron", role: "Adjuvant", quantite: "une pincée (2 à 3 g)", note: "Rapporte les sels et rend l'eau acceptée." },
      { key: "eau", nom: "Eau propre", role: "Véhicule", quantite: "q.s.p. — un seau (environ 10 L, 22 hin)", note: "Boisson renouvelée de la bête isolée." },
    ],
    modeComposition: [
      "Écraser l'ail au mortier.",
      "Délayer l'ail et le natron dans un seau d'eau propre ; laisser à disposition à l'ombre.",
    ],
    modePrise: {
      voie: "Eau de boisson de la bête isolée",
      dose: "Un seau renouvelé",
      frequence: "Matin et soir",
      duree: "3 jours",
      remarque: "Ne pas faire boire de force une bête qui ne déglutit pas (fausse route).",
    },
    precautions: "Fièvre très élevée, avortement, bête qui ne se lève plus, diarrhée sanglante : peste bovine, péripneumonie ou trypanosomiase possibles — vétérinaire et signalement. Vérifier la vaccination du troupeau ; laver mains et bottes entre les animaux.",
  },
  "F-095": {
    code: "F-095",
    indication: "Plaie ou abcès du bétail",
    source: "Kahun ; chapitre 27",
    elements: [
      { key: "miel", nom: "Miel", role: "Principe actif", quantite: "112 mL (1/4 hin)", note: "Antiseptique et cicatrisant du pansement de la bête." },
      { key: "natron", nom: "Natron", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Lavage antiseptique de la plaie avant le pansement." },
      { key: "myrrhe", nom: "Myrrhe", role: "Co-actif", quantite: "28 mL (2 ro)", note: "Assèche le suintement de la plaie." },
      { key: "eau", nom: "Eau bouillie refroidie", role: "Véhicule", quantite: "q.s.p. — environ 450 mL (1 hin)", note: "Rinçage après le lavage au natron." },
    ],
    modeComposition: [
      "Tondre autour de la plaie, laver à l'eau et au natron dissous, rincer à l'eau bouillie refroidie.",
      "Broyer la myrrhe, la mêler au miel.",
      "Étaler sur un lin et poser sur la plaie.",
    ],
    modePrise: {
      voie: "Pansement sur la plaie de la bête",
      dose: "Une couche épaisse, recouverte de lin",
      frequence: "1 fois par jour",
      duree: "5 à 7 jours",
      remarque: "Contenir la bête sans cruauté ; porter des gants.",
    },
    precautions: "Abcès fluctuant : ne pas inciser sans le vétérinaire. Fièvre, abcès multiples, ganglions enflés, maigreur : maladie générale — vétérinaire. Hygiène de l'aidant (mains, lait, bottes).",
  },
  "F-096": {
    code: "F-096",
    indication: "Cheval ou âne : blessure du sabot, boiterie",
    source: "Chapitre 27",
    elements: [
      { key: "natron", nom: "Natron", role: "Principe actif", quantite: "une pincée (2 à 3 g) par litre d'eau tiède", note: "Bain antiseptique et desséchant du sabot." },
      { key: "miel", nom: "Miel", role: "Co-actif", quantite: "56 mL (1/8 hin)", note: "Enduit cicatrisant de la blessure." },
      { key: "argile", nom: "Argile", role: "Adjuvant", quantite: "q.s.p. — un cataplasme (environ 200 g)", note: "Soutient le pied et calme l'inflammation." },
      { key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "q.s.p. — un baquet (environ 5 L, 11 hin)", note: "Bain de sabot tiède." },
    ],
    modeComposition: [
      "Lever le pied avec précaution, nettoyer le sabot, retirer seulement un corps étranger superficiel.",
      "Bain de natron tiède dix minutes, puis sécher.",
      "Enduire de miel, appliquer le cataplasme d'argile, bander sans serrer.",
    ],
    modePrise: {
      voie: "Bain de sabot puis pansement bandé",
      dose: "Un bain de dix minutes ; un pansement par jour",
      frequence: "1 fois par jour",
      duree: "5 jours",
      remarque: "Vérifier la ferrure avec le maréchal-ferrant ; ne pas bander trop serré.",
    },
    precautions: "Corps étranger profond, jambe enflée et chaude, fièvre ou boiterie qui dure au-delà de trois jours : vétérinaire. Ne pas faire travailler l'animal pendant la cure.",
  },
};

/* ————— Dérivation des textes du scribe (composition, preparation,
 * administration, duree) à partir des éléments structurés. ————— */

function compositionDe(elements: MedFicheElement[]): string {
  const groupes = new Map<string, string[]>();
  for (const el of elements) {
    const cle = el.groupe ?? "";
    if (!groupes.has(cle)) groupes.set(cle, []);
    groupes.get(cle)!.push(el.quantite ? `${el.nom} ${el.quantite}` : el.nom);
  }
  return [...groupes.entries()]
    .map(([groupe, items]) => (groupe ? `${groupe} : ${items.join(", ")}` : items.join(", ")))
    .join(" ; ");
}

function administrationDe(prise: MedPrise): string {
  /* Les segments de prise passent en minuscule quand ils se joignent en une phrase. */
  const bas = (texte: string) => (texte ? texte.charAt(0).toLocaleLowerCase("fr") + texte.slice(1) : "");
  const corps = [prise.voie, bas(prise.dose), bas(prise.frequence), prise.moment ? bas(prise.moment) : ""]
    .filter(Boolean)
    .join(", ");
  return `${corps}.${prise.remarque ? ` ${prise.remarque}` : ""}`;
}

/** Fiches dérivées : les textes du scribe se lisent des éléments structurés. */
export const MED_FICHES: Record<string, MedFiche> = Object.fromEntries(
  Object.entries(FICHES_BRUTES).map(([code, brute]) => [
    code,
    {
      ...brute,
      composition: compositionDe(brute.elements),
      preparation: brute.modeComposition.join(" "),
      administration: administrationDe(brute.modePrise),
      duree: brute.modePrise.duree,
    },
  ]),
);

/** Ingrédients illustrés de chaque fiche, dérivés des éléments retenus
 * (les liquides sans illustration — l'eau — restent hors des puces image). */
export const MED_FICHE_INGREDIENTS: Record<string, string[]> = Object.fromEntries(
  Object.entries(FICHES_BRUTES).map(([code, brute]) => [
    code,
    [...new Set(brute.elements.map((el) => el.key))].filter((key) => key !== "eau"),
  ]),
);
