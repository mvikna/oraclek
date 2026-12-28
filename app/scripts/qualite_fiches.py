"""Passage qualité du formulaire : quantité explicite pour chaque élément
(q.s.p. galénique pour les eaux de bain/pâte), précautions professionnelles
étoffées pour les fiches minces. Remplacements exacts, idempotents."""
import sys

PATH = "/home/z/my-project/oraclek-v4/src/lib/engines/medicometrie-fiches.ts"
src = open(PATH, encoding="utf-8").read()

QUANTITES = [
    # (fiche, ancien fragment exact, nouveau fragment)
    ("F-007",
     '{ key: "encens", nom: "Encens", role: "Adjuvant", quantite: "", note: "Fumigation du soir contre les moustiques." }',
     '{ key: "encens", nom: "Encens", role: "Adjuvant", quantite: "14 mL (1 ro) par fumigation", note: "Fumigation du soir contre les moustiques." }'),
    ("F-056",
     '{ key: "saule", nom: "Infusion de feuilles de saule", role: "Principe actif", quantite: "", note: "Fait baisser la fièvre par le bain tiède.", groupe: "Bain tiède" }',
     '{ key: "saule", nom: "Infusion de feuilles de saule", role: "Principe actif", quantite: "225 mL (1/2 hin) versés dans le bain", note: "Fait baisser la fièvre par le bain tiède.", groupe: "Bain tiède" }'),
    ("F-056",
     '{ key: "eau", nom: "Eau du bain tiède", role: "Véhicule", quantite: "", note: "Un bain complet tiède, jamais froid.", groupe: "Bain tiède" }',
     '{ key: "eau", nom: "Eau du bain tiède", role: "Véhicule", quantite: "q.s.p. — un bain complet (environ 20 L)", note: "Un bain complet tiède (37 °C), jamais froid.", groupe: "Bain tiède" }'),
    ("F-056",
     '{ key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "", note: "Un verre d\'eau tiède porte la cuillerée de miel.", groupe: "Boisson" }',
     '{ key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "112 mL (1/4 hin) — un verre", note: "Un verre d\'eau tiède porte la cuillerée de miel.", groupe: "Boisson" }'),
    ("F-059",
     '{ key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "", note: "Assez d\'eau tiède pour le siège.", groupe: "Bain de siège" }',
     '{ key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "q.s.p. — un bassin (environ 5 L)", note: "Assez d\'eau tiède (37 °C) pour le siège.", groupe: "Bain de siège" }'),
    ("F-047",
     '{ key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "en quantité suffisante", note: "Détend la pâte molle." }',
     '{ key: "eau", nom: "Eau tiède", role: "Véhicule", quantite: "q.s.p. — environ 28 mL (2 ro)", note: "Détend la pâte molle." }'),
    ("F-057",
     '{ key: "natron", nom: "Natron", role: "Adjuvant", quantite: "1 pincée", note: "Rapporte les sels perdus par la diarrhée." }',
     '{ key: "natron", nom: "Natron", role: "Adjuvant", quantite: "une pincée (2 à 3 g)", note: "Rapporte les sels perdus par la diarrhée." }'),
    ("F-032",
     '{ key: "encens", nom: "Encens", role: "Principe actif", quantite: "14 mL (1 ro) sur charbons", note: "Fumigation brève qui ouvre la respiration." }',
     '{ key: "encens", nom: "Encens", role: "Principe actif", quantite: "14 mL (1 ro) par fumigation, sur charbons", note: "Fumigation brève qui ouvre la respiration." }'),
]

PRECAUTIONS = {
    "F-025": "Sang dans les selles avec fièvre, déshydratation (soif, pli cutané, urines rares), selles glairo-sanglantes abondantes ou plus de 48 heures : dysenterie bacillaire ou amibiase — URGENCE, réhydrater (sels de réhydratation orale) et renvoyer. Nourrisson et femme enceinte : renvoyer d'emblée. La potion ne remplace pas la réhydratation.",
    "F-032": "Détresse respiratoire (respiration rapide, tirage, lèvres bleues, parole impossible), fièvre élevée avec douleur de poitrine, ou crise qui dure malgré la fumigation : URGENCE-PRATICIEN. Fumigation : pièce aérée, durée brève ; jamais chez l'asthmatique en crise ni le nourrisson. Pavot : une seule prise par crise, jamais chez l'enfant.",
    "F-042": "Sang abondant, caillots, fièvre, douleur lombaire ou vomissements : URGENCE-PRATICIEN. Hématurie qui persiste après la cure, ou urines rouges sans douleur après 50 ans : rechercher la bilharziose (test) et une tumeur de la vessie — renvoyer. Grossesse : renvoyer.",
    "F-043": "Fièvre élevée avec frissons, confusion, vomissements, douleur lombaire d'un côté ou urine fétide : pyélonéphrite aiguë — URGENCE (antibiothérapie à décider par le praticien). Enfant, femme enceinte, homme, diabétique : renvoyer. Cure de dix jours au plus ; ail cru : brûlure d'estomac — donner au cours du repas.",
    "F-048": "Saignement qui ne s'arrête pas après 20 minutes de compression, répété chaque jour, des deux narines, avec ecchymoses ou sous anticoagulants : URGENCE-PRATICIEN (trouble de l'hémostase). Ne jamais introduire la mèche à l'aveugle ; faire mesurer la tension. Ne pas se moucher pendant 24 heures.",
    "F-055": "La myrrhe est à éviter en cas de grossesse (stimulant utérin). Articulation rouge, chaude et gonflée avec fièvre : arthrite infectieuse — URGENCE, ne pas masser. Polyarthrite avec amaigrissement, fièvre ou atteinte des yeux : maladie systémique — renvoyer.",
    "F-058": "Isolement des autres enfants — la contagiosité est reconnue par la source. Fièvre élevée avec cou raide, somnolence, purpura (taches qui ne s'effacent pas à la pression), déshydratation ou convulsions : URGENCE-PRATICIEN. Nourrisson de moins de trois mois avec fièvre : URGENCE. Ne pas percer les vésicules ; couper les ongles de l'enfant.",
    "F-073": "Grossesse confirmée : suivi du praticien — la fumigation cesse et aucun pessaire ne se pose. Saignement, douleur pelvienne ou fièvre pendant la cure : renvoyer. Fumigation : pièce aérée, jamais pendant la grossesse.",
}


def bloc(code: str):
    d = src.index(f'\n  "{code}": {{')
    f = src.index("\n  },\n", d)
    return d, f


manquants = 0
for code, ancien, nouveau in QUANTITES:
    d, f = bloc(code)
    segment = src[d:f]
    if nouveau in segment:
        continue
    if ancien not in segment:
        print(f"INTROUVABLE {code} : {ancien[:70]}…")
        manquants += 1
        continue
    src = src[:d] + segment.replace(ancien, nouveau, 1) + src[f:]

import re
for code, texte in PRECAUTIONS.items():
    d, f = bloc(code)
    segment = src[d:f]
    nouveau = re.sub(r'precautions: "[^"]*"', f'precautions: "{texte}"', segment, count=1)
    if nouveau == segment:
        print(f"PRÉCAUTIONS INTROUVABLES {code}")
        manquants += 1
        continue
    src = src[:d] + nouveau + src[f:]

if manquants:
    sys.exit(1)
open(PATH, "w", encoding="utf-8").write(src)
print("Quantités et précautions mises à jour")
