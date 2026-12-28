/* Fiches-matières de la Médicométrie — une monographie complète pour chaque
 * ingrédient retenu dans le formulaire thérapeutique (F-001 à F-090).
 * Règle de la prescription : le remède le plus efficace, pas une liste — et
 * chaque élément retenu porte sa fiche : description complète, propriétés,
 * préparation individuelle, conservation et précautions. Le nom kémite est
 * conservé ; la marque pharaonique n'est portée que sur attestation réelle
 * (Papyrus Ebers, Papyrus Edwin Smith, Papyrus Kahun, Papyrus Brooklyn,
 * découvertes archéologiques — jarres tombales, rations de chantier). */

export type MedMonographie = {
  key: string;
  nom: string;
  kemit?: string;
  latin?: string;
  nature: string;
  description: string;
  proprietes: string[];
  roleTypique: string;
  preparation: string;
  conservation: string;
  precautions: string;
  pharaonique: boolean;
  attestation?: string;
};

export const MED_MONOGRAPHIES: Record<string, MedMonographie> = {
  miel: {
    key: "miel",
    nom: "Miel",
    kemit: "bit",
    nature: "Produit de la ruche, récolté en poteries fermées ; c'est l'excipient-médicament universel de la matière médicale pharaonique.",
    description:
      "Le miel concentre le sucre et les acides qui privent les microbes d'eau : posé sur une plaie, il la nettoie, l'assèche et fait baisser la suppuration ; bu avec l'eau tiède ou la bière, il porte les poudres, adoucit la gorge et couvre l'amertume des plantes. Les pansements miellés restent souples, ne collent pas au lin et se renouvellent sans arracher la chair neuve.",
    proprietes: [
      "Antiseptique et antibactérien (action hypertonique)",
      "Cicatrisant des plaies, brûlures et ulcères",
      "Adoucissant de la gorge et des muqueuses",
      "Conservateur des préparations et correctif du goût",
    ],
    roleTypique:
      "Excipient-médicament : il porte les poudres, conserve la préparation et soigne à lui seul la plaie.",
    preparation:
      "Miel filtré, coulé à froid ou tiède — jamais bouilli, pour garder ses forces ; dosé au ro (14 mL) et au hin (450 mL) comme tout liquide du formulaire.",
    conservation: "Pot de terre cuite fermé, au frais et à l'abri de l'humidité ; le miel se garde des années sans tourner.",
    precautions: "Ne pas donner de miel à l'enfant de moins d'un an ; sur une plaie profonde et souillée, faire voir le praticien.",
    pharaonique: true,
    attestation:
      "Le miel entre dans un remède du Papyrus Ebers sur dix ; le Papyrus Edwin Smith en fait le pansement des cas 1 à 48 et un pot de miel intact fut retrouvé dans une tombe de Saqqarah.",
  },
  ricin: {
    key: "ricin",
    nom: "Huile de ricin",
    kemit: "djam",
    latin: "Ricinus communis",
    nature: "Huile pressée des graines de ricin, cultivé dans les jardins et les terres du delta ; fioles de djam déposées dans les tombes.",
    description:
      "Prise le matin à jeun, l'huile de ricin traverse l'intestin sans être absorbée et l'évacue en quelques heures : c'est le purgatif doux et sûr du formulaire. Posée sur la peau, elle amollit la croûte, nourrit l'épiderme et transporte les poudres actives dans les massages et les onguents ; chauffée, elle sert d'inhalation adoucissante.",
    proprietes: [
      "Purgatif doux et régulier par voie orale",
      "Émollient et protecteur cutané",
      "Véhicule des huiles médicinales et des onguents",
    ],
    roleTypique:
      "Véhicule-purgatif : il évacue les humeurs par le bas et porte les actifs sur la peau.",
    preparation:
      "Graines torréfiées puis pressées ; l'huile claire est coulée dans des fioles. En purgatif elle se prend telle quelle, à jeun.",
    conservation: "Vase fermé à l'abri de la lumière ; l'huile rance perd sa douceur et se remplace.",
    precautions: "Doses purgatives le matin à jeun ; les graines brutes sont toxiques — ne jamais les mâcher ; prudence chez la femme enceinte.",
    pharaonique: true,
    attestation:
      "Purgatif et véhicule atteste du Papyrus Ebers (remèdes du ventre et onguents) ; des graines de ricin furent trouvées dans des jarres funéraires et le djam figure dans les listes d'huile du temple.",
  },
  grenade: {
    key: "grenade",
    nom: "Grenade",
    kemit: "nehmet",
    latin: "Punica granatum",
    nature: "Écorce de racine, écorce et jus du grenadier, l'arbre de la fertilité planté autour des maisons et des temples.",
    description:
      "L'écorce de racine bouillie dans la bière paralysie les vers sans nuire à l'hôte : c'est le vermifuge majeur du formulaire, suivi d'un purgatif pour évacuer les vers morts. Le jus du fruit, astringent et nourrissant, retient les selles de la diarrhée ; l'écorce du fruit, bouillie au vinaigre, resserre les gencives et la bouche.",
    proprietes: [
      "Vermifuge puissant (écorce de racine)",
      "Astringent des muqueuses et des selles",
      "Rafraîchissant et nourrissant (jus du fruit)",
    ],
    roleTypique:
      "Actif majeur : vermifuge de l'écorce de racine, astringent du jus et de l'écorce de fruit.",
    preparation:
      "Écorce racinaire séchée puis bouillie dans la bière ou l'eau et filtrée ; jus pressé du fruit le jour de la prise ; écorce de fruit bouillie au vinaigre pour le bain de bouche.",
    conservation: "Écorce sèche en sac tissé, un an ; le jus se presse et se consomme le jour même.",
    precautions:
      "L'écorce de racine se dose avec exactitude — forte dose, elle trouble la vue et convulse ; jamais chez la femme enceinte ; le vermifuge s'arrête après trois jours.",
    pharaonique: true,
    attestation:
      "Vermifuge atteste du Papyrus Ebers 101-130 et des remèdes d'enfant ; le fruit figure parmi les offrandes et les remèdes de gorge.",
  },
  aloe: {
    key: "aloe",
    nom: "Aloès",
    kemit: "ial",
    latin: "Aloe vera",
    nature: "Gel des feuilles charnues de l'aloès, plante des jardins de médecine et des murs de Beni Hasan.",
    description:
      "La feuille incisée livre un gel épais qui pose sur la brûlure un film frais et humide : la douleur baisse, la peau ne se dessèche pas et la cloque ne perce pas. Mêlé au miel et à l'huile de ricin, il forme la lotion des brûlures thermiques et solaires du formulaire.",
    proprietes: [
      "Apaisant immédiat des brûlures",
      "Cicatrisant et hydratant cutané",
      "Film protecteur sur la peau lésée",
    ],
    roleTypique: "Actif apaisant : il couvre et fait repousser la peau brûlée.",
    preparation: "Feuille incisée au bord, gel recueilli à froid et mélangé sans cuisson à l'huile et au miel.",
    conservation: "Feuille au frais quelques jours ; le gel préparé se pose le jour même.",
    precautions: "Usage externe ; ne pas poser sur une brûlure profonde ou étendue — renvoyer au praticien.",
    pharaonique: true,
    attestation:
      "La plante ial des formulaires de brûlures (Ebers, Hearst) est rendue par l'aloès ; les feuilles charnues figurent dans les jardinages peints de Beni Hasan.",
  },
  encens: {
    key: "encens",
    nom: "Encens",
    kemit: "senetjer",
    latin: "Boswellia carterii",
    nature: "Résine du Boswellia, importée du pays de Pount, l'un des « parfums divins » du temple et de la matière médicale.",
    description:
      "Broyée, la résine livre une poudre antiseptique qui nettoie la plaie et le collyre ; brûlée sur charbon, elle fume la chambre du malade, purge l'air des miasmes et chasse les moustiques ; dissoute dans le miel ou l'huile, elle porte son anti-inflammatoire aux plaies, à la gorge et aux oreilles. Le senetjer ouvre aussi chaque préparation : le rite l'exige pendant que le remède se compose.",
    proprietes: [
      "Antiseptique des plaies, collyres et bains de bouche",
      "Anti-inflammatoire de la résine",
      "Fumigation purificatrice de l'air",
    ],
    roleTypique: "Actif et rite à la fois : antiseptique du remède, parfum du rite.",
    preparation: "Résine broyée au mortier pour les poudres ; brûlée sur charbons pour la fumigation ; dissoute à chaud dans l'huile, le miel ou la bière.",
    conservation: "Pierre sèche, enveloppe tissée, à l'abri de la poussière.",
    precautions: "Fumigation brève et aérée ; la poudre pure ne s'ingère pas seule.",
    pharaonique: true,
    attestation:
      "Le senetjer cite des milliers de fois dans les formulaires : fumigations d'Ebers 205-250, collyres d'Ebers 405-430, pansements d'Ebers 204 ; la reine Hatchepsout le rapporta de Pount, peint à Deir el-Bahari.",
  },
  myrrhe: {
    key: "myrrhe",
    nom: "Myrrhe",
    kemit: "bity",
    latin: "Commiphora myrrha",
    nature: "Résine amère de Pount, deuxième parfum divin ; elle entre dans l'embaumement et dans les pansements.",
    description:
      "Plus amère et plus serrée que l'encens, la myrrhe assèche la plaie qui suinte, resserre les gencives, retient le sang des mouchetures et protège le pessaire ; son parfum lourd fait d'elle la résine des onguents royaux et des pansements qui doivent tenir.",
    proprietes: [
      "Antiseptique puissant des plaies et des muqueuses",
      "Astringent et cicatrisant",
      "Stimulant utérin (prudence)",
    ],
    roleTypique: "Co-actif astringent : elle ferme ce qui suinte et protège ce qui se répare.",
    preparation: "Résine broyée fin au mortier ; mêlée au miel, à l'huile tiède ou à la pommade de graisse.",
    conservation: "Pierre sèche, enveloppe tissée.",
    precautions: "Éviter pendant la grossesse (stimulant utérin) ; forte dose sur muqueuse, elle brûle.",
    pharaonique: true,
    attestation:
      "La bity entre dans les pansements d'Ebers 204, les pessaires du Papyrus Kahun et les onguents d'embaumement ; importée de Pount comme l'encens.",
  },
  menthe: {
    key: "menthe",
    nom: "Menthe",
    kemit: "menout",
    latin: "Mentha spicata",
    nature: "Feuilles fraîches ou séchées de la menthe des jardins et des berges.",
    description:
      "Le froid de la menthe pose sur la tempe douloureuse une fraîcheur qui fait baisser la douleur ; infusée, elle ouvre l'appétit, calme le ventre gonflé ; en vapeur, elle décongestionne le nez bouché. C'est le correctif frais des potions lourdes.",
    proprietes: [
      "Antalgique frais des tempes et du front",
      "Digestive et carminative",
      "Décongestionnante en inhalation",
    ],
    roleTypique: "Co-actif frais : elle refroidit la douleur de tête et ouvre le nez.",
    preparation: "Feuilles broyées au cataplasme ; infusées dans l'eau bouillante pour l'inhalation et la potion.",
    conservation: "Fraîche au marché du jour ; séchée, enveloppe tissée, un an.",
    precautions: "Infusion de menthe : simple et sûre ; éviter l'huile essentielle pure sur le visage de l'enfant.",
    pharaonique: true,
    attestation:
      "La menthe est recensée dans la matière médicale du Papyrus Ebers (cataplasmes de tête, potions digestives) ; des brins de menthe accompagnent les paniers d'offrandes.",
  },
  cumin: {
    key: "cumin",
    nom: "Cumin",
    kemit: "tepnen",
    latin: "Cuminum cyminum",
    nature: "Graines aromatiques du champ d'été, semées avec l'orge et le lin.",
    description:
      "Le cumin défait le ventre gonflé et l'estomac lourd : infusé ou mâché, il chasse le gaz, calme la crampe et rend l'appétit ; en poudre dans les pâtes dentaires et les potions, il apporte son antiseptique doux au remède.",
    proprietes: [
      "Carminatif (chasse les gaz)",
      "Antispasmodique digestif",
      "Antiseptique léger des pâtes et bains de bouche",
    ],
    roleTypique: "Co-actif digestif : il détend le ventre et éteint la crampe.",
    preparation: "Graines torréfiées légèrement puis broyées ; infusées dans la bière tiède ou l'eau.",
    conservation: "Graines sèches en pot fermé, un an.",
    precautions: "Aucune aux doses du formulaire ; le cumin est une épice de table.",
    pharaonique: true,
    attestation:
      "Le cumin figure dans les remèdes digestifs d'Ebers 1-130 et dans les jardins médicinaux des temples (attesté à Memphis) ; des graines furent retrouvées sur des sites de la XVIIIe dynastie.",
  },
  coriandre: {
    key: "coriandre",
    nom: "Coriandre",
    kemit: "shespenet",
    latin: "Coriandrum sativum",
    nature: "Graines de la coriandre des jardins ; graines retrouvées dans la tombe de Toutankhamon.",
    description:
      "Douce et calmante, la coriandre relâche le cœur qui bat trop fort, apaise l'estomac nerveux et arrondit le goût des potions amères ; mêlée au vin ou au miel, elle est le correctif des remèdes cardiaques.",
    proprietes: [
      "Calmant des palpitations nerveuses",
      "Digestive et carminative",
      "Correctif du goût des potions",
    ],
    roleTypique: "Co-actif calmant : elle relâche cœur et ventre.",
    preparation: "Graines broyées et infusées dans le vin, la bière ou l'eau tiède.",
    conservation: "Graines sèches en pot fermé, un an.",
    precautions: "Aucune aux doses du formulaire.",
    pharaonique: true,
    attestation:
      "Des graines de coriandre furent retrouvées dans la tombe de Toutankhamon ; le Papyrus Ebers l'emploie dans les remèdes du cœur et de l'estomac.",
  },
  natron: {
    key: "natron",
    nom: "Natron",
    kemit: "netjery",
    nature: "Sel de soude naturel du Ouadi Natroun, le sel purificateur des temples et de l'embaumement.",
    description:
      "Dissous dans l'eau, le natron lave, dessèche et retient les microbes : il nettoie la plaie, lave la bouche, détache le cérumen de l'oreille et prepare le pessaire. C'est la poudre de pureté — le corps du défunt comme le corps du malade se purifient au netjery.",
    proprietes: [
      "Nettoyant et désinfectant des lavages",
      "Desséchant des plaies suintantes",
      "Céruménolytique (détache le cérumen de l'oreille)",
      "Alcalinisant des pessaires",
    ],
    roleTypique: "Adjuvant purificateur : il lave et dessèche avant que le pansement ne pose.",
    preparation: "Poudre dissoute dans l'eau, la bière ou l'huile tiède selon la voie prescrite.",
    conservation: "Bloc sec dans une enveloppe tissée, à l'abri de l'humidité.",
    precautions: "Ne jamais ingérer fort : irritant pour l'estomac ; sur la peau lésée, solution faible seulement.",
    pharaonique: true,
    attestation:
      "Le natron du Ouadi Natroun purifie les temples, embaume les corps et entre dans les lavages et pessaires d'Ebers et de Kahun.",
  },
  biere: {
    key: "biere",
    nom: "Bière",
    kemit: "henequet",
    nature: "Bière d'orge du pays, boisson quotidienne du mortel et véhicule le plus courant des potions du formulaire.",
    description:
      "La bière tiède dissout le miel et les poudres, amortit l'amertume et porte le remède dans l'estomac sans heurt ; ses ferments doux rassurent l'intestin malade. C'est aussi le liquide dans lequel bouillent l'écorce de grenade et le fenugrec.",
    proprietes: [
      "Véhicule des potions et décoctions",
      "Ferments doux qui rassurent la digestion",
      "Antiseptique léger des lavages de panse",
    ],
    roleTypique: "Véhicule : elle porte la potion et amollit l'amertume.",
    preparation: "Bière du jour, tiédie au feu — jamais bouillie avec les plantes délicates ; liquide de décoction pour les écorces.",
    conservation: "Se prépare et se consomme au jour.",
    precautions: "Potion de bière : dose d'enfant moitié ; ne pas associer aux plantes qui refusent l'alcool.",
    pharaonique: true,
    attestation:
      "La henequet est le liquide le plus cité des potions du Papyrus Ebers ; la bière et le pain sont les rations du temple (Ostraca de Deir el-Médineh).",
  },
  ail: {
    key: "ail",
    nom: "Ail",
    kemit: "hedjou",
    latin: "Allium sativum",
    nature: "Bulbe de l'ail des champs, ration de santé des chantiers et remède courant du formulaire.",
    description:
      "Broyé, l'ail livre son jus piquant qui tue les microbes de la bouche, du ventre et de la plaie ; en potion à la bière, il soutient le cœur et chasse les vers ; les rations des bâtisseurs en comportaient pour tenir la santé des équipes.",
    proprietes: [
      "Antibactérien et antiseptique",
      "Vermifuge léger",
      "Soutien du cœur et des vaisseaux",
    ],
    roleTypique: "Co-actif antiseptique : il nettoie de l'intérieur.",
    preparation: "Gousse écrasée au mortier ; jus pressé dans la bière ou la potion ; bouillie courte pour les potions de reins.",
    conservation: "Bulbe sec suspendu au frais.",
    precautions: "Ail cru à jeun : brûle l'estomac du sensible ; grande dose, prudence avant une extraction dentaire (le sang coule plus).",
    pharaonique: true,
    attestation:
      "Vingt-deux remèdes du Papyrus Ebers emploient l'ail ; les rations des ouvriers de Giza comportaient ail et oignon pour la santé de l'équipe.",
  },
  oignon: {
    key: "oignon",
    nom: "Oignon",
    kemit: "hedj",
    latin: "Allium cepa",
    nature: "Bulbe de l'oignon des champs, deuxième bulbe de santé des rations de chantier.",
    description:
      "Le jus d'oignon chaud fait jaillir la sueur et ouvre le nez bouché ; posé cuit en cataplasme, il tire l'inflammation de la gorge et de l'abcès ; mêlé au miel, il antiseptise la piqûre. C'est le remède du premier jour des rhumes et des piqûres.",
    proprietes: [
      "Antiseptique du rhume et de la gorge",
      "Diurétique léger",
      "Cataplasme des piqûres et des abcès",
    ],
    roleTypique: "Co-actif chauffant : il tire l'inflammation vers dehors.",
    preparation: "Jus pressé cru pour la potion ; bulbe cuit et écrasé pour le cataplasme chaud.",
    conservation: "Bulbe sec suspendu au frais ; jus pressé du jour.",
    precautions: "Jus cru sur la peau du visage : évite l'œil.",
    pharaonique: true,
    attestation:
      "L'oignon figure dans les remèdes d'Ebers (piqûres, gorge, rhume) et dans les rations de chantier avec l'ail.",
  },
  soufre: {
    key: "soufre",
    nom: "Soufre",
    kemit: "setjer",
    nature: "Poudre jaune du soufre minéral, ramassée sur les affleurements du désert.",
    description:
      "Mêlé à la graisse tiède, le soufre tue le petit parasite de la gale et calme la démangeaison (heh) ; desséchant, il assèche les croûtes des dermatoses. La pommade soufrée est le remède documenté de la peau qui gratte.",
    proprietes: [
      "Antiparasitaire de la gale",
      "Desséchant des dermatoses et croûtes",
      "Antiseptique cutané léger",
    ],
    roleTypique: "Actif majeur : il tue le parasite de la gale.",
    preparation: "Poudre très fine broyée, mêlée à la graisse tiède hors du feu (10 à 20 %).",
    conservation: "Poudre sèche en pot fermé.",
    precautions: "Peau de l'enfant en bas âge : solution plus faible ; ne pas poser sur le visage ; peau craquelée et largement lésée : renvoyer au praticien.",
    pharaonique: true,
    attestation:
      "Le setjer des formulaires dermatologiques d'Ebers est le soufre des pommades contre la gale et la démangeaison.",
  },
  argile: {
    key: "argile",
    nom: "Argile",
    kemit: "seth",
    nature: "Terre fine du Nil (argile verte et limon), tamisée et séchée en pains.",
    description:
      "Détendue dans l'eau ou le vinaigre, l'argile forme le cataplasme qui boit le suintement, refroidit l'inflammation et porte la chaleur du remède au dos courbé ; séchée en pâte avec la farine et le miel, elle devient le support des cataplasmes chauds.",
    proprietes: [
      "Absorbante et purificatrice",
      "Refroidissante des inflammations",
      "Support du cataplasme chaud",
    ],
    roleTypique: "Support : elle porte le remède et boit l'humide.",
    preparation: "Poudre tamisée, détendue à l'eau froide (cataplasme frais) ou au vinaigre tiède (cataplasme chaud) jusqu'à pâte épaisse.",
    conservation: "Pains secs enveloppés de tissu ; se détache au moment du soin.",
    precautions: "Argile propre seulement — jamais de terre du champ cru ; cataplasme retiré avant qu'il ne sèche dur.",
    pharaonique: true,
    attestation:
      "Les terres absorbantes des cataplasmes figurent dans les remèdes de peau du formulaire et dans la pharmacie quotidienne du Nil.",
  },
  acacia: {
    key: "acacia",
    nom: "Gomme d'acacia",
    kemit: "senout",
    latin: "Acacia nilotica",
    nature: "Gomme exsudée de l'acacia du pays, l'arbre des pessaires de Kahun et des pansements d'Ebers.",
    description:
      "La gomme dissoute forme un gel doux qui enveloppe et protège : mèche des saignements de nez, pessaire du Kahun — où l'acide lactique qu'elle libère arrête les semences —, liant des pâtes et des pommades. Séchée en poudre, elle panse et resserre.",
    proprietes: [
      "Émollient et cicatrisant des muqueuses",
      "Spermicide naturel du pessaire (acide lactique)",
      "Hémostatique des saignements de nez",
      "Liant des pâtes et pommades",
    ],
    roleTypique: "Adjuvant protecteur : le gel qui enveloppe et retient.",
    preparation: "Larmes dissoutes dans l'eau tiède pour le gel ; gomme séchée broyée pour les poudres de pessaire.",
    conservation: "Larmes sèches en sac tissé, des années.",
    precautions: "Pessaire : retirer et reposer selon la table ; inflammation du col : renvoyer à la praticienne.",
    pharaonique: true,
    attestation:
      "Le pessaire au gomme d'acacia du Papyrus Kahun est l'un des contraceptifs les plus anciens du monde ; les pansements hémostatiques d'Ebers l'emploient aussi.",
  },
  saule: {
    key: "saule",
    nom: "Feuilles de saule",
    kemit: "art",
    latin: "Salix subserrata",
    nature: "Feuilles et écorce du saule des berges du Nil, l'arbre de la douleur et de la fièvre.",
    description:
      "Infusées, les feuilles de saule rendent leur amertume qui baisse la fièvre et éteint la douleur — la salicine du saule annonce l'aspirine. En bain tiède du nourrisson fiévreux, en potion de la colique et de la lombalgie, le saule est l'antalgique doux du formulaire.",
    proprietes: [
      "Antalgique (feuilles et écorce)",
      "Antipyrétique (fait baisser la fièvre)",
      "Anti-inflammatoire",
    ],
    roleTypique: "Actif antalgique : il éteint la douleur et la fièvre.",
    preparation: "Feuilles infusées dans l'eau bouillante ou la bière chaude ; bain : infusion versée dans l'eau du bain.",
    conservation: "Feuilles séchées à l'ombre, enveloppe tissée, un an.",
    precautions: "Potion de saule : dose d'enfant moitié ; saignement actif : prudence (le saule fluidifie).",
    pharaonique: true,
    attestation:
      "Le saule (art) figure dans les remèdes de douleur et de fièvre du Papyrus Ebers ; l'arbre est planté le long des berges depuis l'Ancien Empire.",
  },
  genievre: {
    key: "genievre",
    nom: "Baies de genièvre",
    kemit: "keben",
    latin: "Juniperus drupacea",
    nature: "Baies du genévrier, trouvées dans les jarres funéraires et les remèdes de cœur et de reins.",
    description:
      "Écrasées et bouillies, les baies poussent les reins à travailler : elles lavent les œdèmes et font courir l'eau ; douces sur le cœur qui bat trop fort, elles le posent. Leur parfum résineux porte aussi la fumigation.",
    proprietes: [
      "Diurétique (fait courir l'eau)",
      "Stimulant cardiaque doux",
      "Digestif et antiseptique urinaire léger",
    ],
    roleTypique: "Actif diurétique : le remède des œdèmes et des retentions.",
    preparation: "Baies écrasées au mortier puis bouillies dans la bière ou l'eau, filtrées.",
    conservation: "Baies sèches en pot fermé, un an.",
    precautions: "Cure de dix jours au plus ; reins très faibles : renvoyer au praticien.",
    pharaonique: true,
    attestation:
      "Des baies de genévrier furent retrouvées dans les jarres de la tombe de Toutankhamon ; le Papyrus Ebers les emploie dans les remèdes cardiaques et urinaires.",
  },
  reglisse: {
    key: "reglisse",
    nom: "Réglisse",
    kemit: "snouf",
    latin: "Glycyrrhiza glabra",
    nature: "Racine douce des remèdes de gorge et de poumon du formulaire.",
    description:
      "La racine bouillie rend une eau douce et veloutée qui couvre la gorge enflammée, redonne la voix et apaise la toux sèche ; son douceur fait d'elle le correctif des potions d'enrouement.",
    proprietes: [
      "Adoucissant de la toux et de la voix",
      "Anti-inflammatoire des muqueuses",
      "Laxatif doux",
    ],
    roleTypique: "Co-actif adoucissant : il couvre la gorge et redonne la voix.",
    preparation: "Racine séchée bouillie puis pressée ; le jus s'ajoute au miel et à l'eau tiède.",
    conservation: "Racine sèche en sac tissé, deux ans.",
    precautions: "Cure de dix jours au plus ; tension haute : prudence.",
    pharaonique: true,
    attestation:
      "La racine douce (snouf) des remèdes de gorge et de poumon d'Ebers 342 est rendue par la réglisse.",
  },
  lotus: {
    key: "lotus",
    nom: "Lotus",
    kemit: "seshen",
    latin: "Nymphaea lotus",
    nature: "Fleur du lotus bleu et blanc des bassins du temple, fleur de la renaissance.",
    description:
      "Infusé, le lotus pose sur l'esprit un calme large : l'angoisse baisse, le sommeil vient sans lourdeur, l'humeur remonte. C'est le remède des nuits sans sommeil et du cœur triste (kherou-ib) du formulaire.",
    proprietes: [
      "Apaisant de l'anxiété et des crises d'angoisse",
      "Adoucissant du sommeil",
      "Tonique de l'humeur",
    ],
    roleTypique: "Actif calmant : le remède de l'esprit agité.",
    preparation: "Fleurs infusées dans l'eau chaude ou la bière douce, filtrées ; prises au coucher.",
    conservation: "Fleurs séchées à l'ombre, enveloppe tissée, un an.",
    precautions: "Ne pas conduire ni veiller après la prise du soir ; dose d'enfant non prescrite.",
    pharaonique: true,
    attestation:
      "Le seshen des remèdes de calme et d'esprit d'Ebers 698-699 ; la fleur figure sur toute colonne de temple comme signe de renaissance.",
  },
  fenugrec: {
    key: "fenugrec",
    nom: "Fenugrec",
    kemit: "hemayt",
    latin: "Trigonella foenum-graecum",
    nature: "Graines du fenugrec, l'un des mots de plante les plus fréquents du Papyrus Ebers.",
    description:
      "Bouilli, le fenugrec rend une eau épaisse et nourrissante qui fait monter le lait de la mère, adoucit la gorge du touxseur et retient l'eau du corps fatigué ; en cataplasme tiède, il amollit les points douloureux.",
    proprietes: [
      "Galactagogue (fait monter le lait)",
      "Émollient respiratoire",
      "Tonique et reconstituant",
    ],
    roleTypique: "Actif nourrissant : le remède du lait et de la respiration douce.",
    preparation: "Graines bouillies dans l'eau ou la bière puis filtrées ; cataplasme : graines cuites en bouillie épaisse.",
    conservation: "Graines sèches en pot fermé, un an.",
    precautions: "Aucune aux doses du formulaire ; parfum fort du bouillon, normal.",
    pharaonique: true,
    attestation:
      "Le hemayt est cité dans les remèdes de lactation d'Ebers et de Kahun (stimulation du lait) et dans les potions respiratoires.",
  },
  moringa: {
    key: "moringa",
    nom: "Huile de moringa",
    kemit: "bag",
    latin: "Moringa peregrina",
    nature: "Huile fine pressée des graines du moringa (bag), l'huile de choix des massages et des oreilles.",
    description:
      "L'huile de bag ne rance presque pas : stable, douce et claire, elle porte les actifs dans la mèche de l'oreille qui coule, dans le massage du dos courbé et dans le cataplasme du front douloureux. C'est l'huile noble du formulaire.",
    proprietes: [
      "Véhicule stable des huiles médicinales",
      "Antiseptique auriculaire doux",
      "Émollient de massage",
    ],
    roleTypique: "Véhicule noble : huile fine des massages et des mèches.",
    preparation: "Graines pressées à froid ; l'huile claire tiédie au bain-marie avant d'accueillir les poudres.",
    conservation: "Fiole fermée à l'abri de la lumière ; se garde des années.",
    precautions: "Oreille : s'assurer que le tympan n'est pas percé avant toute mèche.",
    pharaonique: true,
    attestation:
      "Des fioles d'huile de bag furent déposées dans les tombes (dont celle de Toutankhamon) ; les pansements auriculaires et massages d'Ebers la citent.",
  },
  cuivre: {
    key: "cuivre",
    nom: "Sulfate de cuivre",
    kemit: "hesmen",
    nature: "Sels bleus du cuivre (hesmen), le collyre minéral de l'ophtalmologie du formulaire.",
    description:
      "À dose d'un ro dilué et filtré, le sulfate de cuivre resserre la conjonctive enflammée et arrête l'infection de l'œil rouge ; c'est l'un des premiers collyres antiseptiques de l'histoire, posé au pinceau d'ibis.",
    proprietes: [
      "Astringent oculaire",
      "Antiseptique de la conjonctive",
      "Cicatrisant des muqueuses",
    ],
    roleTypique: "Actif oculaire : le collyre des yeux rouges.",
    preparation: "Sels finement broyés, dissous dans l'eau bouillie refroidie, filtrés au linge fin plusieurs fois.",
    conservation: "Solution du jour, au frais ; sels secs en pot fermé.",
    precautions:
      "Usage externe de l'œil uniquement — jamais ingérer ; solution toujours filtrée ; œil perforé ou bébé : renvoyer au praticien.",
    pharaonique: true,
    attestation:
      "Le collyre hesmen du Papyrus Ebers 405-430 est le sulfate de cuivre ; instruments et fioles d'ophtalmologie attestés dans les tombes de médecins.",
  },
  cire: {
    key: "cire",
    nom: "Cire d'abeille",
    kemit: "nehet",
    nature: "Cire des ruches du Nil, fondue pour figer les onguents du formulaire.",
    description:
      "Fondue dans l'huile chaude, la cire donne au remède son corps : l'onguent tient sur la peau, ne coule pas, protège du sable et du vent ; en voile mince sur la plaie miellée, il scelle le pansement.",
    proprietes: [
      "Corps des pommades et onguents",
      "Protecteur cutané du vent et du sable",
      "Scellant des pansements",
    ],
    roleTypique: "Support : le corps ferme de l'onguent.",
    preparation: "Cire fondue au bain-marie dans l'huile chaude, hors du feu dès la fonte.",
    conservation: "Bloc de cire sec, des années.",
    precautions: "Ne pas laisser bouillir : la cire brûlée pique la peau.",
    pharaonique: true,
    attestation:
      "La cire des onguents figure dans les formulaires d'Ebers ; l'apiculture est attestée depuis Niuserre (temple solaire, Vé dynastie).",
  },
  graisse: {
    key: "graisse",
    nom: "Graisse animale",
    kemit: "merhet",
    nature: "Graisse de bœuf ou d'oie fondue, corps des onguents du formulaire.",
    description:
      "La graisse fondue porte les poudres soufrées et miellées sur la peau, amollit les croûtes et nourrit l'épiderme desséché ; avec la cire, elle donne le corps ferme de la pommade, avec le miel celui de la pâte souple.",
    proprietes: [
      "Corps des onguents et pommades",
      "Émollient nourrissant",
      "Véhicule des poudres actives",
    ],
    roleTypique: "Véhicule : le corps fondant du remède posé.",
    preparation: "Graisse rendue (fondue et clarifiée), tiédie hors du feu avant d'accueillir les poudres.",
    conservation: "Pot fermé au frais ; graisse tournée remplacée.",
    precautions: "Plaie souillée : nettoyer avant toute pommade grasse.",
    pharaonique: true,
    attestation:
      "La merhet des onguents d'Ebers et de Smith (pansements graissés) est la graisse de bœuf et d'oie du formulaire.",
  },
  farine_orge: {
    key: "farine_orge",
    nom: "Farine d'orge",
    kemit: "it",
    nature: "Farine de l'orge de la saison Peret, céréale première du formulaire.",
    description:
      "Détendue dans l'eau ou la bière, la farine d'orge donne la pâte qui tient le pansement sur la plaie et la bouillie qui nourrit le malade sans peser ; absorbante, elle boit le suintement sous le miel.",
    proprietes: [
      "Support de pâte et de pansement",
      "Absorbant doux",
      "Nourrissant des bouillies du malade",
    ],
    roleTypique: "Support : la pâte qui tient le pansement.",
    preparation: "Farine tamisée, détendue au liquide tiède jusqu'à pâte homogène.",
    conservation: "Sac tissé sec, quelques mois.",
    precautions: "Farine propre, sèche, sans moisissure.",
    pharaonique: true,
    attestation:
      "L'orge (it) épaissit les pansements d'Ebers et nourrit les bouillies prescrites aux convalescents.",
  },
  farine_bled: {
    key: "farine_bled",
    nom: "Farine de blé",
    kemit: "bout",
    nature: "Farine du blé de la saison Peret, liant des pâtes et cataplasmes.",
    description:
      "Plus collante que l'orge, la farine de blé arrondit les pâtes dentaires, les cataplasmes chauds et les lotions de peau ; elle retient l'eau du remède et lisse la pose.",
    proprietes: [
      "Liant des pâtes et cataplasmes",
      "Apaisant cutané",
      "Nourrissant",
    ],
    roleTypique: "Support : le liant des pâtes posées.",
    preparation: "Farine tamisée, détendue à l'eau tiède ou au vinaigre jusqu'à la pâte voulue.",
    conservation: "Sac tissé sec, quelques mois.",
    precautions: "Farine propre, sèche, sans moisissure.",
    pharaonique: true,
    attestation:
      "Le blé (bout) figure dans les pâtes et lotions d'Ebers ; la farine entrera dans le test des deux sachets de Kahun avec l'orge.",
  },
  vinaigre: {
    key: "vinaigre",
    nom: "Vinaigre",
    kemit: "shedeh",
    nature: "Vinaigre du vin et de la bière tournés, l'acide du nettoyage et du gargarisme.",
    description:
      "Acide, le vinaigre tue à l'essai les microbes de la gorge, resserre la bouche qui saigne et décape la plaie avant le pansement ; au chaud avec l'argile, il porte la chaleur du cataplasme ; il dissout les résines des onguents.",
    proprietes: [
      "Antiseptique acide des gargarismes",
      "Astringent des muqueuses",
      "Solvant des résines et support du cataplasme chaud",
    ],
    roleTypique: "Adjuvant acide : il nettoie, resserre et dissout.",
    preparation: "Vinaigre clair, tiédi ou bouilli selon la voie ; jamais pur sur la plaie crue : dilué à l'eau.",
    conservation: "Amphore bouchée, des mois.",
    precautions: "Gargarisme : ne pas avaler ; plaie large : dilution obligatoire.",
    pharaonique: true,
    attestation:
      "Le shedeh acide des gargarismes et bains de bouche d'Ebers est rendu par le vinaigre ; la vinification est attestée dans le delta.",
  },
  pavot: {
    key: "pavot",
    nom: "Pavot",
    kemit: "shepen",
    latin: "Papaver somniferum",
    nature: "Graines et lait du pavot des champs de la Peret, le somnifère et antalgique du formulaire.",
    description:
      "À dose d'un ro et jamais davantage, le pavot éteint la douleur vive de la colique et du calcule, calmé la toux qui tue le sommeil ; le lait du pavot est un poison à forte dose : le formulaire le compte en ro, jamais en hin.",
    proprietes: [
      "Sédatif de la douleur vive",
      "Antitussif",
      "Antispasmodique",
    ],
    roleTypique: "Actif sédatif : la dose unique et faible de la douleur intenable.",
    preparation: "Lait ou graines comptées au ro, mêlés au miel et à la bière chaude ; jamais plus de trois jours.",
    conservation: "Graines sèches en pot fermé, sous clef du scribe.",
    precautions:
      "Dose unique et faible — jamais chez l'enfant ni le nourrisson ; respiration lente ou somnolence forte : URGENCE-PRATICIEN ; pas plus de trois jours consécutifs.",
    pharaonique: true,
    attestation:
      "Le shepen des remèdes de douleur et de sommeil d'Ebers est le pavot ; des graines furent retrouvées sur des sites du Nouvel Empire.",
  },
  sel: {
    key: "sel",
    nom: "Sel marin",
    kemit: "hedj-noute",
    nature: "Sel des salines du delta, l'assécheur des plaies et des muqueuses.",
    description:
      "Dissous, le sel nettoie la bouche, resserre la gencive, assèche la plaie qui suinte ; avec le natron il forme la solution de lavage des pansements. Le sel est le correcteur dur du natron doux.",
    proprietes: [
      "Astringent et asséchant",
      "Antiseptique des lavages",
      "Correcteur du natron",
    ],
    roleTypique: "Adjuvant : le serrage des tissus et des lavages.",
    preparation: "Sel dissous dans l'eau tiède ou l'huile tiède selon la voie.",
    conservation: "Sac tissé sec, des années.",
    precautions: "Lavage salé : ne pas avaler ; plaie crue : solution faible.",
    pharaonique: true,
    attestation:
      "Le sel des lavages et des pommades figure dans les remèdes d'Ebers ; les salines du delta sont attestées dès l'Ancien Empire.",
  },
  absinthe: {
    key: "absinthe",
    nom: "Absinthe (Artemisia)",
    kemit: "ounsyout",
    latin: "Artemisia absinthium",
    nature: "Sommités fleuries de l'armoise, l'amer des vers et des fièvres.",
    description:
      "Décoction amère, l'absinthe chasse les vers intestinaux et fait baisser les fièvres des accès ; son amertume ouvre aussi l'appétit du convalescent. Le formulaire la cite pour la fièvre périodique et le ventre aux vers.",
    proprietes: [
      "Vermifuge",
      "Fébrifuge des accès",
      "Tonique amer de l'appétit",
    ],
    roleTypique: "Actif vermifuge et fébrifuge : l'amer des accès.",
    preparation: "Sommités séchées en décoction courte à l'eau ou la bière, filtrées.",
    conservation: "Plante séchée à l'ombre, enveloppe tissée, un an.",
    precautions:
      "Adultes seulement ; jamais pendant la grossesse ou l'allaitement ; deux semaines au plus ; obstruction biliaire ou maladie du foie : renvoyer au praticien.",
    pharaonique: true,
    attestation:
      "L'armoise absinthe est employée au Papyrus Ebers (vermifuge, pansements) et figure dans la matière médicale du formulaire.",
  },
  resine: {
    key: "resine",
    nom: "Résine de térébinthe",
    kemit: "ata",
    latin: "Pistacia terebinthus",
    nature: "Résine du térébinthe, l'arbre à résine des pansements et de l'embaumement.",
    description:
      "Coulée sur la plaie, la résine forme un film souple qui empêche les microbes d'entrer et garde l'humidité juste ; dans l'onguent, elle antiseptise la pâte et la garde du tournement.",
    proprietes: [
      "Antiseptique des plaies et onguents",
      "Film protecteur de la plaie",
      "Conservateur des préparations",
    ],
    roleTypique: "Co-actif protecteur : le film qui couvre la plaie.",
    preparation: "Résine chauffée doucement jusqu'à coulée ; mêlée à chaud aux onguents et pansements.",
    conservation: "Bloc sec enveloppé de tissu.",
    precautions: "Résine chaude : brûlure — toujours tiédir, jamais bouillir sur la peau.",
    pharaonique: true,
    attestation:
      "La résine de térébinthe (ata) des pansements d'Ebers 204 et des vases d'embaumement est attestée par l'analyse des résidus de momification.",
  },
  olive: {
    key: "olive",
    nom: "Huile d'olive",
    kemit: "djet",
    latin: "Olea europaea",
    nature: "Huile de l'olivier planté dès le Nouvel Empire, l'huile douce des oreilles et des massages.",
    description:
      "Douce et stable, l'huile d'olive porte le natron et le sel dans l'oreille bouchée, amollit le cérumen et nourrit la peau du massage ; tiédie, elle est le véhicule le plus doux du formulaire.",
    proprietes: [
      "Véhicule doux des gouttes et massages",
      "Émollient cutané",
      "Solvant du natron et du sel",
    ],
    roleTypique: "Véhicule : l'huile douce des oreilles.",
    preparation: "Huile tiédie au bain-marie ; les sels dissous hors du feu.",
    conservation: "Amphore fermée à l'abri de la chaleur.",
    precautions: "Oreille : vérifier que le tympan n'est pas percé.",
    pharaonique: true,
    attestation:
      "L'huile djet des remèdes d'oreille et des massages figure dans les formulaires du Nouvel Empire ; l'oliveraie est attestée à Amarna.",
  },
  eau: {
    key: "eau",
    nom: "Eau",
    kemit: "mou",
    nature: "Eau du fleuve filtrée et bouillie, véhicule premier des décoctions, des bains et des lavages.",
    description:
      "L'eau porte tout : elle décocte les écorces, infuse les feuilles, détend les poudres, lave la plaie avant le pansement et réhydrate le corps brûlant. Le formulaire la compte en hin et en ro comme tout liquide, tiède pour le ventre, fraîche pour le front.",
    proprietes: [
      "Véhicule des décoctions et infusions",
      "Réhydratant du corps brûlant",
      "Support des bains et des lavages",
    ],
    roleTypique: "Véhicule universel : l'eau qui porte, lave et rafraîchit.",
    preparation: "Eau filtrée puis bouillie pour toute potion et lavage de plaie ; tiédie ou refroidie selon la prescription.",
    conservation: "Jarre couverte au frais ; eau bouillie du jour pour la plaie.",
    precautions: "Eau stagnante du champ : jamais — la source même du mal intestinal.",
    pharaonique: true,
    attestation:
      "L'eau (mou) des décoctions, bains et lavages est le liquide premier du Papyrus Ebers ; la purification à l'eau ouvre chaque rite du chapitre 25.",
  },
};

/** Fiche complète d'un ingrédient du formulaire — nulle si la clef est inconnue. */
export function monographieDe(key: string): MedMonographie | null {
  return MED_MONOGRAPHIES[key] ?? null;
}
