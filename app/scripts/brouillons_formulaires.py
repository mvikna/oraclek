"""Brouillons automatiques : les états de saisie des quatre formulaires passent
par useBrouillon (sauvegarde navigateur), bandeau de restauration sous
l'en-tête du formulaire, effacement dès que la consultation est rendue."""
import re
import sys

C = "/home/z/my-project/oraclek-v4/src/components/consult/"
FORMS = {
    "stellometrie-form.tsx": ("stellometrie", ["usage", "clientId", "birthDate", "birthTime", "methode", "evenement", "activite", "dateMode", "dateDebut", "dateFin", "deroulement", "natureEvenement", "questionTheme", "questionDetail"]),
    "oniromancie-form.tsx": ("oniromancie", ["step", "usage", "clientId", "dreamDate", "moment", "charge", "persistance", "relation", "questionDetail", "suites", "activite", "dateMode", "dateDebut", "dateFin", "theme", "symbolKeys", "observationKeys", "observationDetail"]),
    "medicometrie-form.tsx": ("medicometrie", ["step", "usage", "clientId", "motif", "saison", "posologie", "medDateDebut", "medDateFin", "dateMode", "suites", "conforme", "effets", "caseKeys", "exams", "gravities", "general"]),
    "archimetrie-form.tsx": ("archimetrie", ["step", "usage", "clientId", "type", "base", "hauteur", "top", "longueur", "largeur", "epaisseur", "materiau", "convertValue", "convertFrom", "convertTo", "stabB", "stabN", "stabM", "lumL0", "lumLambda", "lumX", "travaux", "dateMode", "dateDebut", "dateFin"]),
}

for nom, (form, champs) in FORMS.items():
    s = open(C + nom, encoding="utf-8").read()
    convertis = 0
    for champ in champs:
        motif = re.compile(r"const \[" + re.escape(champ) + r", (\w+)\] = useState(<[^>]+>)?\(")
        s, n = motif.subn(lambda m: f'const [{champ}, {m.group(1)}] = useBrouillon{m.group(2) or ""}("{form}", "{champ}", ', s)
        if n != 1:
            print(f"[{nom}] {champ} : {n} déclarations"); sys.exit(1)
        convertis += n
    # imports
    ancre_import = 'import { ConsultationResult } from "@/components/consult/consultation-result";\n'
    if ancre_import not in s:
        print(f"[{nom}] ancre d'import introuvable"); sys.exit(1)
    s = s.replace(ancre_import, ancre_import + 'import { BrouillonBanniere } from "@/components/consult/brouillon-banniere";\nimport { useBrouillon, effacerBrouillon } from "@/lib/brouillons";\n', 1)
    # bandeau en tête du formulaire
    ancre_form = '        <form onSubmit={handleSubmit} className="space-y-4">\n'
    if s.count(ancre_form) != 1:
        print(f"[{nom}] ancre <form> : {s.count(ancre_form)}"); sys.exit(1)
    s = s.replace(ancre_form, ancre_form + f'          <BrouillonBanniere form="{form}" />\n', 1)
    # effacement après rendu de la consultation
    ancre_ok = "      setState(result);\n    });\n  }"
    if s.count(ancre_ok) != 1:
        print(f"[{nom}] ancre setState(result) : {s.count(ancre_ok)}"); sys.exit(1)
    remplacement_ok = '      setState(result);\n      if (result.consultationId) effacerBrouillon("' + form + '");\n    });\n  }'
    s = s.replace(ancre_ok, remplacement_ok, 1)
    open(C + nom, "w", encoding="utf-8").write(s)
    print(f"ok {nom} : {convertis} états en brouillon")
