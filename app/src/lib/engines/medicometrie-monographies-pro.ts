/* Fiches-matières professionnelles — complément de MED_MONOGRAPHIES pour les
 * praticiens de la médecine holistique africaine (Prêtres Guérisseurs Komians,
 * Oracles Tradipraticiens Professionnels) : pour chaque ingrédient retenu dans
 * le formulaire thérapeutique (F-001 à F-090), la reconnaissance de la matière
 * première, les principes connus, la surveillance clinique à conduire pendant
 * la cure et — quand il est établi — l'usage de la matière dans les
 * pharmacopées traditionnelles africaines. L'usage africain est toujours hors
 * marque pharaonique : la marque pharaonique reste portée par
 * MED_MONOGRAPHIES (attestation). */

export type MedMonographiePro = {
  key: string;
  /** Reconnaître et choisir la matière : aspect, parties utilisées, récolte, critères de qualité, falsifications. */
  identification: string;
  /** Principes connus de la matière (phytochimie et minéralogie courantes), pour la rationale du praticien. */
  principesActifs: string[];
  /** Place de la matière dans les pharmacopées traditionnelles africaines — hors marque pharaonique. */
  usageAfricain?: string;
  /** Points de surveillance clinique pendant la cure : signes d'alerte, durées, populations à risque. */
  surveillance: string;
};

