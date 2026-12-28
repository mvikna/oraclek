/* Formation — jalons par public et exercices corrigés du manuel
 * Pratique Oraculaire Kémite (Maison de Vie IKNA, 2026), classés par activité.
 * Généré depuis le manuel : ne pas modifier à la main. */

export type Exercice = { numero: number; chapitre: number; enonce: string; correction: string };
export type Jalon = { apprenti: string; praticien: string; maitre: string };
export type ActiviteFormation = { key: string; label: string; chapitres: string; jalons: Jalon[]; exercices: Exercice[] };

export const NIVEAUX: { key: string; label: string; description: string }[] = [
  { key: "apprenti", label: "Apprenti", description: "Apprend à observer, à nommer, à peser, à consigner ; il ne prescrit pas seul." },
  { key: "praticien", label: "Praticien professionnel", description: "Examine, lit, prépare et suit ; il connaît ses limites et oriente." },
  { key: "maitre", label: "Maître formateur", description: "Transmet, corrige, évalue et garantit la lignée ; il sait ce qui s'enseigne et ce qui se scelle." },
];

export const ATELIERS: { public: string; atelier: string; objectif: string }[] = [
  { public: "Primaire", atelier: "Le corps, la nuit, le jour", objectif: "Observer, nommer, dessiner, compter." },
  { public: "Collège", atelier: "Mesurer et convertir", objectif: "Unités, doses, recettes." },
  { public: "Lycée", atelier: "La consultation complète", objectif: "Les dix étapes, le dossier." },
  { public: "Université", atelier: "Formaliser, vérifier, implémenter", objectif: "Tables, automatisation, charte." },
  { public: "Famille", atelier: "La pharmacie familiale", objectif: "Recettes, précautions, alertes." },
];

export const CHARTE_CONSEIL: string[] = [
  "Le conseil est donné par un praticien formé ou par un automate à tables publiées.",
  "Le conseil ne promet pas la guérison.",
  "Le conseil respecte contre-indications et interactions.",
  "Le conseil oriente en cas de signe de danger.",
  "Le conseil est vérifié et corrigé.",
];

