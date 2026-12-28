"""Ajoute `precautions` aux fiches du formulaire therapeutique qui en manquent
(insertion avant l'accolade fermante de chaque fiche ciblée) et resserre
F-054 (retrait du miel du groupe Massage). Idempotent : une fiche qui porte
déjà `precautions` n'est pas modifiée."""
import re
import sys

PATH = "/home/z/my-project/oraclek-v4/src/lib/engines/medicometrie-fiches.ts"

PRECAUTIONS = {
    "F-001": "Cataplasme : ne pas poser sur une plaie du cuir chevelu ; menthe : arrêter si la peau rougit. Céphalée brutale « en coup de tonnerre », raideur de nuque, fièvre et vomissements, ou céphalée avec trouble de la vue et de la parole : URGENCE-PRATICIEN (hémorragie, méningite, hypertension). Céphalée qui revient avec la règle ou au réveil : reprendre l'examen.",
    "F-002": "Ne jamais masser une articulation rouge, chaude et gonflée (arthrite aiguë, infection) ni un mollet dur et douloureux (phlébite) — renvoyer. Traumatisme avec déformation ou impotence : radiographie. Peau lésée : pas de massage.",
    "F-003": "Peau lésée, anesthésiée ou irradiée : pas de massage vigoureux ; douleur avec perte de force progressive, troubles sphinctériens ou fonte musculaire : lésion nerveuse ou médullaire — renvoyer au praticien.",
    "F-007": "En zone d'endémie, tout accès fébrile suppose un test rapide de paludisme ; fièvre avec trouble de la conscience, convulsions, urine noire, ictère ou hémorragie : paludisme grave — URGENCE. Absinthe : adulte seulement, jamais pendant grossesse et allaitement, deux semaines au plus. Purge de ricin : jamais chez la femme enceinte ni le jeune enfant.",
    "F-010": "Nettoyer à l'eau bouillie refroidie avant chaque pansement ; plaie profonde, puncture, morsure, bords excoriés ou signes d'infection (rougeur qui s'étend, pus, fièvre, douleur croissante) : renvoyer. Vérifier la vaccination antitétanique.",
    "F-011": "Plaie qui s'étend, fièvre, ganglions douloureux, douleur disproportionnée ou odeur fétide : infection profonde (abcès, fasciite, gangrène) — URGENCE ; le pansement miellé ne remplace pas le débridement d'une plaie nécrotique. Diabétique : réévaluer à chaque pansement.",
    "F-012": "Brûlure étendue (plus de la paume du patient), profonde (blanche, insensible), du visage, des mains, des organes génitaux ou de l'enfant : URGENCE. Refroidir à l'eau courante quinze minutes avant la pose. Brûlure électrique ou chimique : praticien.",
    "F-013": "Pas de cataplasme d'argile sur une peau infectée (suintement, pus, croûtes jaunes) ; dermatose avec fièvre, atteinte des muqueuses ou décollement : URGENCE (Lyell, Stevens-Johnson). Eczéma du nourrisson : adapter la posologie ; allergie à la gomme d'acacia ou aux résines : arrêter.",
    "F-015": "Ulcère artériel (pied froid, pouls abolis, douleur nocturne), ulcère avec atteinte de l'os (os visible, son creux à la sonde) ou bord perlé et induré (cancer) : renvoyer. Lavage au sel : solution faible ; ne jamais laisser le sel en dépôt sur la plaie.",
    "F-020": "Dyspepsie avec amaigrissement, dysphagie, vomissements répétés, selles noires ou anémie : URGENCE (ulcère, cancer) — endoscopie. Cumin et coriandre : aucune contre-indication aux doses du formulaire.",
    "F-021": "Diarrhée avec sang, fièvre, déshydratation (soif, yeux cernés, pli cutané, urines rares) ou plus de trois jours : réhydrater (sels de réhydratation orale) et renvoyer. Nourrisson : pesée quotidienne ; la potion ne remplace pas la réhydratation.",
    "F-022": "Constipation récente avec vomissements, ventre gonflé et dur, ou arrêt des gaz : occlusion — URGENCE. Huile de ricin : jamais chez la femme enceinte, le nourrisson ni le sujet avec douleur abdominale inexpliquée. Ne pas dépasser deux jours.",
    "F-024": "Ictère, urines noires, selles décolorées, fièvre, confusion ou hémorragie : hépatite, cirrhose ou abcès — URGENCE (test rapide des hépatites). Dans l'affection du foie, faire bouillir la décoction (l'alcool s'évapore) ou substituer l'eau à la bière.",
    "F-030": "Toux avec essoufflement, respiration rapide (30 par minute ou plus), douleur de poitrine, crachats sanglants, fièvre élevée ou cyanose : URGENCE (pneumonie). Nourrisson : tirage, geignement, refus de téter — URGENCE. Toux de plus de trois semaines : rechercher la tuberculose.",
    "F-031": "Inhalation : eau chaude non bouillante, à distance du visage, jamais sans surveillance chez l'enfant (brûlure). Rhinite avec fièvre élevée, douleur pulsatile du visage, œdème de l'orbite ou trouble de la vue : sinusite compliquée — URGENCE.",
    "F-040": "Fièvre, douleur lombaire, frissons, vomissements ou urine trouble et fétide : pyélonéphrite — URGENCE. Homme, femme enceinte, enfant : renvoyer. Sang dans les urines ou rétention : pratiquer un examen.",
    "F-041": "Œdèmes des deux jambes avec essoufflement, prise de poids rapide, urines rares : insuffisance cardiaque ou rénale — URGENCE. Cure de dix jours au plus ; reins faibles : renvoyer.",
    "F-045": "Suspicion de tympan percé (douleur vive, baisse d'audition, écoulement après un rhume) : pas de mèche huileuse — renvoyer. Fièvre, douleur intense, rougeur derrière l'oreille, vertiges ou paralysie faciale : mastoïdite — URGENCE.",
    "F-047": "Pas d'application sur la peau lésée ni sur l'œil ; sinusite avec fièvre élevée, œdème de l'orbite, vision double ou confusion : complication orbitaire ou cérébrale — URGENCE. Enfant : application courte.",
    "F-049": "Voix éteinte avec bruit respiratoire aigu (stridor), tirage, difficulté à avaler ou à respirer, fièvre élevée, salivation abondante : épiglottite ou laryngite compliquée — URGENCE, ne rien faire avaler. Enrouement de plus de trois semaines : laryngoscopie.",
    "F-051": "Tympan percé ou suspicion : pas de gouttes — renvoyer. Fièvre élevée, douleur intense, rougeur ou gonflement derrière l'oreille, vertiges, paralysie faciale : URGENCE. Nourrisson irritable avec fièvre : examen.",
    "F-053": "Saignement des gencives avec purpura, fièvre, ulcérations ou altération de l'état général : maladie systémique ou hémorragique — URGENCE. Bain de bouche : ne pas avaler ; rincer à l'eau claire après (émail). Grossesse : myrrhe en bain de bouche seulement, jamais avalée.",
    "F-059": "Saignement anal abondant ou répété, amaigrissement, modification du transit : cancer du côlon à écarter — coloscopie. Hémorroïde étranglée (dure, bleue, très douloureuse), fièvre, thrombose : URGENCE. Grossesse : myrrhe en application locale seulement.",
    "F-071": "Diabétique sous traitement : surveiller la glycémie (potentialisation). Pas de bière alcoolisée pendant l'allaitement : faire bouillir la décoction ou substituer l'eau. Enfant qui ne prend pas de poids : consulter.",
    "F-080": "Angoisse avec douleur de poitrine, essoufflement, palpitations prolongées ou malaise : éliminer une cause somatique — URGENCE. Idées noires, perte de poids, insomnie totale : dépression — renvoyer. Lotus : somnolence, pas de conduite après la prise.",
    "F-081": "Idées de mort, projet suicidaire, isolement complet, refus de se nourrir : URGENCE — ne pas laisser le patient seul. Tristesse de plus de deux semaines avec amaigrissement : dépression — renvoyer. Lotus : pas d'enfant.",
}

