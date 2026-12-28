"""Page de résultat : libellés en langage clair, paragraphe de méthode retiré."""
import re
import sys

p = "/home/z/my-project/oraclek-v4/src/components/consult/consultation-result.tsx"
s = open(p, encoding="utf-8").read()
paires = [
    ('hint="Ce qui a été consigné, sans interprétation : les symptômes ne sont pas le diagnostic."', 'hint="Ce qui a été relevé : les symptômes ne sont pas le diagnostic."'),
    (">Déroulement consigné<", ">Déroulement<"),
    (">Effets consignés<", ">Effets<"),
    (">Saison consignée<", ">Saison<"),
    (">Matériau consigné<", ">Matériau<"),
    ("Motif consigné : ", "Motif : "),
    ("Aucun signe consigné pour ce cas — verdict INCONNU, renvoi à l&apos;examen.", "Aucun signe relevé pour ce cas — verdict indécidable, reprendre l&apos;examen."),
    ("Examen général (sekhed met)", "Examen général"),
    ("Saison visée par les dates consignées", "Saison des dates choisies"),
    ("Jour consigné — funeste : le rite ne s'ouvre pas ce jour-là", "Jour choisi — défavorable : le rite ne s'ouvre pas ce jour-là"),
    ("Jour consigné pour le rite", "Jour choisi pour le rite"),
    ("Affection(s) identifiée(s) dans la table des cas", "Affection(s) identifiée(s)"),
    ("Volet physique (remède et geste) et volet rituel (parole et acte).", "Le traitement (remède et geste) et le rite (parole et acte)."),
    ("Volet physique (consigne du jour) et volet rituel : offrande, encens, amulette et parole efficace.", "Le traitement (ce qu'il faut faire) et le rite : offrande, encens, amulette et formule."),
    ("Traitements propres aux formes consignées", "Traitements propres aux formes relevées"),
    ("Aspect rituel — la parole et l&apos;acte", "Le rite — la parole et l&apos;acte"),
    ('<strong className="text-[#1e1b4b]">2. Incantation</strong> pendant la', '<strong className="text-[#1e1b4b]">2. Formule</strong> pendant la'),
    ("le seigneur des paroles du Netjer.", "le seigneur des paroles divines."),
]
for a, b in paires:
    if a not in s:
        print(f"introuvable : {a[:70]!r}")
        sys.exit(1)
    s = s.replace(a, b)
n = s.count(">Suites consignées<")
if n != 2:
    print(f"'Suites consignées' : {n} occurrences")
    sys.exit(1)
s = s.replace(">Suites consignées<", ">Suites<")
s, k = re.subn(r'\n[ \t]*<p className="mt-1 text-\[11px\] leading-relaxed text-\[#6b7280\]">\s*La prescription ne liste pas les plantes[\s\S]*?</p>', "", s)
if k != 1:
    print(f"paragraphe pharmacopée : {k} matchs")
    sys.exit(1)
open(p, "w", encoding="utf-8").write(s)
print("ok consultation-result.tsx")