export const ACTIVITES_FORMATION: ActiviteFormation[] = [
  {
    key: "fondements", label: "Les Fondements", chapitres: "Chapitres 1 à 5",
    jalons: [
      { apprenti: "L'apprenti retient les trois lectures comme trois cases : le corps, la nuit, le jour", praticien: "Le praticien énonce la chaîne mesurer–lire–agir et sait quelle lecture relève de quel chapitre", maitre: "Le maître formateur situe la triple lecture dans l'épistémologie animiste et distingue mesure, signe et acte" },
    ],
    exercices: [
      { numero: 1, chapitre: 1, enonce: "Définir la médecine animiste africaine en une phrase et citer ses trois lectures", correction: "C'est la médecine qui rétablit l'harmonie des quatre composantes de l'être en lisant le corps, la nuit et le ciel. Les trois lectures sont l'examen clinique, l'oniroscopie et la lecture du moment" },
      { numero: 2, chapitre: 1, enonce: "Pourquoi la lecture du corps ne suffit-elle pas ? Donner un exemple où la nuit ou le ciel change la conduite", correction: "Parce que le corps montre l'état présent, non ce qui se prépare ni le moment de l'acte. Un patient peut présenter une fatigue sans lésion : le songe répété d'eau trouble oriente vers un déséquilibre rénal à explorer ; un jour néfaste conduit à reporter un acte non urgent. La lecture du corps dit où ; la nuit et le ciel disent quand et dans quel sens agir" },
      { numero: 3, chapitre: 1, enonce: "Énoncer les trois gestes de la chaîne et expliquer pourquoi l'ordre est obligatoire", correction: "Mesurer, lire, agir. Mesurer sans lire est un chiffre mort ; lire sans mesure est une devinette ; agir sans lecture est une improvisation. L'ordre garantit que chaque conclusion est appuyée sur une observation et que chaque action est appuyée sur une conclusion" },
      { numero: 4, chapitre: 2, enonce: "Nommer les quatre composantes de l'être et donner, pour chacune, un signe d'harmonie et un signe de rupture", correction: "Khat (corps) : force et appétit ; douleur et fièvre. Ib (cœur) : lucidité et sommeil ; confusion et angoisse. Ka (énergie) : vitalité et chaleur ; fatigue et froid. Akh (esprit) : espoir et lien ; désespérance et isolement" },
      { numero: 5, chapitre: 2, enonce: "Qu'est-ce qu'un métou ? Pourquoi la doctrine des métou dépasse-t-elle l'anatomie ?", correction: "Un métou est un canal qui parcourt le corps et véhicule l'air, l'eau, le sang et les substances vitales. Il est aussi la voie de communication entre le microcosme et le macrocosme : son obstruction a un sens pathologique et symbolique. Le traitement vise donc la circulation, non seulement l'organe" },
      { numero: 6, chapitre: 2, enonce: "Expliquer la phrase : « la santé n'est pas l'absence de maladie ». Donner un exemple", correction: "La santé est une harmonie mesurable entre les quatre composantes, le milieu et le moment. On peut être malade sans lésion visible — fatigue, deuil, déséquilibre — et porteur d'une lésion sans être malade. Le diagnostic doit donc tenir compte du vécu et du contexte, non seulement de l'organe. 10 2 L'être et ses quatre composantes Lire les quatre composantes La main sur le corps, la main sur le cœur : le praticien écoute ce que le malade ne dit pas" },
      { numero: 7, chapitre: 3, enonce: "Citer les trois principaux papyrus médicaux et donner leur spécialité", correction: "Edwin Smith : traumatologie, 48 cas. Ebers : 877 prescriptions, médecine interne. Kahun : gynécologie, obstétrique et médecine vétérinaire" },
      { numero: 8, chapitre: 3, enonce: "Calculer la fenêtre temporelle du corpus et le nombre de cas documentés", correction: "La fenêtre va de 1825 à 450 av. J.-C., soit 1375 ans. Les cas documentés dépassent 1500 : 48 + 877 + 260 + les recueils secondaires" },
      { numero: 9, chapitre: 3, enonce: "Qu'est-ce que la Maison de Vie ? Pourquoi est-elle un modèle pour l'enseignement actuel ?", correction: "C'est l'institution qui articule bibliothèque, clinique et atelier : on y copie les textes, on y soigne, on y forme. Elle est un modèle parce qu'elle apprend en faisant, vérifie en enseignant et transmet en corrigeant" },
      { numero: 10, chapitre: 4, enonce: "Convertir 30 g et 1 litre en unités pharaoniques", correction: "30 g = 3,3 kité = 0,33 deben. 1 litre = 2,2 hin = 71 ro" },
      { numero: 11, chapitre: 4, enonce: "Une recette demande 2 cuillères à café de plante pour 25 cl d'eau. Donner les équivalences", correction: "2 cuillères à café = 10 ml = 0,71 ro. 25 cl = 250 ml = 17,8 ro = 0,56 hin" },
      { numero: 12, chapitre: 4, enonce: "Écrire la posologie complète d'une infusion de 20 g par litre, 3 tasses par jour, 5 jours", correction: "Dose : 20 g (2,2 kité) pour 1 litre (2,2 hin ; 71 ro). Fréquence : 3 tasses de 250 ml par jour. Durée : 5 jours. Voie : orale. Moment : avant les repas. Contrôle : 48 heures ; arrêter si aggravation" },
      { numero: 13, chapitre: 5, enonce: "Quelles sont les deux voies divinatoires intégrées dans ce livre, et à quelle question ré- pond chacune ?", correction: "L'Onirométrie (songe) répond à la question « ce qui se prépare » ; la Stel- lométrie (ciel) répond à la question « quand agir »" },
      { numero: 14, chapitre: 5, enonce: "Qu'est-ce qui distingue l'ouvert du scellé, et pourquoi cette distinction protège-t-elle le praticien ?", correction: "L'ouvert se mesure, se transmet et se vérifie : corps, songe, ciel, plantes, doses, calendriers. Le scellé engage un contrat avec les puissances vivantes et exige l'ini- tiation. La distinction permet au praticien de savoir ce qu'il peut faire seul, ce qu'il doit faire avec un maître et ce qu'il doit refuser. 23 DEUXIÈME PARTIE La Stellométrie Astromancie pharaonique : lire le ciel pour dater l'acte ⋄" },
    ],
  },
  {
    key: "stellometrie", label: "Stellométrie", chapitres: "Chapitres 6 à 8",
    jalons: [
      { apprenti: "L'apprenti convertit un numéro de jour en mois et en décan", praticien: "Le praticien calcule le décan de n'importe quelle date et vérifie par la table", maitre: "Le maître discute la variation des étalons et la précision du calendrier" },
      { apprenti: "L'apprenti retient le triplet : décan, lune, jour", praticien: "Le praticien calcule d, c, [ et I, et classe le jour", maitre: "Le maître formateur discute la formalisation de I(j), la pondération et les limites du modèle" },
      { apprenti: "L'apprenti récite les six étapes de la consultation", praticien: "Le praticien mène une consultation stellaire complète et énonce une réponse conditionnelle", maitre: "Le maître discute la responsabilité de la parole oraculaire et ses limites" },
    ],
    exercices: [
      { numero: 15, chapitre: 6, enonce: "Convertir le 82e jour de l'année en mois, jour du mois et décan", correction: "M = ⌈82/30⌉ = 3, D = 82 − 60 = 22, c = ⌈82/10⌉ = 9. Le 22 du troisième mois, décan 9" },
      { numero: 16, chapitre: 6, enonce: "Convertir le 300e jour de l'année", correction: "M = ⌈300/30⌉ = 10, D = 300 − 270 = 30, c = ⌈300/10⌉ = 30. Le 30 du dixième mois, décan 30" },
      { numero: 17, chapitre: 6, enonce: "Que sont les jours épagomènes et pourquoi sortent-ils du décompte des décans ?", correction: "Ce sont les cinq jours ajoutés après les douze mois de trente jours pour obtenir 365 jours. Ils sortent du décompte des décans parce que les décans couvrent 360 jours ; les cinq jours restants forment une marge du calendrier, affectée à part" },
      { numero: 18, chapitre: 7, enonce: "Calculer I(j) pour ID = +2, IL = +1, C = 0, et classer", correction: "I = 2 × 2 + 1 + 0 = 5, donc faste. Le triplet est (D9, croissant, faste) si la phase est croissant" },
      { numero: 19, chapitre: 7, enonce: "Calculer I(j) pour ID = −2, IL = −1, C = −1, et classer", correction: "I = 2 × (−2) + (−1) + (−1) = −6, donc funeste. On évite les actes non urgents" },
      { numero: 20, chapitre: 7, enonce: "Quelle est la différence entre un jour funeste et un jour névralgique ?", correction: "Funeste : I ≤ −3, on évite les actes non urgents. Névralgique : −3 < I < 3, on agit avec attention et préparation. Dans les deux cas, l'urgence prime" },
      { numero: 21, chapitre: 8, enonce: "Citer les six étapes de la consultation oraculaire", correction: "Recevoir (identité, demande, délai, contexte), choisir la voie, lire le signe, croiser avec le corps et l'autre voie, énoncer clairement et conditionnellement, vérifier par les suites" },
      { numero: 22, chapitre: 8, enonce: "Pourquoi la réponse oraculaire n'est-elle jamais un verdict ?", correction: "Parce qu'elle dit une direction, une condition et un risque, non un destin. Elle laisse au client la liberté de décider, ne promet pas la guérison et ne prédit pas la mort. 33 TROISIÈME PARTIE L'Onirométrie Oniromancie pharaonique : lire la nuit pour entendre le signe ⋄" },
    ],
  },
  {
    key: "onirometrie", label: "Onirométrie", chapitres: "Chapitres 9 à 11",
    jalons: [
      { apprenti: "L'apprenti distingue le songe-message du songe-écho", praticien: "Le praticien classe un songe selon son origine et choisit le traitement adapté", maitre: "Le maître discute la doctrine du sommeil et sa place dans la clinique" },
      { apprenti: "L'apprenti tient un carnet de songes daté", praticien: "Le praticien applique les quatre étapes et calcule l'indice d'orientation", maitre: "Le maître discute la reproductibilité de la lecture et ses conditions" },
      { apprenti: "L'apprenti retient les trois classes : message, écho, cauchemar", praticien: "Le praticien applique les quatre étapes et calcule l'indice d'orientation", maitre: "Le maître formateur discute la validité de l'indice et les conditions de la vérification" },
    ],
    exercices: [
      { numero: 23, chapitre: 9, enonce: "Distinguer le songe-message du songe-écho et donner deux critères de reconnaissance du message", correction: "Le songe-message est un signe adressé par l'énergie du monde ; le songe- écho est le recyclage des actes du jour. Le message se reconnaît à sa clarté, sa répétition, son intensité émotionnelle et son moment — les heures tranquilles de fin de nuit" },
      { numero: 24, chapitre: 9, enonce: "Pourquoi un songe spectaculaire peut-il n'être qu'un écho ?", correction: "Parce que la classe se juge à l'origine, non à l'apparence. Un songe specta- culaire peut recycler les images fortes de la journée ; il se note, mais il ne se surinterprète pas" },
      { numero: 25, chapitre: 10, enonce: "Calculer l'indice d'orientation pour F = 12, D = 4, N = 0", correction: "T = 16, I = (12 − 4)/16 = 0, 5. Nuit favorable, à mi-chemin entre neutre et très favorable" },
      { numero: 26, chapitre: 10, enonce: "Calculer I pour F = 3, D = 9, N = 0, et interpréter", correction: "T = 12, I = (3 − 9)/12 = −0, 5. Nuit défavorable : on renforce la protection et l'on traite le songe comme un avertissement" },
      { numero: 27, chapitre: 11, enonce: "Pourquoi l'annulation d'un songe défavorable ne contredit-elle pas sa valeur de signe ?", correction: "Parce que le songe est un avertissement : il signale un déséquilibre à corri- ger. L'annulation désarme la charge du songe sans nier son message ; elle est la correction, non le déni" },
      { numero: 28, chapitre: 11, enonce: "Quels sont les quatre contrôles de la lecture d'un songe ?", correction: "Consigner (date, heure, récit brut), classer (message, écho, cauchemar), peser (indice d'orientation), croiser (corps, ciel, contexte). 43 QUATRIÈME PARTIE L'Archimétrie Ingénierie architecturale : mesurer, tracer, bâtir selon Maât ⋄" },
    ],
  },
  {
    key: "archimetrie", label: "Archimétrie", chapitres: "Chapitres 12 à 15",
    jalons: [
      { apprenti: "L'apprenti trace un angle droit à la corde et nomme les cinq types de triangles", praticien: "Le praticien calcule une aire par Héron et une pente par tangente, et vérifie deux fois", maitre: "Le maître discute la correction d'attribution du théorème dit de Pythagore et la place du" },
      { apprenti: "L'apprenti convertit les paumes et les doigts en coudées", praticien: "Le praticien calcule un seked et en déduit l'angle d'une face", maitre: "Le maître discute la standardisation des étalons et la précision des alignements" },
      { apprenti: "L'apprenti trace un rectangle d'or et reconnaît le triangle 3-4-5", praticien: "Le praticien mesure un rapport sur un plan et le compare aux valeurs de référence", maitre: "Le maître discute la différence entre proportion vérifiable et interprétation symbolique" },
      { apprenti: "L'apprenti calcule le volume d'une pyramide et convertit les coudées cubes", praticien: "Le praticien établit un devis en trois lignes et contrôle la stabilité d'un mur", maitre: "Le maître discute les limites des règles empiriques et le passage au calcul de structure" },
    ],
    exercices: [
      { numero: 29, chapitre: 12, enonce: "Vérifier le théorème du triangle rectangle pour le triangle 3-4-5, puis calculer l'hypoténuse d'un triangle rectangle de côtés 6 et 8", correction: "Étape 1 : pour 3-4-5, ]2 = 25 et [2 + \\2 = 9 + 16 = 25 : le triangle est rectangle, ce qui fonde l'usage de la corde à 13 nœuds. Étape 2 : pour [ = 6 et \\ = 8, ] = √36 + 64 = √100 = 10. Étape 3 : le triplet (6, 8, 10) est le double du triplet sacré (3, 4, 5) ; toute homothétie conserve le caractère rectangle, car 𝜆2 ]2 = 𝜆2 [2 + 𝜆2 \\2" },
      { numero: 30, chapitre: 12, enonce: "Une parcelle est bornée par trois repères distants de 13, 14 et 15 m. Calculer son aire", correction: "Demi-périmètre : m = (13 + 14 + 15)/2 = 21. Aire : 𝒜 = √21 × 8 × 7 × 6 = √7056 = 84 m2 . Aucun angle n'a été mesuré : c'est l'intérêt de la formule de Héron pour les parcelles bornées par trois repères quelconques" },
      { numero: 31, chapitre: 12, enonce: "Un édifice projette une ombre de 30 m quand le soleil est à 40∘ au-dessus de l'horizon. Quelle est sa hauteur ?", correction: "Le sol, l'ombre et l'édifice forment un triangle rectangle d'angle au sol 𝜃 = 40∘, l'ombre L = 30 m étant le côté adjacent et la hauteur H cherchée le côté opposé. Donc H = L × tan 𝜃 = 30 × 0,839 ≈ 25,2 m. Vérification : l'angle dépasse 30∘, donc la hauteur dépasse 30 × 0,577 ≈ 17,3 m, et reste inférieure à celle qu'on obtiendrait à 45∘ (30 m)" },
      { numero: 32, chapitre: 13, enonce: "Convertir 3 coudées, 2 paumes et 3 doigts en centimètres", correction: "3 coudées = 3 × 52,3 = 156,9 cm ; 2 paumes = 2 × 7,47 = 14,94 cm ; 3 doigts = 3 × 1,87 = 5,61 cm. Total : 156,9 + 14,94 + 5,61 = 177,45 cm, soit environ 1,77 m" },
      { numero: 33, chapitre: 13, enonce: "Une pyramide a une base de 200 coudées et une hauteur de 150 coudées. Calculer son seked et l'angle de sa face. 100", correction: "Demi-base : 100 coudées. Seked : m = × 7 = × 7 ≈ 4,67 paumes, soit 150 3 4 paumes et 2,67 doigts (environ 4 paumes 2 doigts 2/3). Angle : 𝜃 = arctan(150/100) = arctan(1,5) ≈ 56,31∘ . Contrôle : un seked plus petit qu'à Khéops (5,5) donne un angle plus fort, ce qui est cohérent" },
      { numero: 34, chapitre: 13, enonce: "Pourquoi l'orientation d'un temple n'est-elle pas un choix décoratif ?", correction: "Parce qu'elle est fonctionnelle et symbolique : fonctionnelle, elle règle la pénétration de la lumière aux solstices et aux levers héliaques, donc le climat et le calen- drier du sanctuaire ; symbolique, elle inscrit le bâtiment dans l'ordre cosmique de Maât. Une erreur d'orientation détruirait les deux à la fois" },
      { numero: 35, chapitre: 14, enonce: "Construire le triplet pythagoricien correspondant à g = 4 et h = 1, puis vérifier qu'il est bien rectangle", correction: "[ = 16 − 1 = 15, \\ = 2 × 4 × 1 = 8, ] = 16 + 1 = 17. Vérification : 152 + 82 = 225 + 64 = 289 = 172 . Le triplet (8, 15, 17) est bien rectangle" },
      { numero: 36, chapitre: 14, enonce: "Une salle rectangulaire mesure 12 coudées de large et 19, 4 coudées de long. Quel rapport cela suggère-t-il ?", correction: "19,4/12 ≈ 1,617, très proche de 𝜑 ≈ 1,618. La salle est donc un rectangle d'or à moins de 0, 1 % près. Prudence : une seule mesure ne prouve pas l'intention ; il faut la recouper par d'autres dimensions du bâtiment" },
      { numero: 37, chapitre: 14, enonce: "Quelle est la diagonale d'un carré de côté 7 coudées ?", correction: "^ = 7√2 ≈ 7 × 1,4142 = 9,90 coudées, soit environ 9 coudées et 5 doigts. Ce type de report servait à passer du carré au rectangle de même aire ou de double aire" },
      { numero: 38, chapitre: 15, enonce: "Calculer le volume d'une pyramide à base carrée de côté B = 12 coudées et de hauteur H = 8 coudées, puis l'exprimer en mètres cubes", correction: "Aire de la base : B2 = 144 coudées carrées. Volume : V = × 144 × 8 = 384 3 1 coudées cubiques. Conversion : 384 × 0,143 ≈ 54,9 m3 . Vérification : sans le facteur, le 3 prisme de même base et de même hauteur vaudrait 1152 coudées cubes, soit exactement trois fois le volume trouvé" },
      { numero: 39, chapitre: 15, enonce: "Un massif de 1000 m3 de calcaire doit être déplacé. Quelle masse représente-t-il, et com- bien de jours pour 100 ouvriers à 2 t/jour et par ouvrier ?", correction: "Masse : 1000×2,3 = 2300 tonnes. Capacité journalière : 100×2 = 200 t/jour. Durée : 2300/200 = 11,5 jours, soit environ douze jours ouvrés. Vérification : l'ordre de grandeur est cohérent — un millier de mètres cubes de pierre représente quelques milliers de tonnes, ce qui exige des semaines pour une équipe de cent personnes" },
      { numero: 40, chapitre: 15, enonce: "Pourquoi le seked est-il aussi un contrôle de stabilité ?", correction: "Parce qu'il fixe l'angle de la face par rapport à l'horizontale. Si cet angle dépasse l'angle de talus naturel du matériau, la face glisse ; s'il est trop faible, la pyramide s'élève mal et le volume croît inutilement. Le seked est donc à la fois une mesure de pente et une limite de stabilité. 59 CINQUIÈME PARTIE La Médicométrie Ingénierie médicale : examiner, réparer, soulager le corps — hommes et animaux ⋄" },
    ],
  },
  {
    key: "medicometrie", label: "Médicométrie", chapitres: "Chapitres 16 à 27",
    jalons: [
      { apprenti: "L'apprenti retient les cinq gestes : regarder, demander, toucher, sentir, écouter", praticien: "Le praticien applique les cinq temps et énonce le triple verdict avec ses seuils", maitre: "Le maître formateur discute la formalisation R = ` ⋅ a ⋅ ℎ et ses limites cliniques" },
      { apprenti: "L'apprenti apprend à nettoyer une petite plaie et à demander de l'aide", praticien: "Le praticien classe une plaie et applique les cinq temps", maitre: "Le maître formateur discute les indications de réduction et d'immobilisation, et les limites" },
      { apprenti: "L'apprenti apprend à alerter et à ne pas déplacer un blessé", praticien: "Le praticien applique la règle ABC et reconnaît les signes de gravité", maitre: "Le maître formateur discute la sémiologie neurologique et les limites de la chirurgie ancienne" },
      { apprenti: "L'apprenti apprend à se laver les mains et à boire de l'eau propre", praticien: "Le praticien connaît les signes de danger et les maladies à prévention vaccinale", maitre: "Le maître formateur discute la transition épidémiologique et la place de la médecine traditionnelle" },
    ],
    exercices: [
      { numero: 41, chapitre: 16, enonce: "Énoncer les cinq temps de l'examen et donner un exemple de signe pour chacun", correction: "Inspecter : pâleur ; interroger : début il y a trois jours ; palper : douleur du flanc ; sentir : odeur fébrile ; écouter : respiration sifflante" },
      { numero: 42, chapitre: 16, enonce: "Qu'est-ce que le triple verdict ? Donner les trois formules et leur sens", correction: "Ahâ em kherou : favorable, je traiterai. Ahâ em âha : incertain, je combattrai. Ahâ em djered : défavorable, je ne traiterai pas. C'est une classification du pronostic, non une sentence" },
      { numero: 43, chapitre: 16, enonce: "Calculer R pour ` = 0, 8, a = 0, 9, ℎ = 0, 6, et donner le verdict", correction: "R = 0, 8 × 0, 9 × 0, 6 = 0, 432. Comme 0, 3 ≤ 0, 432 < 0, 7, le verdict est incertain : je combattrai" },
      { numero: 44, chapitre: 17, enonce: "Classer une plaie coupante de 2 cm, propre, qui saigne peu, sans corps étranger", correction: "Plaie superficielle propre. Conduite : lavage, protection, surveillance. Pas d'anti- biotique local systématique ; avis si les signes infectieux apparaissent" },
      { numero: 45, chapitre: 17, enonce: "Citer trois signes de gravité d'une plaie", correction: "Hémorragie qui ne s'arrête pas, plaie profonde avec atteinte d'un vaisseau ou d'un nerf, plaie avec fracture ouverte, fièvre, morsure au visage" },
      { numero: 46, chapitre: 17, enonce: "Quels sont les trois temps du traitement d'une fracture ?", correction: "Réduire, immobiliser, surveiller. La réduction remet les fragments en place ; l'im- mobilisation maintient ; la surveillance vérifie circulation, sensibilité et mobilité" },
      { numero: 47, chapitre: 18, enonce: "Classer une fracture de la voûte avec enfoncement et donner la conduite", correction: "Degré 3 : fracture avec dépression. Urgence, avis chirurgical. Ne pas tenter de réduire l'enfoncement" },
      { numero: 48, chapitre: 18, enonce: "Quels sont les cinq éléments de la sémiologie neurologique ?", correction: "Conscience, pupilles, motricité, sensibilité, respiration" },
      { numero: 49, chapitre: 18, enonce: "Que signifie ABC et quel est l'ordre des priorités ?", correction: "Airway, breathing, circulation. D'abord libérer les voies aériennes, puis vérifier la respiration, puis contrôler l'hémorragie et la circulation" },
      { numero: 50, chapitre: 19, enonce: "Citer trois plantes astringentes et leur dose", correction: "Alchornea 30 g/L en décoction ; acacia 20 g/L en infusion ; bridélia 20 g/L en infusion. Camomille et menthe sont antispasmodiques, moins astringentes" },
      { numero: 51, chapitre: 19, enonce: "Quels sont les signes de gravité d'une diarrhée ?", correction: "Fièvre, sang dans les selles, déshydratation, somnolence, durée supérieure à trois jours, enfant de moins de deux ans" },
      { numero: 52, chapitre: 19, enonce: "Énoncer les quatre règles de la diététique animiste", correction: "Régularité, modération, qualité, convivialité" },
      { numero: 53, chapitre: 20, enonce: "Prendre le pouls : où, avec quels doigts, combien de temps ?", correction: "Au poignet, à l'index et au majeur, pendant une minute, au repos. Jamais au pouce, qui a son propre battement" },
      { numero: 54, chapitre: 20, enonce: "Citer trois signes de gravité d'une fièvre", correction: "Raideur de nuque, photophobie, somnolence, convulsions, respiration rapide, impossibilité de boire, fièvre persistante" },
      { numero: 55, chapitre: 20, enonce: "Pourquoi le paludisme ne se traite-t-il pas par plante seule ?", correction: "Parce que le parasite peut évoluer vers une forme grave — neuropaludisme, anémie, déshydratation — et que le traitement spécifique doit être pris en charge. Les plantes peuvent accompagner, jamais remplacer" },
      { numero: 56, chapitre: 21, enonce: "Citer trois signes d'alarme d'une céphalée", correction: "Brutale et intense, raideur de nuque, vomissements, confusion, fièvre, déficit neu- rologique" },
      { numero: 57, chapitre: 21, enonce: "Que faire devant une crise d'épilepsie ?", correction: "Protéger, tourner sur le côté, ne rien mettre dans la bouche, noter la durée, appeler si plus de cinq minutes ou répétition" },
      { numero: 58, chapitre: 21, enonce: "Pourquoi la psychosomatique n'est-elle pas une façon de dire « c'est dans la tête » ?", correction: "Parce qu'elle traite le corps et le sens ensemble : le symptôme est réel, il a une cause et une fonction. Dire « c'est psychologique » sans soigner est un déni ; la psychosomatique soigne les deux registres" },
      { numero: 59, chapitre: 22, enonce: "Citer trois signes de danger pendant la grossesse", correction: "Saignement, douleur intense, fièvre, perte de liquide, diminution des mouve- ments du bébé, œdème brutal, maux de tête avec troubles visuels" },
      { numero: 60, chapitre: 22, enonce: "Pourquoi le colostrum est-il important ?", correction: "Il est riche en anticorps, en vitamines et en sels minéraux ; il protège le nouveau- né et stimule le transit. Il doit être donné dans la première heure" },
      { numero: 61, chapitre: 22, enonce: "Quel est le rôle des plantes dans la contraception ?", correction: "Elles n'ont pas de rôle fiable. Les méthodes modernes sont efficaces et sûres ; les plantes ne doivent pas être utilisées comme contraceptifs" },
      { numero: 62, chapitre: 23, enonce: "Citer trois signes d'alarme en ophtalmologie", correction: "Douleur intense, baisse de vision brutale, œil rouge avec halos, pupille blanche, corps étranger, brûlure chimique" },
      { numero: 63, chapitre: 23, enonce: "Quelles sont les trois parties de l'oreille ?", correction: "Externe, moyenne, interne" },
      { numero: 64, chapitre: 23, enonce: "Pourquoi ne pas mettre de plante non stérile dans l'œil ?", correction: "Parce que l'œil est un milieu fermé et fragile : une préparation non stérile peut introduire une infection et aggraver la lésion" },
      { numero: 65, chapitre: 24, enonce: "Citer trois plantes pour la peau et leur usage", correction: "Aloe vera : brûlures légères. Calendula : eczéma et irritations. Camomille : com- presses et inflammations" },
      { numero: 66, chapitre: 24, enonce: "Quels sont les signes de danger d'une infection urinaire ?", correction: "Fièvre, douleur lombaire intense, sang dans les urines, absence d'urine, œdème, vomissements" },
      { numero: 67, chapitre: 24, enonce: "Quelles sont les quatre familles de maladies ostéoarticulaires ?", correction: "Arthrose, arthrite, goutte, lombalgie/tendinite/entorse" },
      { numero: 68, chapitre: 25, enonce: "Citer trois signes de danger chez un nourrisson", correction: "Fièvre ou hypothermie, respiration rapide, refus de téter, somnolence, vomisse- ments, convulsions" },
      { numero: 69, chapitre: 25, enonce: "Pourquoi la diarrhée du nourrisson est-elle dangereuse ?", correction: "Parce qu'elle déshydrate vite : le nourrisson a peu de réserves et perd beaucoup d'eau et de sels. La réhydratation orale est urgente" },
      { numero: 70, chapitre: 25, enonce: "Citer quatre mesures de prévention des épidémies", correction: "Hygiène des mains, eau potable, vaccination, moustiquaire, isolement des ma- lades, assainissement" },
      { numero: 71, chapitre: 26, enonce: "Citer quatre gestes à faire devant une morsure de serpent", correction: "Calmer, immobiliser, retirer les bagues, nettoyer, couvrir, transporter" },
      { numero: 72, chapitre: 26, enonce: "Citer quatre gestes à ne pas faire", correction: "Garrot, incision, aspiration, glace, substances sur la plaie" },
      { numero: 73, chapitre: 26, enonce: "Pourquoi une piqûre de scorpion chez l'enfant est-elle plus dangereuse ?", correction: "Parce que l'enfant a un poids plus faible et que le venin se diffuse plus vite ; les troubles généraux sont plus fréquents et plus graves" },
      { numero: 74, chapitre: 27, enonce: "Citer trois maladies du bétail et leur conduite", correction: "Peste bovine, fièvre aphteuse, trypanosomiase. Isolement, avis vétérinaire, vacci- nation, traitement symptomatique" },
      { numero: 75, chapitre: 27, enonce: "Qu'est-ce que le heka ? Quelles sont ses règles ?", correction: "C'est la puissance créatrice de la parole. Formule exacte, voix juste, moment fa- vorable, opérateur pur" },
      { numero: 76, chapitre: 27, enonce: "Quels sont les quatre principes de l'éthique animiste ?", correction: "Compétence, vérité, utilité, respect. 106 SIXIÈME PARTIE La Pharmacopée Ce qui soigne : les trois règnes, les formes, les doses, les plantes et les recettes ⋄" },
    ],
  },
  {
    key: "pharmacopee", label: "Pharmacopée", chapitres: "Chapitres 28 à 30",
    jalons: [
      { apprenti: "L'apprenti apprend qu'une plante se nomme et se pèse", praticien: "Le praticien choisit une forme galénique et calcule une dose", maitre: "Le maître formateur discute les interactions et les limites de la pharmacopée traditionnelle" },
      { apprenti: "L'apprenti apprend qu'une recette se suit comme une recette de cuisine", praticien: "Le praticien écrit une posologie complète et repère les interactions", maitre: "Le maître formateur discute les interactions pharmacologiques et les limites de l'automédication" },
    ],
    exercices: [
      { numero: 77, chapitre: 28, enonce: "Citer les trois règnes et donner deux exemples de chaque", correction: "Végétal : aloe, acacia. Minéral : natron, sulfate de cuivre. Animal : miel, cire" },
      { numero: 78, chapitre: 28, enonce: "Quelles sont les cinq formes galéniques ?", correction: "Décoction, infusion, broyage, macération, cuisson" },
      { numero: 79, chapitre: 28, enonce: "Quelles sont les cinq règles de sécurité ?", correction: "Dose pesée, durée limitée, âge, grossesse et allaitement, interactions" },
      { numero: 80, chapitre: 30, enonce: "Écrire la posologie complète d'une tisane de camomille après le repas", correction: "Dose : 15 g/L (1,6 kité). Fréquence : 1 tasse après chaque repas. Durée : 7 jours. Voie : orale. Moment : après le repas" },
      { numero: 81, chapitre: 30, enonce: "Citer trois interactions courantes", correction: "Mille-feuille et anticoagulants ; réglisse et corticoïdes ; pamplemousse et nom- breux médicaments" },
      { numero: 82, chapitre: 30, enonce: "Pourquoi la voie oculaire est-elle particulière ?", correction: "Parce que l'œil est un milieu fermé et fragile : une préparation non stérile peut introduire une infection et aggraver la lésion. 177 SEPTIÈME PARTIE Les Enjeux La consultation complète, les ateliers, l'automate et la charte ⋄" },
    ],
  },
  {
    key: "consultation", label: "Consultation complète et transmission", chapitres: "Chapitres 31 et 32",
    jalons: [
      { apprenti: "L'apprenti retient les trois lectures dans l'ordre : corps, nuit, jour", praticien: "Le praticien suit les dix étapes et tient un dossier", maitre: "Le maître formateur discute la validité de la consultation intégrée et les conditions de sa" },
      { apprenti: "L'apprenti retient les trois lectures et les trois gestes : mesurer, lire, agir", praticien: "Le praticien connaît les ateliers et la charte", maitre: "Le maître formateur discute les conditions de l'automatisation et les limites du conseil" },
    ],
    exercices: [
      { numero: 83, chapitre: 31, enonce: "Énoncer les dix étapes de la consultation", correction: "Accueillir, interroger, examiner, verdict, traitement, songe, lecture, date, triplet, prescription et suivi" },
      { numero: 84, chapitre: 31, enonce: "Quels sont les six feuillets du dossier ?", correction: "Administratif, clinique, onirique, calendaire, thérapeutique, suivi" },
      { numero: 85, chapitre: 31, enonce: "Quels sont les trois temps du suivi ?", correction: "Vérification immédiate, vérification à 48 heures, réévaluation à la fin de la durée" },
      { numero: 86, chapitre: 32, enonce: "Citer les quatre niveaux de la formation du praticien", correction: "Observation, pratique supervisée, pratique autonome, transmission" },
      { numero: 87, chapitre: 32, enonce: "Quels sont les cinq articles de la charte ?", correction: "Praticien formé ou automate à tables publiées ; pas de promesse ; respect des contre-indications ; orientation en cas de danger ; vérification et correction" },
      { numero: 88, chapitre: 32, enonce: "Pourquoi l'automate ne remplace-t-il pas le praticien ?", correction: "Parce qu'il applique des tables et ne palpe pas, ne sent pas, ne décide pas. Il est un outil de vérification et de formation, pas un oracle. 187 ANNEXES Tables, fiches, index, glossaire Les instruments du praticien, à recopier et à garder ⋄ 188 ANNEXE A La table des trente-six décans La table ci-dessous réunit la table décadaire (à quelle décade appartient un jour), la table des entités (quelle entité gouverne chaque décan) et la table des influences (quelle influence de base porte chaque décan). Une seule colonne par information, un seul ordre de lecture : le numéro du décan, de 1 à 36. La colonne ID donne l'influence de base numérique du décan sur l'échelle −3 à +3 : c'est la valeur que la procédure de lecture pondère et ajuste. La période indique les jours de l'année pharaonique que couvre la décade ; les cinq jours épagomènes (jours 361 à 365) restent hors décade. Le ciel des trente-six décans Lánnée découpée en trente-six parts : chaque part a sa couleur, son jour et son entité. TABLE 25 – La table opératoire des trente-six décans. No Décan Entité Période ID Influence 1 Sopdet Isis 1–10 +3 Renaissance, crue 2 Sah Osiris 11–20 +2 Mort, renaissance 3 Soped Horus 21–30 +2 Protection, frontière 4 Khenem Rê 31–40 +2 Création, fécondité 5 Tepy-a Nout 41–50 +1 Ciel, étoiles 6 Kherty Geb 51–60 +1 Terre, nourriture 7 Hery-ib-wy Hathor 61–70 +2 Amour, beauté 8 Khenty Osiris 71–80 +2 Royauté, pouvoir" },
    ],
  },
];

export const EXERCICES: Exercice[] = ACTIVITES_FORMATION.flatMap((a) => a.exercices);
export const NOMBRE_EXERCICES = EXERCICES.length;
