"""Dernier passage :paragraphes restants des formulaires, encadrés « la réponse
sera sans ambiguïté », libellés « oracle », « incubation », « consigné » ;
libellés de la page de résultat."""
import re
import sys

C = "/home/z/my-project/oraclek-v4/src/components/consult/"


def editer(nom, paires=(), regex=()):
    s = open(C + nom, encoding="utf-8").read()
    for a, b in paires:
        if a not in s:
            print(f"[{nom}] introuvable : {a[:70]!r}")
            sys.exit(1)
        s = s.replace(a, b)
    for motif, remplacement, attendu in regex:
        s, n = re.subn(motif, remplacement, s, flags=re.S)
        if n != attendu:
            print(f"[{nom}] regex {motif[:60]!r} : {n} matchs, {attendu} attendus")
            sys.exit(1)
    open(C + nom, "w", encoding="utf-8").write(s)
    print(f"ok {nom}")


PAR_RESTANTS = (r'\n[ \t]*<p className="mt-1 text-sm text-\[#6b7280\]">[\s\S]*?</p>', "", 2)
editer("oniromancie-form.tsx", paires=[
    ("Cochez au moins un symbole observé dans la table oniroscopique.", "Cochez au moins une image du songe."),
    ('placeholder="Une seule question par incubation — exemple : puis-je prêter cette somme ce mois-ci ?"',
     'placeholder="Une seule question, posée avant de dormir — exemple : puis-je prêter cette somme ce mois-ci ?"'),
    ('placeholder="Facultatif — une seule question par incubation"', 'placeholder="Facultatif — une seule question, posée avant le sommeil"'),
], regex=[PAR_RESTANTS])

editer("archimetrie-form.tsx", paires=[
    ("`Rite de fondation consigné pour le ${dateDebut}`", "`Rite de fondation prévu le ${dateDebut}`"),
], regex=[PAR_RESTANTS])

editer("stellometrie-form.tsx", paires=[
    ('label: "Poser une question à l\'oracle"', 'label: "Poser une question"'),
    ('"Poser la question à l\'oracle"', '"Poser la question"'),
], regex=[
    (r'\n[ \t]*<div className="rounded-xl border border-\[#e7e2d8\] bg-\[#fbfaf6\] p-3 text-xs leading-relaxed text-\[#374151\]">\s*La réponse sera sans ambiguïté[\s\S]*?</div>', "", 2),
])

editer("consultation-result.tsx", paires=[
    ('"Ce que l\'oracle identifie d\'après les documents : l\'affection, le signe, le verdict."', '"Ce que l\'examen identifie : l\'affection, le signe, le verdict."'),
    ('"Ce que l\'oracle identifie d\'après les documents, dit simplement."', '"Ce que l\'examen identifie, dit simplement."'),
    ('titre="Volet rituel de la relecture — consolidation et prévention de rechute"', 'titre="Rite de la relecture — consolidation et prévention de la rechute"'),
    ('titre="Volet rituel du suivi — conduite et achèvement"', 'titre="Rite du suivi — conduite et achèvement"'),
    ('titre="Volet rituel de la prévention — garde de la saison"', 'titre="Rite de la prévention — garde de la saison"'),
])