REMARQUES = {
    # La purge ne se renforce pas : on réévalue (occlusion, fécalome).
    "F-022": "Inefficace à 48 heures : ne pas répéter la purge — réévaluer l'examen (occlusion, fécalome, cause médicale).",
}

with open(PATH, encoding="utf-8") as fh:
    src = fh.read()

modified = 0
for code, texte in PRECAUTIONS.items():
    debut = src.index(f'\n  "{code}": {{')
    fin = src.index("\n  },\n", debut)
    bloc = src[debut:fin]
    if "precautions:" in bloc:
        print(f"{code} : déjà pourvue, inchangée")
        continue
    src = src[:fin] + f'\n    precautions: "{texte}",' + src[fin:]
    modified += 1

for code, texte in REMARQUES.items():
    debut = src.index(f'\n  "{code}": {{')
    fin = src.index("\n  },\n", debut)
    bloc = src[debut:fin]
    nouveau = re.sub(r'remarque: "[^"]*"', f'remarque: "{texte}"', bloc, count=1)
    if nouveau == bloc:
        raise SystemExit(f"{code} : remarque introuvable")
    src = src[:debut] + nouveau + src[fin:]

# F-054 : le miel n'entre pas dans l'huile de massage (il ne s'y dissout pas) ;
# il reste au cataplasme chaud.
debut = src.index('\n  "F-054": {')
fin = src.index("\n  },\n", debut)
bloc = src[debut:fin]
ligne_miel = '      { key: "miel", nom: "Miel", role: "Conservateur", quantite: "56 mL (1/8 hin)", note: "Tient l\'huile de massage.", groupe: "Massage" },\n'
if ligne_miel in bloc:
    bloc = bloc.replace(ligne_miel, "")
    src = src[:debut] + bloc + src[fin:]
    print("F-054 : miel retiré du groupe Massage")
else:
    print("F-054 : ligne de miel déjà absente")

with open(PATH, "w", encoding="utf-8") as fh:
    fh.write(src)
print(f"Fiches pourvues de précautions : {modified}")
