"""Retire les commentaires explicatifs des formulaires et passe les libellés
du résultat en langage clair (plus de « consigné », « volet », « table des cas »,
« sekhed met », ni paragraphe de méthode)."""
import re
import sys

ROOT = "/home/z/my-project/oraclek-v4/src/components/consult/"


def ouvrir(nom):
    return open(ROOT + nom, encoding="utf-8").read()


def ecrire(nom, s):
    open(ROOT + nom, "w", encoding="utf-8").write(s)
    print(f"ok {nom}")


def subn(s, motif, remplacement, attendu, nom):
    s2, n = re.subn(motif, remplacement, s, flags=re.S)
    if n != attendu:
        print(f"[{nom}] motif {motif[:60]!r} : {n} matchs, {attendu} attendus")
        sys.exit(1)
    return s2


# ————— Formulaires : descriptions d'objectif et détails d'option —————
for nom in ["stellometrie-form.tsx", "oniromancie-form.tsx", "medicometrie-form.tsx", "archimetrie-form.tsx"]:
    s = ouvrir(nom)
    s = subn(s, r'\n[ \t]*<span className="mt-1 block text-xs leading-relaxed text-\[#6b7280\]">\s*\{item\.description\}\s*</span>', "", 1, nom)
    ecrire(nom, s)

# Stellométrie : explications de champ et détails des options
nom = "stellometrie-form.tsx"
s = ouvrir(nom)
s = subn(s, r'\n[ \t]*<p className="mt-1 text-xs text-\[#6b7280\]">[^<]*</p>', "", 2, nom)
s = subn(s, r'\n[ \t]*<span className="mt-1\.5 block text-xs leading-relaxed text-\[#6b7280\]">\s*\{option\.detail\}\s*</span>', "", 2, nom)
ecrire(nom, s)

# Oniromancie : détail sous chaque image
nom = "oniromancie-form.tsx"
s = ouvrir(nom)
s = subn(s, r'\n[ \t]*\{item\.detail \? \(\s*<span className="text-\[10px\] leading-tight text-\[#6b7280\]">\{item\.detail\}</span>\s*\) : null\}', "", 1, nom)
ecrire(nom, s)

# Médicométrie : description du cas, ligne d'état, note de méthode, pharmacopée
nom = "medicometrie-form.tsx"
s = ouvrir(nom)
s = subn(s, r'\n[ \t]*<p className="rounded-lg bg-white px-3 py-2 text-xs italic leading-relaxed text-\[#374151\] ring-1 ring-\[#eee9df\]">\s*\{cas\.description\}\s*</p>', "", 1, nom)
s = subn(s, r'\{examCountFor\(cas\.key\)\} signe\{examCountFor\(cas\.key\) > 1 \? "s" : ""\} consigné\s*\{examCountFor\(cas\.key\) > 1 \? "s" : ""\} · verdict\{" "\}\s*\{preview\.verdict\.label\.toLowerCase\(\)\} : \{preview\.verdict\.conduite\}',
         '{examCountFor(cas.key)} signe{examCountFor(cas.key) > 1 ? "s" : ""} relevé\n                            {examCountFor(cas.key) > 1 ? "s" : ""} · {preview.verdict.conduite}', 1, nom)
s = subn(s, r'\n[ \t]*<p className="text-\[11px\] leading-relaxed text-\[#6b7280\]">\s*Fiche professionnelle \(Prêtres Guérisseurs Komians[\s\S]*?</p>', "", 1, nom)
s = subn(s, r'\n[ \t]*<p className="mt-2 text-xs leading-relaxed text-\[#374151\]">\s*Corpus harmonisé avec la Médicométrie[\s\S]*?</p>', "", 1, nom)
s = subn(s, r'\n[ \t]*<p className="text-\[11px\] leading-relaxed text-\[#6b7280\]">\{PHARMACOPEE_SOURCE\}</p>', "", 1, nom)
for a, b in [
    ("Prescription (ME-4) — le remède retenu et la fiche de chacun de ses éléments", "Prescription — le remède retenu et la fiche de chacun de ses éléments"),
    ("Verdict et prescription (ME-2, ME-4)", "Verdict et prescription"),
    (">Verdict (ME-2)<", ">Verdict<"),
    ('"Examen adapté (ME-1 · sekhed met)"', '"Examen adapté au cas"'),
    ("Examen général — sekhed met (chapitre 3)", "Examen général"),
]:
    if a not in s:
        print(f"[{nom}] introuvable : {a[:60]!r}")
        sys.exit(1)
    s = s.replace(a, b)
if "PHARMACOPEE_SOURCE" in s:
    # l'import n'est plus utilisé : on le retire de la liste
    s2, n = re.subn(r"\n\s*PHARMACOPEE_SOURCE,", "", s)
    if n != 1:
        print(f"[{nom}] import PHARMACOPEE_SOURCE : {n} matchs")
        sys.exit(1)
    s = s2
ecrire(nom, s)

# ————— Page de résultat : libellés en langage clair, paragraphe de méthode retiré —————
nom = "consultation-result.tsx"
s = ouvrir(nom)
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
    ('<strong className="text-[#1e1b4b]">2. Incantation</strong> pendant le', '<strong className="text-[#1e1b4b]">2. Formule</strong> pendant le'),
]
for a, b in paires:
    if a not in s:
        print(f"[{nom}] introuvable : {a[:70]!r}")
        sys.exit(1)
    s = s.replace(a, b)
n = s.count(">Suites consignées<")
if n != 2:
    print(f"[{nom}] 'Suites consignées' : {n} occurrences")
    sys.exit(1)
s = s.replace(">Suites consignées<", ">Suites<")
s = subn(s, r'\n[ \t]*<p className="mt-1 text-\[11px\] leading-relaxed text-\[#6b7280\]">\s*La prescription ne liste pas les plantes[\s\S]*?</p>', "", 1, nom)
ecrire(nom, s)
