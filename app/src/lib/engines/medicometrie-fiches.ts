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
    precautions: "Il ne faut pas poser le cataplasme sur une plaie du cuir chevelu, et il faut arrêter la menthe si la peau rougit. Une céphalée brutale « en coup de tonnerre », une raideur de nuque, de la fièvre et des vomissements, ou une céphalée accompagnée d'un trouble de la vue et de la parole est une urgence : il faut adresser d'urgence la personne au praticien, car il peut s'agir d'une hémorragie, d'une méningite ou d'une hypertension. Si la céphalée revient avec les règles ou au réveil, il faut reprendre l'examen.",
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
    precautions: "Il ne faut jamais masser une articulation rouge, chaude et gonflée (arthrite aiguë, infection) ni un mollet dur et douloureux (phlébite) : il faut adresser la personne au praticien. En cas de traumatisme avec déformation ou impotence, il faut faire une radiographie. Il ne faut pas masser une peau lésée.",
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
    precautions: "Il ne faut pas masser vigoureusement une peau lésée, anesthésiée ou irradiée. Une douleur accompagnée d'une perte de force progressive, de troubles sphinctériens ou d'une fonte musculaire fait craindre une lésion nerveuse ou médullaire : il faut adresser la personne au praticien.",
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
    precautions: "Pendant la crise, il faut protéger la tête, éloigner les objets dangereux, ne rien introduire dans la bouche et placer la personne en position latérale de sécurité.",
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
    precautions: "La rééducation comporte quatre volets : une mobilisation passive quotidienne, des bains thermaux avec des décoctions de plantes, des applications stimulantes à base d'huile de ricin et de moutarde, et une rééducation active.",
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
    precautions: "Variantes documentées : pour des battements irréguliers, on utilise la coriandre, le miel et le vin, qui calment et régulent le cœur ; pour un cœur fatigué, on utilise le fenugrec, le miel et l'huile d'olive, qui tonifient et nourrissent.",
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
    precautions: "En zone d'endémie, tout accès fébrile suppose un test rapide de paludisme. Une fièvre avec trouble de la conscience, convulsions, urine noire, ictère ou hémorragie correspond à un paludisme grave : c'est une urgence, il faut adresser d'urgence la personne au praticien. L'absinthe est réservée à l'adulte, jamais pendant la grossesse ni l'allaitement, et pendant deux semaines au plus. La purge de ricin est interdite chez la femme enceinte et chez le jeune enfant.",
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
    precautions: "Il faut nettoyer la plaie à l'eau bouillie refroidie avant chaque pansement. Une plaie profonde, une piqûre, une morsure, des bords excoriés ou des signes d'infection (rougeur qui s'étend, pus, fièvre, douleur croissante) nécessitent d'adresser la personne au praticien. Il faut vérifier la vaccination antitétanique.",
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
    precautions: "Une plaie qui s'étend, une fièvre, des ganglions douloureux, une douleur disproportionnée ou une odeur fétide évoquent une infection profonde (abcès, fasciite, gangrène) : c'est une urgence et il faut adresser d'urgence la personne au praticien. Le pansement miellé ne remplace pas le débridement d'une plaie nécrotique. Chez une personne diabétique, il faut réévaluer la plaie à chaque pansement.",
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
    precautions: "Une brûlure étendue (plus de la paume du patient), profonde (blanche, insensible), du visage, des mains, des organes génitaux ou de l'enfant est une urgence : il faut adresser d'urgence la personne au praticien. Il faut refroidir la brûlure à l'eau courante pendant quinze minutes avant la pose. En cas de brûlure électrique ou chimique, il faut consulter le praticien.",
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
    precautions: "Il ne faut pas appliquer de cataplasme d'argile sur une peau infectée (suintement, pus, croûtes jaunes). Une dermatose avec fièvre, atteinte des muqueuses ou décollement est une urgence (Lyell, Stevens-Johnson) : il faut adresser d'urgence la personne au praticien. Pour un eczéma du nourrisson, il faut adapter la posologie, et il faut arrêter le traitement en cas d'allergie à la gomme d'acacia ou aux résines.",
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
      "Mélangez le soufre à la graisse fondue tiède : vous obtenez une pommade au cinquième.",
    ],
    modePrise: {
      voie: "Application sur les zones atteintes après lavage",
      dose: "Une couche fine",
      frequence: "Matin et soir",
      duree: "5 jours",
      remarque: "Laver draps et vêtements au grand chaud le même jour, pour ne pas reprendre le parasite.",
    },
    precautions: "Pour la peau du visage et celle du nourrisson, il faut une pommade plus faible ; pour une gale étendue à tout le corps, il faut consulter le praticien. Il faut traiter toute la famille en même temps et laver la literie et les vêtements à chaud. Si les démangeaisons persistent deux semaines après la seconde application, il faut adresser la personne au praticien. Il ne faut pas poser de soufre sur les muqueuses.",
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
      remarque: "Surveillez la granulation : si l'ulcère s'enfonce ou suinte noir, il faut adresser la personne au praticien.",
    },
    precautions: "Un ulcère artériel (pied froid, pouls abolis, douleur nocturne), un ulcère avec atteinte de l'os (os visible, son creux à la sonde) ou un bord perlé et induré (cancer) nécessitent d'adresser la personne au praticien. Pour le lavage au sel, il faut une solution faible et il ne faut jamais laisser le sel en dépôt sur la plaie.",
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
    precautions: "En cas d'urgence, il faut immobiliser le membre, ne pas faire saigner et évacuer la personne vers le praticien. Une morsure au cou, à la tête ou chez l'enfant, un trouble de la conscience, des saignements des gencives ou une urine noire signalent une envenimation grave : il faut évacuer immédiatement la personne. Il faut retirer bagues et bracelets avant le gonflement, et ne jamais donner d'alcool ni poser de garrot.",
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
    precautions: "Une dyspepsie avec amaigrissement, dysphagie, vomissements répétés, selles noires ou anémie est une urgence (ulcère, cancer) : il faut adresser d'urgence la personne au praticien pour une endoscopie. Le cumin et la coriandre n'ont aucune contre-indication aux doses du formulaire.",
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
    precautions: "En cas de diarrhée avec sang, fièvre, déshydratation (soif, yeux cernés, pli cutané, urines rares) ou durant plus de trois jours, il faut réhydrater la personne avec des sels de réhydratation orale et l'adresser au praticien. Pour un nourrisson, il faut le peser chaque jour ; la potion ne remplace pas la réhydratation.",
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
      remarque: "Si le remède reste inefficace à 48 heures, ne répétez pas la purge : il faut réévaluer l'examen, car une occlusion, un fécalome ou une cause médicale peut se cacher derrière la constipation.",
    },
    precautions: "Une constipation récente avec vomissements, ventre gonflé et dur, ou arrêt des gaz évoque une occlusion : c'est une urgence et il faut adresser d'urgence la personne au praticien. L'huile de ricin est interdite chez la femme enceinte, le nourrisson et la personne présentant une douleur abdominale inexpliquée. Il ne faut pas dépasser deux jours de traitement.",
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
    precautions: "Variantes documentées : l'absinthe (Artemisia) en décoction et les graines de courge écrasées. Il faut ensuite un purgatif pour évacuer les vers morts. En prévention, il faut laver les aliments et éviter l'eau stagnante.",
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
    precautions: "Un ictère, des urines noires, des selles décolorées, de la fièvre, une confusion ou une hémorragie évoquent une hépatite, une cirrhose ou un abcès : c'est une urgence et il faut adresser d'urgence la personne au praticien pour un test rapide des hépatites. Dans l'affection du foie, il faut faire bouillir la décoction pour que l'alcool s'évapore, ou remplacer la bière par de l'eau.",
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
    precautions: "Du sang dans les selles avec fièvre, déshydratation (soif, pli cutané, urines rares), des selles glairo-sanglantes abondantes ou plus de 48 heures de diarrhée évoquent une dysenterie bacillaire ou une amibiase : c'est une urgence, il faut réhydrater la personne avec des sels de réhydratation orale et l'adresser au praticien. Pour un nourrisson ou une femme enceinte, il faut adresser la personne au praticien dès le premier examen. La potion ne remplace pas la réhydratation.",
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
    precautions: "Une toux avec essoufflement, respiration rapide (30 par minute ou plus), douleur de poitrine, crachats sanglants, fièvre élevée ou cyanose est une urgence (pneumonie) : il faut adresser d'urgence la personne au praticien. Chez un nourrisson, un tirage, un geignement ou un refus de téter est aussi une urgence. Pour une toux de plus de trois semaines, il faut rechercher la tuberculose.",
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
    precautions: "Pour l'inhalation, il faut utiliser de l'eau chaude non bouillante, à distance du visage, et jamais sans surveillance chez l'enfant en raison du risque de brûlure. Une rhinite avec fièvre élevée, douleur pulsatile du visage, œdème de l'orbite ou trouble de la vue évoque une sinusite compliquée : c'est une urgence et il faut adresser d'urgence la personne au praticien.",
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
      "En crise dure, prenez une cuillerée de shepen miellé, en dose unique.",
    ],
    modePrise: {
      voie: "Inhalations pendant les crises",
      dose: "Fumigation brève + vapeur d'huile chaude",
      frequence: "Pendant les crises",
      duree: "Selon les crises",
      remarque: "Le pavot : dose unique et faible, jamais chez l'enfant.",
    },
    precautions: "Une détresse respiratoire (respiration rapide, tirage, lèvres bleues, parole impossible), une fièvre élevée avec douleur de poitrine ou une crise qui dure malgré la fumigation est une urgence : il faut adresser d'urgence la personne au praticien. La fumigation se fait dans une pièce aérée et dure peu de temps ; elle est interdite chez l'asthmatique en crise et chez le nourrisson. Le pavot se prend en une seule prise par crise et jamais chez l'enfant.",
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
      remarque: "Buvez de l'eau entre les prises et ne retenez jamais l'eau.",
    },
    precautions: "Une fièvre, une douleur lombaire, des frissons, des vomissements ou une urine trouble et fétide évoquent une pyélonéphrite : c'est une urgence et il faut adresser d'urgence la personne au praticien. Chez un homme, une femme enceinte ou un enfant, il faut adresser la personne au praticien. En cas de sang dans les urines ou de rétention, il faut pratiquer un examen.",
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
    precautions: "Des œdèmes des deux jambes avec essoufflement, une prise de poids rapide ou des urines rares évoquent une insuffisance cardiaque ou rénale : c'est une urgence et il faut adresser d'urgence la personne au praticien. La cure ne dépasse pas dix jours, et en cas de reins faibles il faut adresser la personne au praticien.",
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
    precautions: "Un sang abondant, des caillots, de la fièvre, une douleur lombaire ou des vomissements constituent une urgence : il faut adresser d'urgence la personne au praticien. Si l'hématurie persiste après la cure, ou si les urines sont rouges sans douleur après 50 ans, il faut rechercher une bilharziose par un test et une tumeur de la vessie, en adressant la personne au praticien. En cas de grossesse, il faut adresser la personne au praticien.",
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
    precautions: "Une fièvre élevée avec frissons, confusion, vomissements, douleur lombaire d'un côté ou urine fétide évoque une pyélonéphrite aiguë : c'est une urgence et il faut adresser d'urgence la personne au praticien, qui décidera de l'antibiothérapie. Chez un enfant, une femme enceinte, un homme ou une personne diabétique, il faut adresser la personne au praticien. La cure ne dépasse pas dix jours ; l'ail cru peut brûler l'estomac, il faut donc le donner au cours du repas.",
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
    precautions: "Le pavot ne doit pas être pris plus de trois jours consécutifs, car une forte dose provoque une dépression respiratoire. Une rétention aiguë d'urine est une urgence : il faut adresser d'urgence la personne au praticien.",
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
      remarque: "N'enfoncez jamais la mèche : arrêtez-vous dès que vous sentez une résistance.",
    },
    precautions: "En cas de suspicion de tympan percé (douleur vive, baisse d'audition, écoulement après un rhume), il ne faut pas poser de mèche huileuse et il faut adresser la personne au praticien. Une fièvre, une douleur intense, une rougeur derrière l'oreille, des vertiges ou une paralysie faciale évoquent une mastoïdite : c'est une urgence et il faut adresser d'urgence la personne au praticien.",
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
    precautions: "Le natron dissout le cérumen (action céruménolytique). En cas de surdité après un coup sur la tête, il faut adresser la personne au praticien.",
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
    precautions: "Il ne faut pas appliquer la pâte sur une peau lésée ni sur l'œil. Une sinusite avec fièvre élevée, œdème de l'orbite, vision double ou confusion évoque une complication orbitaire ou cérébrale : c'est une urgence et il faut adresser d'urgence la personne au praticien. Chez l'enfant, l'application doit être courte.",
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
    precautions: "Un saignement qui ne s'arrête pas après 20 minutes de compression, qui se répète chaque jour, qui touche les deux narines, qui s'accompagne d'ecchymoses ou qui survient sous anticoagulants est une urgence : il faut adresser d'urgence la personne au praticien, car il peut s'agir d'un trouble de l'hémostase. Il ne faut jamais introduire la mèche à l'aveugle et il faut faire mesurer la tension. Il ne faut pas se moucher pendant 24 heures.",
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
    precautions: "Une voix éteinte avec bruit respiratoire aigu (stridor), un tirage, une difficulté à avaler ou à respirer, une fièvre élevée ou une salivation abondante évoquent une épiglottite ou une laryngite compliquée : c'est une urgence, il faut adresser d'urgence la personne au praticien et ne rien lui faire avaler. Un enrouement de plus de trois semaines nécessite une laryngoscopie.",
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
    precautions: "Alternative documentée : un cataplasme chaud d'oignon cuit appliqué sur la gorge externe. Si la personne ne peut plus avaler sa salive, c'est une urgence : il faut adresser d'urgence la personne au praticien.",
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
      remarque: "Si le tympan est percé ou si l'oreille coule, ne versez rien et adressez la personne au praticien.",
    },
    precautions: "En cas de tympan percé ou suspecté, il ne faut pas mettre de gouttes et il faut adresser la personne au praticien. Une fièvre élevée, une douleur intense, une rougeur ou un gonflement derrière l'oreille, des vertiges ou une paralysie faciale constituent une urgence : il faut adresser d'urgence la personne au praticien. Chez un nourrisson irritable avec fièvre, il faut pratiquer un examen.",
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
    precautions: "Pour le bain de bouche antiseptique, il faut du miel (112 mL, 1/4 hin), de la bière (225 mL, 1/2 hin), du natron (28 mL, 2 ro) et de la myrrhe (28 mL, 2 ro), et se rincer 3 fois par jour pendant 5 jours. Pour une dent irrécupérable, l'extraction se fait au forceps après une anesthésie à l'encens et au pavot, avec compression de l'alvéole au miel et bain de bouche pendant 3 jours.",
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
    precautions: "Un saignement des gencives avec purpura, fièvre, ulcérations ou altération de l'état général évoque une maladie systémique ou hémorragique : c'est une urgence et il faut adresser d'urgence la personne au praticien. Il ne faut pas avaler le bain de bouche et il faut rincer la bouche à l'eau claire ensuite pour protéger l'émail. Pendant la grossesse, la myrrhe s'utilise en bain de bouche seulement et ne doit jamais être avalée.",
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
    precautions: "Une douleur irradiant dans la jambe avec faiblesse ou perte de sensibilité peut relever d'une lésion vertébrale : il faut adresser la personne au praticien.",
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
    precautions: "La myrrhe est à éviter en cas de grossesse, car elle stimule l'utérus. Une articulation rouge, chaude et gonflée avec fièvre évoque une arthrite infectieuse : c'est une urgence, il faut adresser d'urgence la personne au praticien et ne pas la masser. Une polyarthrite avec amaigrissement, fièvre ou atteinte des yeux évoque une maladie systémique : il faut adresser la personne au praticien.",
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
    precautions: "Si la crise dure plus de 5 minutes ou se répète, le pronostic est incertain (« C'est une maladie que je combattrai ») : il faut en référer au praticien responsable.",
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
    precautions: "Si l'enfant ne s'améliore pas en 24 heures, le pronostic est réservé : il faut en référer au praticien responsable. Une fontanelle déprimée signale une déshydratation grave.",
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
    precautions: "Il faut isoler l'enfant des autres enfants, car la contagiosité est reconnue par la source. Une fièvre élevée avec cou raide, somnolence, purpura (taches qui ne s'effacent pas à la pression), déshydratation ou convulsions est une urgence : il faut adresser d'urgence la personne au praticien. Chez un nourrisson de moins de trois mois avec fièvre, c'est aussi une urgence. Il ne faut pas percer les vésicules et il faut couper les ongles de l'enfant.",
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
    precautions: "Un saignement anal abondant ou répété, un amaigrissement ou une modification du transit imposent d'écarter un cancer du côlon par une coloscopie. Une hémorroïde étranglée (dure, bleue, très douloureuse), une fièvre ou une thrombose constituent une urgence : il faut adresser d'urgence la personne au praticien. Pendant la grossesse, la myrrhe s'utilise en application locale seulement.",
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
    precautions: "Le sulfate de cuivre est réservé à un usage externe et ne doit jamais être ingéré. Pour appliquer le collyre, il faut une plume d'ibis, un massage doux des paupières et une protection par un bandage de lin.",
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
    precautions: "Pour une fistule rebelle, le séton documenté consiste en un fil de lin maintenu dans le trajet pour drainer et cicatriser, changé tous les 3 jours. Un abcès chaud doit être drainé par le praticien.",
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
    precautions: "En prévention documentée, il faut un régime riche en fibres et une bonne hydratation pour supprimer la cause mécanique, c'est-à-dire l'effort de défécation.",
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
    precautions: "Des convulsions chez l'enfant, des palpitations fortes ou une respiration difficile constituent une urgence : il faut adresser d'urgence la personne au praticien. Il faut rassurer le patient, immobiliser le membre piqué, retirer bagues et bracelets et ne pas donner d'alcool. Chez un enfant de moins de cinq ans, en cas de piqûre au cou ou à la tête, ou de signes généraux dans les deux heures, il faut évacuer immédiatement la personne. Il ne faut ni inciser ni poser de garrot.",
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
    precautions: "Une somnolence marquée avec respiration lente (pavot) ou battements irréguliers (colchique, if) est une urgence : il faut adresser d'urgence la personne au praticien.",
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
    precautions: "En cas de grossesse suspectée ou confirmée (retard de règles), il ne faut poser aucun pessaire et il faut adresser la personne à la praticienne. En cas d'irritation, de brûlure ou d'écoulement après la pose, il faut retirer le pessaire, changer de matière (miel et natron sans gomme, autre recette traditionnelle) et adresser la personne à la praticienne si les signes persistent. Cette méthode traditionnelle ne protège pas des infections transmises lors du rapport et son efficacité n'est pas garantie : il faut en informer la patiente.",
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
    precautions: "Chez une personne diabétique sous traitement, il faut surveiller la glycémie en raison du risque de potentialisation. Il ne faut pas boire de bière alcoolisée pendant l'allaitement : il faut faire bouillir la décoction ou remplacer la bière par de l'eau. Si l'enfant ne prend pas de poids, il faut consulter.",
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
    precautions: "En cas de fièvre ou de douleurs pelviennes fortes, il faut consulter la praticienne. Les pessaires et les fumigations restent d'usage traditionnel, sous le contrôle de la praticienne.",
  },
  "F-073": {
    code: "F-073",
    indication: "Fécondité et grossesse, suivi du Kahun",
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
    precautions: "En cas de grossesse confirmée, il faut un suivi du praticien : la fumigation cesse et aucun pessaire ne se pose. En cas de saignement, de douleur pelvienne ou de fièvre pendant la cure, il faut adresser la personne au praticien. La fumigation se fait dans une pièce aérée, jamais pendant la grossesse.",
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
    precautions: "Une angoisse avec douleur de poitrine, essoufflement, palpitations prolongées ou malaise est une urgence : il faut éliminer une cause somatique et adresser d'urgence la personne au praticien. Des idées noires, une perte de poids ou une insomnie totale évoquent une dépression : il faut adresser la personne au praticien. Le lotus provoque une somnolence et il ne faut pas conduire après la prise.",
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
    precautions: "Des idées de mort, un projet suicidaire, un isolement complet ou un refus de se nourrir constituent une urgence : il faut adresser d'urgence la personne au praticien et ne pas laisser le patient seul. Une tristesse de plus de deux semaines avec amaigrissement évoque une dépression : il faut adresser la personne au praticien. Le lotus est interdit chez l'enfant.",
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
    precautions: "Les soins d'urgence consistent à rassurer le patient (l'anxiété aggrave l'envenimation), à immobiliser le membre mordu, à nettoyer à l'eau et au natron, à inciser légèrement si le venin est coagulant, à aspirer le venin et à poser un pansement compressif. Pour un venin hémotoxique de vipère, voir la fiche F-016.",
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
      remarque: "Surveillez pendant 48 heures : si une fièvre, une raideur de nuque, une somnolence ou des vomissements apparaît, il faut adresser la personne au praticien.",
    },
    precautions: "Ce traitement ne s'applique que si l'os est intact : tout enfoncement, écoulement clair par la plaie, le nez ou l'oreille, perte de conscience ou pupilles inégales est une urgence (fiche F-093). Il faut vérifier la vaccination antitétanique et ne pas donner de saule ni de plante qui fluidifie le sang.",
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
    precautions: "Une somnolence croissante, des vomissements répétés, des pupilles inégales, un écoulement clair par le nez ou l'oreille ou une paralysie d'un côté constituent une urgence : il faut adresser d'urgence la personne au praticien (fiche F-093). Il ne faut rien donner par la bouche si le patient somnole, ni de saule ni de pavot. Un scanner ou un avis chirurgical est décidé selon le praticien.",
  },
  "F-093": {
    code: "F-093",
    indication: "Urgence crânienne ou vitale : les gestes qui sauvent avant tout remède",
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
      voie: "Gestes d'urgence, sans remède avant la règle ABC",
      dose: "Une fois, jusqu'à l'arrivée des secours",
      frequence: "Une fois",
      duree: "Urgence — transport sans délai",
      remarque: "Appeler à l'aide ; ne pas déplacer sauf nécessité ; ne rien donner à boire à un patient inconscient.",
    },
    precautions: "La trépanation est un geste de chirurgie moderne (neurochirurgien, anesthésie, imagerie) qu'aucune pratique traditionnelle ne doit imiter. Les plantes, les prières et les gestes traditionnels viennent après la règle ABC, jamais avant.",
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
    precautions: "Une fièvre très élevée, un avortement, une bête qui ne se lève plus ou une diarrhée sanglante peuvent évoquer la peste bovine, la péripneumonie ou la trypanosomiase : il faut faire appel au vétérinaire et procéder au signalement. Il faut vérifier la vaccination du troupeau et laver les mains et les bottes entre les animaux.",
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
    precautions: "Il ne faut pas inciser un abcès fluctuant sans le vétérinaire. Une fièvre, des abcès multiples, des ganglions enflés ou une maigreur évoquent une maladie générale : il faut faire appel au vétérinaire. Il faut respecter l'hygiène de l'aidant (mains, lait, bottes).",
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
    precautions: "Un corps étranger profond, une jambe enflée et chaude, une fièvre ou une boiterie qui dure au-delà de trois jours nécessitent l'intervention du vétérinaire. Il ne faut pas faire travailler l'animal pendant la cure.",
  },
};