export const MED_MONOGRAPHIES_PRO: Record<string, MedMonographiePro> = {
  miel: {
    key: "miel",
    identification:
      "Miel clair à ambre, coulant à froid, sans fermentation (odeur de vin, mousse) ni cristallisation dure ; filtré sur linge pour retenir cire et débris. Préférer le miel de la saison, récolté sur cadres, à humidité basse — il coule en filet épais. Au-delà de 60 °C, le miel perd ses enzymes : on le tiédit, on ne le cuit pas.",
    principesActifs: [
      "Sucres simples (fructose et glucose ≈ 80 %) et eau (≈ 17 %) : pression osmotique qui prive les microbes d'eau",
      "Acides organiques (acide gluconique) — pH 3,2 à 4,5",
      "Glucose-oxydase : produit du peroxyde d'hydrogène au contact de la plaie dilué",
      "Flavonoïdes et composés phénoliques ; méthylglyoxal dans certains miels",
    ],
    usageAfricain:
      "Présent dans toutes les pharmacopées familiales du continent : pansement des plaies et brûlures, sirop de toux, véhicule des décoctions, matière d'offrande. Le praticien distingue le miel de la ruche (miel brut) du sirop de commerce, sans vertu.",
    surveillance:
      "Plaie : contrôler macération et odeur à chaque pansement — une plaie qui se creuse ou fétit sous le miel demande le débridement. Voie orale en grande quantité : tenir compte du diabète et de l'état dentaire. Enfant de moins d'un an : jamais de miel par voie orale (botulisme infantile).",
  },
  ricin: {
    key: "ricin",
    identification:
      "Huile pressée des graines mouchetées du ricin (Ricinus communis), claire, très visqueuse, presque inodore ; elle se distingue des huiles coupées par sa viscosité (elle coule lentement) et son indice d'acide bas. Les graines brutes et le tourteau contiennent la ricine, poison violent : on ne les emploie jamais.",
    principesActifs: [
      "Triglycérides d'acide ricinoléique (≈ 90 %) : purgatif par irritation osmotique de la muqueuse et stimulation de la motricité",
      "Glycérol et acides gras libres",
      "Ricine absente de l'huile pressée et clarifiée — présente dans le tourteau",
    ],
    usageAfricain:
      "Le ricin pousse dans tous les villages ; l'huile (huile de castor des marchés) sert de laxatif, d'huile de massage et de soin de la peau et des cheveux. Le praticien retient l'huile pressée et clarifiée, jamais le tourteau ni la graine.",
    surveillance:
      "Purgatif : compter les selles — au-delà de trois selles liquides, arrêter et réhydrater (eau sucrée salée). Jamais de purge répétée chez le jeune enfant, la femme enceinte ou le sujet déshydraté. Peau : arrêter si éruption.",
  },
  grenade: {
    key: "grenade",
    identification:
      "Écorce de racine et écorce de fruit du grenadier (Punica granatum), brun rougeâtre, cassante, très astringente — elle serre la langue. L'écorce de racine se récolte sur des arbres de plus de cinq ans, en fin de saison sèche, séchée à l'ombre. Le jus se presse du fruit mûr le jour même.",
    principesActifs: [
      "Alcaloïdes de l'écorce racinaire (pelletiérine, pseudopelletiérine) : vermifuges, toxiques à dose forte",
      "Tanins et punicalagines de l'écorce de fruit : astringents",
      "Anthocyanes et acide ellagique du jus",
    ],
    usageAfricain:
      "Le grenadier est cultivé dans les savanes et les zones soudano-sahéliennes ; la décoction d'écorce de racine ou de fruit est un remède répandu de la diarrhée, de la dysenterie et des vers intestinaux. Le praticien respecte la dose et la durée de l'écorce de racine.",
    surveillance:
      "Vermifuge : surveiller tremblements, trouble de la vue, vertiges — signes de surdosage alcaloïdique, arrêter immédiatement. Jamais au-delà de trois jours ; jamais pendant la grossesse. Diarrhée : contrôler la réhydratation, surtout chez l'enfant.",
  },
  aloe: {
    key: "aloe",
    identification:
      "Feuilles charnues, épaisses, vert gris, à marge dentée ; le gel incolore et glissant se récolte dans le limbe, à l'écart de la peau jaune (latex) qui longe la feuille. Une feuille coupée se garde quelques jours au frais ; le gel s'oxyde et brunit à l'air — on le prépare au moment du soin.",
    principesActifs: [
      "Acémannane et polysaccharides du gel : film hydratant et cicatrisant",
      "Aloïne du latex (sous la peau) : purgative et irritante — exclue du gel",
      "Enzymes, saponines et acides aminés",
    ],
    usageAfricain:
      "L'aloès des clôtures et des jardins (Aloe vera) est naturalisé dans tout le continent ; le gel frais est le remède domestique des brûlures, des coupures et des soins de peau. Le praticien n'emploie que le gel, jamais la feuille entière broyée avec son latex.",
    surveillance:
      "Brûlure : réévaluer la profondeur à 48 heures — une brûlure qui blanchit, s'étend ou s'infecte demande le praticien. Usage interne : proscrit dans ce formulaire.",
  },
  encens: {
    key: "encens",
    identification:
      "Larmes de résine blanc-jaune à verdâtre, cassantes, parfumées à la chaleur ; l'encens vrai fond sans résidu noir et brûle en fumée blanche parfumée. Préférer les larmes récentes et propres, sans sable ni terre.",
    principesActifs: [
      "Acides boswelliques (acide β-boswellique et acide acétyl-11-céto-β-boswellique) : anti-inflammatoires",
      "Huile essentielle (α-pinène, limonène, para-cymène)",
      "Résines et gommes (polysaccharides)",
    ],
    usageAfricain:
      "L'encens est une matière africaine : les Boswellia de la corne de l'Afrique (Somalie) alimentent les caravanes transsahariennes ; il est brûlé dans les maisons, les mosquées et les cérémonies et entre dans les fumigations purificatrices. Le praticien choisit l'encens vrai, non mélangé.",
    surveillance:
      "Fumigation : pièce aérée, durée brève, aucune chez l'asthmatique en crise. Poudre sur plaie : arrêter si la peau rougit. Ne pas ingérer la poudre seule.",
  },
  myrrhe: {
    key: "myrrhe",
    identification:
      "Larmes irrégulières brun-rouge, à cassure brillante, d'amertume persistante ; la myrrhe vraie s'effrite à l'ongle, se dissout dans l'alcool en liqueur brune et ne fond pas en bouche. Éviter les résines gommeuses et noires.",
    principesActifs: [
      "Furanosesquiterpènes (furanodiène, curzerène) : anti-inflammatoires et antiseptiques",
      "Gomme (polysaccharides) : émolliente",
      "Eugénol et dérivés phénoliques",
    ],
    usageAfricain:
      "Les Commiphora de la corne de l'Afrique et de l'Est produisent la myrrhe ; les résines amères de la région servent de bain de bouche, de poudre de plaie et de correctif amer des décoctions. Le praticien la reconnaît à son amertume et à sa cassure brillante.",
    surveillance:
      "Grossesse : proscrite (stimulant utérin). Muqueuses : arrêter si brûlure ou érythème. Bain de bouche : ne pas avaler.",
  },
  menthe: {
    key: "menthe",
    identification:
      "Feuilles vertes, ovales, dentées, à odeur fraîche quand on les froisse ; la menthe verte (Mentha spicata) sent plus vert que la menthe poivrée. Cueillir avant la floraison, sécher à l'ombre en bottes.",
    principesActifs: [
      "Carvone et limonène (menthe verte)",
      "Menthol et menthone (menthes poivrées)",
      "Flavonoïdes et acides phénols (acide rosmarinique)",
    ],
    usageAfricain:
      "La menthe des jardins est une plante de boisson quotidienne (thé à la menthe du Maghreb, infusions digestives) ; elle entre dans les tisanes des digestions lourdes et des rhumes. Le praticien la préfère fraîche pour les cataplasmes.",
    surveillance:
      "Inhalation : arrêter si toux ou gêne. Jeune enfant : pas d'huile essentielle à proximité du visage. Reflux gastro-œsophagien : la menthe relâche le cardia — prudence.",
  },
  cumin: {
    key: "cumin",
    identification:
      "Graines allongées, brun clair, côtelées, à odeur chaude et terreuse quand on les écrase ; les graines doivent être lourdes et non poussiéreuses. Torréfaction légère avant broyage pour libérer l'arôme.",
    principesActifs: [
      "Cuminaldéhyde (huile essentielle, 2 à 5 %) : carminatif et antispasmodique",
      "β-pinène et γ-terpinène",
      "Flavonoïdes et tanins",
    ],
    usageAfricain:
      "Le cumin est l'épice de table des cuisines nord-africaines et sahariennes ; en décoction, il est le remède du ventre gonflé du nourrisson et de la digestion lente. Le praticien l'emploie en graines fraîches.",
    surveillance: "Aucune surveillance particulière aux doses du formulaire.",
  },
  coriandre: {
    key: "coriandre",
    identification:
      "Graines rondes, jaune-brun, à côtes fines, au parfum doux et citronné quand on les froisse ; les graines vides, légères, s'éliminent par vannage.",
    principesActifs: [
      "Linalol (≈ 60 à 70 % de l'huile essentielle) : sédatif léger et antibactérien",
      "γ-terpinène et camphre (traces)",
      "Flavonoïdes et acides phénols",
    ],
    usageAfricain:
      "La coriandre est cultivée partout ; les graines entrent dans les tisanes de digestion et les mélanges d'épices. En Afrique du Nord, la poudre de graines aromatise les soupes et les potions.",
    surveillance: "Aucune surveillance particulière aux doses du formulaire.",
  },
  natron: {
    key: "natron",
    identification:
      "Mélange naturel de sels blancs (carbonate et bicarbonate de sodium, chlorure et sulfate), efflorescent au bord des lacs et des sebkhas ; goût alcalin, dissolution avec légère effervescence à l'eau chaude. Tamiser pour ôter le sable.",
    principesActifs: [
      "Carbonate et bicarbonate de sodium : alcalinisants, desséchants, céruménolytiques",
      "Chlorure et sulfate de sodium",
      "pH alcalin (≈ 9 à 10 en solution)",
    ],
    usageAfricain:
      "Le natron (« kanwa » en haoussa, « natron » des boutiques de produits traditionnels) entre dans la cuisine (tendre les légumes), les bains des nourrissons, les lavages et les purgatifs doux. Le praticien le choisit blanc et propre, et le dissout faible sur la peau.",
    surveillance:
      "Jamais de solution concentrée sur la peau lésée ni sur un nourrisson (brûlure alcaline) ; ingestion : au cours d'un repas, arrêter si douleur d'estomac. Ne pas mêler natron et vinaigre dans la même préparation (neutralisation).",
  },
  biere: {
    key: "biere",
    identification:
      "Bière de sorgho, de mil ou d'orge, trouble, douce, faiblement alcoolisée (2 à 4 %), de la fermentation du jour ; on la reconnaît à sa mousse et à son goût acidulé, sans amertume de houblon. La bière tournée (aigre, puante) se jette.",
    principesActifs: [
      "Éthanol (faible) : solvant doux des résines et conservateur",
      "Maltose et dextrines : édulcorant et nutriment",
      "Vitamines du groupe B, acides organiques et ferments",
    ],
    usageAfricain:
      "Les bières traditionnelles (dolo, tchoukoutou, bilibili, merissa…) sont des boissons de cérémonie et des véhicules de remèdes dans toute l'Afrique ; on y décocte écorces et racines amères. Le praticien choisit une bière fraîche à faible alcool et la fait bouillir dans les décoctions (l'alcool s'évapore).",
    surveillance:
      "Enfant et femme enceinte : faire bouillir la décoction ou substituer l'eau. Pas de bière alcoolisée chez le patient sous sédatif ou antidouleur (potentialisation).",
  },
  ail: {
    key: "ail",
    identification:
      "Bulbes à gousses fermes, blanches à pourpres, sans taches ni germes ; l'ail frais est lourd, sec et odorant à l'écrasement. Les gousses germées ou molles sont à rejeter.",
    principesActifs: [
      "Allicine (formée de l'alliine par l'alliinase dès que la gousse est broyée) : antibactérienne et antifongique",
      "Ajoène et disulfures de diallyle : antiagrégants plaquettaires",
      "Fructanes, sélénium, vitamine C",
    ],
    usageAfricain:
      "L'ail est universel dans les cuisines et les pharmacopées africaines : gousses crues ou en décoction contre les infections, les vers, la toux et la tension ; en cataplasme sur les abcès. Le praticien le prescrit cru et écrasé au moment de la prise.",
    surveillance:
      "Estomac sensible : brûlure, reflux — donner au cours du repas. Anticoagulants, avant une chirurgie ou une extraction dentaire : suspendre sept jours avant. Dermite de contact au cataplasme cru : arrêter.",
  },
  oignon: {
    key: "oignon",
    identification:
      "Bulbes fermes, à tuniques sèches et brillantes ; le jus fraîchement pressé pique les yeux (composés soufrés volatils). Éviter les bulbes mous ou germés.",
    principesActifs: [
      "Composés soufrés (syn-propanethial-S-oxyde, sulfures de diallyle) : antiseptiques, larmoyants",
      "Quercétine (flavonoïde) : anti-inflammatoire",
      "Fructanes",
    ],
    usageAfricain:
      "Le jus d'oignon est un remède domestique commun : gouttes de nez, friction sur le thorax des enfants enrhumés, cataplasme des piqûres et des abcès, sirop au miel pour la toux. Le praticien l'emploie cuit sur la peau, cru seulement sur les muqueuses saines.",
    surveillance:
      "Ne jamais mettre le jus cru dans l'œil. Asthme : la vapeur d'oignon peut déclencher une gêne. Peau du visage : cataplasme cuit seulement.",
  },
  soufre: {
    key: "soufre",
    identification:
      "Poudre ou morceaux jaunes, cassants, à odeur caractéristique quand on les frotte ; le soufre des pharmacopées se vend en fleur de soufre (poudre fine). Préférer la poudre lavée et tamisée.",
    principesActifs: [
      "Soufre élémentaire (S8) : transformé à la peau en acide pentathionique et en hydrogène sulfuré, antiparasitaires",
      "Propriétés kératolytiques (desquamation) et desséchantes",
    ],
    usageAfricain:
      "Les pomades soufrées se vendent sur les marchés contre la gale, les teignes et les démangeaisons ; la fleur de soufre entre dans les savons et les lotions. Le praticien la dose à 10 à 20 % dans la graisse, jamais pure.",
    surveillance:
      "Peau : sécheresse, fissures — espacer les applications ; ne pas poser sur le visage, les muqueuses ni la peau d'un nourrisson. Gale : traiter toute la famille en même temps et laver la literie.",
  },
  argile: {
    key: "argile",
    identification:
      "Terre fine, tamisée, sans sable ni matière organique, verte, grise ou blanche selon les gisements ; une argile de qualité fait une pâte lisse qui adhère sans couler. Jamais de terre de champ ou de rizière.",
    principesActifs: [
      "Silicates d'aluminium (kaolinite, montmorillonite) : adsorbants et absorbants",
      "Oxydes de fer et oligo-éléments",
      "Pouvoir de fixation des liquides et des toxines en surface",
    ],
    usageAfricain:
      "Les terres médicinales sont consommées (géophagie) et appliquées en cataplasme dans de nombreuses régions d'Afrique ; les argiles de Côte d'Ivoire, du Ghana et du Cameroun sont réputées. Le praticien retient une argile vendue pour la pharmacie, tamisée — jamais la terre du champ.",
    surveillance:
      "Cataplasme : retirer avant qu'il ne sèche et se fissure (trente minutes) ; jamais sur une plaie ouverte sans interposé de lin. Ingestion : hors de ce formulaire (occlusion intestinale possible).",
  },
  acacia: {
    key: "acacia",
    identification:
      "Larmes de gomme rondes, dures, transparentes à brun clair (« gomme arabique »), cassantes et sans odeur ; la bonne gomme se dissout dans l'eau en un gel clair et visqueux, sans dépôt sableux.",
    principesActifs: [
      "Arabinogalactane (polysaccharide) : émollient et filmogène",
      "Protéines et sels minéraux (calcium, magnésium)",
      "Acides uroniques",
    ],
    usageAfricain:
      "Les gommiers du Sénégal et du Soudan (Acacia senegal, Acacia nilotica) produisent la gomme arabique, exportée du Sahel depuis des siècles ; la gomme se mâche, se boit en eau de gomme contre la toux et la diarrhée, et entre dans les pessaires et les pansements.",
    surveillance:
      "Pessaire : retrait selon la table ; écoulement, douleur ou fièvre après la pose : renvoyer à la praticienne. Boisson : doses modérées (ballonnement).",
  },
  saule: {
    key: "saule",
    identification:
      "Feuilles étroites, allongées, vert clair au-dessus, glauques en dessous, à saveur amère et astringente ; l'écorce des jeunes rameaux est lisse et se détache en lanières. Récolter au printemps, avant la floraison.",
    principesActifs: [
      "Salicine et salicoside (prodrogues des salicylates) : antalgiques et antipyrétiques à libération lente",
      "Flavonoïdes et tanins",
    ],
    usageAfricain:
      "Le saule est une matière du bassin nilotique et de l'Afrique du Nord ; il n'est pas d'usage courant dans la pharmacopée ouest-africaine, où les praticiens retiennent les écorces amères antalgiques de leur propre lignage.",
    surveillance:
      "Allergie à l'aspirine, asthme : éviter. Saignement actif ou anticoagulants : prudence (effet salicylé). Enfant : dose moitié. Cure : pas plus de dix jours sans réévaluation.",
  },
  genievre: {
    key: "genievre",
    identification:
      "Baies petites, rondes, bleu-noir à maturité, à trois sillons, d'odeur résineuse ; les baies mûres se récoltent en automne. Les baies sèches doivent être dures et parfumées.",
    principesActifs: [
      "Huile essentielle (α-pinène, sabinène, myrcène) : diurétique et antiseptique urinaire",
      "Flavonoïdes (amentoflavone)",
      "Résines et tanins",
    ],
    usageAfricain:
      "Les genévriers d'Afrique du Nord (Atlas, Cyrénaïque) fournissent des baies employées en décoction diurétique et digestive ; en Afrique de l'Ouest, les praticiens retiennent plutôt les plantes diurétiques de leur propre lignage.",
    surveillance:
      "Cure de dix jours maximum ; reins faibles, œdème dû au cœur : renvoyer. Enfant : dose moitié.",
  },
  reglisse: {
    key: "reglisse",
    identification:
      "Racines longues, fibreuses, jaune-brun à l'intérieur, à saveur très douce et persistante ; la racine se coupe en tronçons et se casse nettement. Poudre fine, jaune pâle.",
    principesActifs: [
      "Glycyrrhizine (≈ 50 fois plus sucrée que le sucre) : anti-inflammatoire et expectorante",
      "Flavonoïdes (liquiritigénine, isoliquiritigénine)",
      "Coumarines et stérols",
    ],
    usageAfricain:
      "La réglisse est cultivée dans le bassin méditerranéen et importée dans les boutiques de thé nord-africaines ; elle adoucit les mélanges pour la toux et la voix. En Afrique subsaharienne, elle est surtout une matière d'apothicaire.",
    surveillance:
      "Cure de dix jours au plus ; au-delà : perte de potassium, hypertension, œdèmes (effet minéralocorticoïde) — arrêter. Hypertension, insuffisance cardiaque ou rénale, grossesse : proscrite.",
  },
  lotus: {
    key: "lotus",
    identification:
      "Fleurs blanches à pétales nombreux, s'ouvrant au matin et se fermant le soir, sur feuilles flottantes rondes ; la fleur séchée garde son parfum doux. Récolter la fleur entière au matin, sécher à l'ombre.",
    principesActifs: [
      "Alcaloïdes aporphiniques (nuciférine et dérivés) : sédatifs",
      "Flavonoïdes et tanins",
      "Composés volatils odorants",
    ],
    usageAfricain:
      "Le nénuphar blanc (Nymphaea lotus) croît dans les mares et les marigots de toute l'Afrique tropicale ; fleurs et rhizomes y servent d'apaisant, d'émollient et de remède du sommeil dans plusieurs traditions.",
    surveillance:
      "Somnolence : pas de conduite ni de veille après la prise du soir. Enfant : non prescrit. Grossesse : éviter par prudence (données insuffisantes).",
  },
  fenugrec: {
    key: "fenugrec",
    identification:
      "Graines losangiques, jaune-brun, dures, à odeur de céleri et de foin quand on les écrase ; l'enveloppe se fend à la cuisson. Graines propres, sans moisissure, de l'année.",
    principesActifs: [
      "Galactomannanes (fibres) : émollientes, ralentissent l'absorption des sucres",
      "Saponines stéroïdiques (diosgénine, gitogénine)",
      "Trigonelline et coumarines",
    ],
    usageAfricain:
      "Le fenugrec (« helba ») est une grande plante de la pharmacopée familiale nord-africaine et saharienne : bouillie lactée des mères qui allaitent, cataplasme des abcès, sirop de la toux ; il gagne les marchés ouest-africains. Le praticien le fait bouillir pour corriger son amertume.",
    surveillance:
      "Diabétique sous insuline ou antidiabétique : surveiller la glycémie (potentialisation). Allergie aux légumineuses : prudence. Grossesse : pas de fortes doses (effet utérin rapporté).",
  },
  moringa: {
    key: "moringa",
    identification:
      "Huile claire, presque incolore, fluide, douce, sans odeur rance ; les graines se pressent à froid. L'huile de moringa se conserve longtemps sans tourner — c'est son signe de qualité.",
    principesActifs: [
      "Triglycérides d'acide oléique (≈ 70 %) : huile stable et pénétrante",
      "Acide béhénique et tocophérols",
    ],
    usageAfricain:
      "Le moringa (Moringa oleifera, « nebadaye » au Sénégal, « arbre de vie » ailleurs) est l'un des arbres les plus utiles d'Afrique de l'Ouest : feuilles en sauce, graines pour clarifier l'eau, huile pour la peau et les cheveux. Le praticien lui préfère l'huile pressée à froid.",
    surveillance:
      "Oreille : vérifier l'intégrité du tympan avant toute mèche (suspicion de perforation : pas de gouttes). Peau : arrêter si éruption.",
  },
  cuivre: {
    key: "cuivre",
    identification:
      "Cristaux bleus, translucides, au goût métallique et astringent ; le sulfate de cuivre se dissout dans l'eau en une solution bleue. Le produit du commerce est le sulfate pentahydraté.",
    principesActifs: [
      "Ions cuivre (Cu2+) : astringents, antiseptiques et précipitants des protéines",
      "Sulfate : acidifiant léger",
    ],
    surveillance:
      "Œil : ne poser qu'une goutte de solution filtrée, jamais de cristaux ni de poudre ; arrêter si douleur, œdème de la cornée ou baisse de la vue. Jamais par voie orale (vomissements, hémorragie digestive).",
  },
  cire: {
    key: "cire",
    identification:
      "Cire jaune d'alvéoles, douce à l'ongle, à odeur de miel et de propolis ; elle fond à 62–65 °C et se distingue de la paraffine (qui fume, sans odeur) et de la stéarine (cassante).",
    principesActifs: [
      "Esters d'acides gras (palmitate de myricyle) et hydrocarbures",
      "Acides gras libres",
      "Propolis et pigments de la cire jaune",
    ],
    usageAfricain:
      "La cire des ruches africaines est la matière des onguents, des bougies et des modelages rituels ; unie au beurre de karité, elle forme les pommades des marchés.",
    surveillance:
      "Fondre au bain-marie, jamais bouillir (pique la peau). Peau : arrêter si éruption (allergie à la propolis).",
  },
  graisse: {
    key: "graisse",
    identification:
      "Graisse de bœuf ou d'oie fondue et clarifiée, blanche, sans brûlure, ferme à température ambiante, d'odeur neutre ; une graisse rance sent fort et pique. Le beurre de karité est l'équivalent végétal.",
    principesActifs: [
      "Triglycérides (acides oléique, stéarique, palmitique)",
      "Vitamines liposolubles (A, D, E) selon l'animal",
    ],
    usageAfricain:
      "Le beurre de karité (Butyrospermum parkii) tient en Afrique de l'Ouest la place de la graisse animale : corps des pommades, soin de la peau du nourrisson, véhicule des poudres médicinales. Le praticien substitue karité et graisse dans les onguents selon la matière disponible.",
    surveillance:
      "Plaie souillée : nettoyer avant toute pommade grasse (la graisse scelle les microbes). Graisse rance : jeter. Peau : arrêter si éruption.",
  },
  farine_orge: {
    key: "farine_orge",
    identification:
      "Farine grossière, blanc cassé, à odeur de son ; l'orge de la saison Peret se moud au moment. Une farine humide ou moisie (taches, odeur) se rejette.",
    principesActifs: [
      "Amidon (gel de l'amidon à la cuisson)",
      "β-glucanes (fibres solubles)",
      "Protéines et vitamines du groupe B",
    ],
    usageAfricain:
      "En Afrique de l'Ouest, les farines de mil, de sorgho et de maïs tiennent la place de l'orge dans les pâtes et les bouillies ; elles conviennent aux mêmes usages de pansement et de nourriture du malade.",
    surveillance: "Sans moisissure ni charançon ; bouillie donnée tiède, jamais brûlante.",
  },
  farine_bled: {
    key: "farine_bled",
    identification:
      "Farine blanche, douce, collante quand on la pétrit ; farine sèche, sans grumeaux ni odeur. La farine de mil ou de maïs se substitue à l'identique.",
    principesActifs: [
      "Amidon et gluten (gliadine, gluténine) : liant",
      "Pentosanes (fibres)",
      "Protéines",
    ],
    usageAfricain:
      "Farine de blé des villes et farines locales de mil, de maïs et de manioc s'emploient de même manière dans les cataplasmes et les pâtes dentaires ; le praticien retient la farine la plus collante.",
    surveillance: "Sans moisissure ; peau : rincer à l'eau tiède avant que la pâte ne durcisse.",
  },
  vinaigre: {
    key: "vinaigre",
    identification:
      "Liquide acide, limpide, ambré, d'odeur piquante ; le vinaigre de vin ou de bière se distingue de l'acide synthétique, plus agressif. Se garde en amphore bouchée.",
    principesActifs: [
      "Acide acétique (4 à 8 %) : antiseptique, astringent, solvant",
      "Acides organiques (malique, tartrique)",
      "Polyphénols",
    ],
    usageAfricain:
      "Le vinaigre de vin de palme, de canne ou de mil est courant ; on s'en sert pour les gargarismes, les lotions et la conservation. Le praticien le dilue toujours pour la peau et les muqueuses.",
    surveillance:
      "Gargarisme : ne pas avaler ; dents : rincer à l'eau claire après (érosion de l'émail). Plaie : dilution obligatoire, sinon nécrose.",
  },
  pavot: {
    key: "pavot",
    identification:
      "Graines bleu-noir, rénitentes (elles se renversent), à coque qui s'ouvre par un opercule ; le latex est blanc puis brunit. Matière comptée et gardée sous clef.",
    principesActifs: [
      "Alcaloïdes du latex : morphine, codéine, thébaïne, papavérine, noscapine (analgésiques, sédatifs, antitussifs)",
      "Graines : alcaloïdes à l'état de traces, lipides",
      "Mucilages de l'enveloppe",
    ],
    usageAfricain:
      "Le pavot n'entre pas dans la pharmacopée traditionnelle africaine ; c'est une matière à licence, contrôlée dans la plupart des pays. Le praticien ne l'emploie que s'il détient licitement la matière première ; sinon il retient l'antalgique de sa propre tradition.",
    surveillance:
      "Compter la respiration et la conscience avant et après la prise — fréquence inférieure à 12 par minute, somnolence profonde, pupilles en tête d'épingle : URGENCE. Jamais chez l'enfant, le nourrisson, la femme qui allaite, le sujet asthmatique. Pas plus de trois jours.",
  },
  sel: {
    key: "sel",
    identification:
      "Cristaux blancs ou grisâtres, durs, à saveur salée franche ; le sel marin gris (non blanchi) garde ses oligo-éléments. Tamiser le gros sel avant dissolution.",
    principesActifs: [
      "Chlorure de sodium (≈ 97 %) : asséchant et antiseptique par hypertonie",
      "Magnésium et calcium (traces)",
    ],
    usageAfricain:
      "Le sel de mer et le sel gemme sont des marchandises universelles : solutions de lavage, gargarismes, bains de bouche et conservation. Le praticien préfère le sel gris non raffiné.",
    surveillance:
      "Lavage : ne pas avaler ; plaie crue : solution faible (une pincée par litre). Hypertension : boisson salée proscrite.",
  },
  absinthe: {
    key: "absinthe",
    identification:
      "Sommités fleuries et feuilles gris-vert, soyeuses, à odeur camphrée et saveur très amère ; récolter au début de la floraison, sécher à l'ombre. La poudre est verte et amère.",
    principesActifs: [
      "Thuyone (α et β) : neurotoxique à dose forte, vermifuge",
      "Absinthine et lactones sesquiterpéniques : amères et fébrifuges",
      "Flavonoïdes et camphre",
    ],
    usageAfricain:
      "Le genre Artemisia est représenté en Afrique par l'armoise annuelle (Artemisia annua), cultivée pour les accès fébriles ; les praticiens distinguent les espèces : l'absinthe (Artemisia absinthium), plus riche en thuyone, est plus toxique et se réserve aux vers et à l'adulte.",
    surveillance:
      "Tremblements, convulsions, trouble de la vue : surdosage en thuyone — arrêter. Jamais pendant grossesse et allaitement. Maladie du foie ou obstruction biliaire : renvoyer. Cure : deux semaines au plus.",
  },
  resine: {
    key: "resine",
    identification:
      "Résine coulante, claire à brun clair, à odeur de térébenthine ; elle durcit à l'air en masses cassantes. Chauffer doucement, sans bouillir, pour la rendre coulante.",
    principesActifs: [
      "Terpènes (α- et β-pinène, limonène) : antiseptiques et pénétrants",
      "Acides résiniques (acide térébenthique)",
      "Composés phénoliques",
    ],
    usageAfricain:
      "Les térébinthes d'Afrique du Nord (Pistacia terebinthus, Pistacia atlantica) et les pistachiers du Sahel exsudent des résines employées en bain de bouche, en poudre de plaie et en onguent. Le praticien retient la résine claire et parfumée.",
    surveillance:
      "Résine chauffée : brûlure — tiédir au bain-marie. Peau : arrêter si éruption. Ne pas ingérer la résine pure.",
  },
  olive: {
    key: "olive",
    identification:
      "Huile jaune-vert, limpide, à odeur fruitée ; l'huile d'olive vierge extra se reconnaît à son acidité basse et à son goût poivré en gorge. Rance (odeur de crayon) : jeter.",
    principesActifs: [
      "Triglycérides d'acide oléique (70 à 80 %) : huile stable",
      "Polyphénols (oleuropéine, tyrosol) et tocophérols",
      "Acides gras libres (moins de 0,8 % pour la vierge extra)",
    ],
    usageAfricain:
      "L'olivier est un arbre d'Afrique du Nord ; en Afrique de l'Ouest, le praticien lui substitue l'huile de palme rouge, l'huile de coco ou le beurre de karité fondu — mêmes usages de véhicule et d'émollient.",
    surveillance:
      "Oreille : vérifier le tympan. Peau : arrêter si éruption. Ne pas chauffer au point de fumer.",
  },
  eau: {
    key: "eau",
    identification:
      "Eau claire, sans odeur ni goût, filtrée sur linge puis bouillie à gros bouillon pendant une minute ; l'eau de pluie recueillie propre convient aussi. L'eau stagnante du champ et de la mare est exclue.",
    principesActifs: [
      "Sans principe actif : solvant universel et véhicule",
      "Minéraux dissous selon la source",
      "Chaleur : tiède pour le ventre, fraîche pour le front",
    ],
    usageAfricain:
      "Partout en Afrique, l'eau de boisson se filtre, se fait bouillir ou se purifie (graines de moringa, alum) ; le praticien fait bouillir l'eau de toute potion et de tout lavage de plaie.",
    surveillance:
      "Source et propreté : toujours bouillie pour la plaie ; déshydratation : boire par petites gorgées fréquentes.",
  },
};

/** Fiche professionnelle d'un ingrédient — nulle si la clef est inconnue. */
export function monographieProDe(key: string): MedMonographiePro | null {
  return MED_MONOGRAPHIES_PRO[key] ?? null;
}
