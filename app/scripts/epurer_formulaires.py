"""Formulaires épurés : retrait des paragraphes de commentaire (introduction sous
le titre, explications de champ longues) ; seuls les libellés et les indices
courts restent."""
import re

ROOT = "/home/z/my-project/oraclek-v4/src/components/consult/"
FORMS = ["stellometrie-form.tsx", "oniromancie-form.tsx", "medicometrie-form.tsx", "archimetrie-form.tsx"]
PARAGRAPHE = re.compile(r'\n[ \t]*<p className="mt-1 text-sm text-\[#6b7280\]">([\s\S]*?)</p>')

for nom in FORMS:
    s = open(ROOT + nom, encoding="utf-8").read()
    s, n_intro = re.subn(r'\n[ \t]*<p className="mt-2 max-w-2xl text-sm text-white/70">[\s\S]*?</p>', "", s)
    retires = []
    conserves = []

    def trier(m):
        texte = re.sub(r"<[^>]+>", "", m.group(1))
        texte = re.sub(r"\s+", " ", texte.replace("&apos;", "'")).strip()
        if len(texte) > 140:
            retires.append(texte[:80])
            return ""
        conserves.append(texte[:80])
        return m.group(0)

    s = PARAGRAPHE.sub(trier, s)
    open(ROOT + nom, "w", encoding="utf-8").write(s)
    print(f"== {nom} : intro retirée {n_intro} ; paragraphes longs retirés {len(retires)} ; conservés {len(conserves)}")
    for t in retires:
        print("   - " + t)
    for t in conserves:
        print("   gardé : " + t)