/* ————— Dérivation des textes du scribe (composition, preparation,
 * administration, duree) à partir des éléments structurés. ————— */

/* Une quantité de fiche, dite en clair : « q.s.p. — environ 225 mL » se lit
 * « quantité suffisante, soit environ 225 mL ». */
function quantiteDite(quantite: string): string {
  return quantite
    .replace(/^q\.s\.p\.\s*[—–]\s*/i, "quantité suffisante, soit ")
    .replace(/\s*[—–]\s*/g, ", soit ");
}

function compositionDe(elements: MedFicheElement[]): string {
  const groupes = new Map<string, string[]>();
  for (const el of elements) {
    const cle = el.groupe ?? "";
    if (!groupes.has(cle)) groupes.set(cle, []);
    groupes.get(cle)!.push(el.quantite ? `${el.nom} : ${quantiteDite(el.quantite)}` : el.nom);
  }
  return [...groupes.entries()]
    .map(([groupe, items]) => (groupe ? `${groupe} : ${items.join(", ")}` : items.join(", ")))
    .join(" ; ");
}

function administrationDe(prise: MedPrise): string {
  /* Les segments de prise passent en minuscule quand ils se joignent en une phrase. */
  const bas = (texte: string) => (texte ? texte.charAt(0).toLocaleLowerCase("fr") + texte.slice(1) : "");
  const dose = quantiteDite(prise.dose);
  const corps = [prise.voie, bas(dose), bas(prise.frequence), prise.moment ? bas(prise.moment) : ""]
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
