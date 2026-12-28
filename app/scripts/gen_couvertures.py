"""Couvertures DE SECOURS de la Collection Kamitométrie (plus utilisées : les
pages de garde officielles Édition IKNA sont installées dans public/img/livres).
Ce script ne sert qu'à régénérer des couvertures de remplacement. : format 15 × 24 cm
(900 × 1440 px), série homogène reprenant la page de titre des volumes (fond
crème, filet or, pictogramme de l'activité, auteur, Maison de Vie IKNA), une
couleur d'accent par activité. Les vraies couvertures Lulu pourront remplacer
ces fichiers dans public/img/livres/ sans rien changer d'autre."""
import os

from PIL import Image, ImageDraw, ImageFont

S = 2  # échelle
L, H = 450 * S, 720 * S
SORTIE = "/home/z/my-project/oraclek-v4/public/img/livres"
P = "/home/z/my-project/oraclek-v4/public/img/pictos"
os.makedirs(SORTIE, exist_ok=True)

CREME = (247, 240, 222)
OR = (176, 141, 50)
OR_SOMBRE = (138, 109, 31)
ENCRE = (30, 27, 75)

SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SERIF_GRAS = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

LIVRES = [
    ("stellometrie", "Stellométrie", "L’oracle des 36 décans : calendrier, ciel et lecture du jour", (7, 60, 124), f"{P}/sys_astralite.png"),
    ("onirometrie", "Onirométrie", "Le songe comme signe : consigner, classer, peser, lire", (91, 18, 94), f"{P}/sys_oniromancie.png"),
    ("archimetrie", "Archimétrie", "L’architecture cosmologique : mesures, tracé, stabilité", (180, 83, 9), f"{P}/archi_pyramide.png"),
    ("medicometrie", "Médicométrie", "La médecine par les oracles : examen, triple verdict, formulaire", (15, 118, 110), f"{P}/med_ib.png"),
]


def police(chemin, taille):
    return ImageFont.truetype(chemin, taille * S)


def centrer(draw, y, texte, font, couleur):
    largeur = draw.textlength(texte, font=font)
    draw.text(((L - largeur) / 2, y), texte, font=font, fill=couleur)
    return y


def couverture(key, titre, sous_titre, accent, picto):
    img = Image.new("RGB", (L, H), CREME)
    d = ImageDraw.Draw(img)
    marge = 48 * S
    # cadre fin or + filet
    d.rectangle((marge, marge, L - marge, H - marge), outline=OR, width=2 * S)
    d.rectangle((marge + 8 * S, marge + 8 * S, L - marge - 8 * S, H - marge - 8 * S), outline=(214, 190, 140), width=S)
    # bandeau d'accent
    d.rectangle((marge + 8 * S, marge + 8 * S, L - marge - 8 * S, marge + 8 * S + 14 * S), fill=accent)
    # collection
    centrer(d, 110 * S, "COLLECTION KAMITOMÉTRIE", police(SANS, 11), OR_SOMBRE)
    # pictogramme
    embleme = Image.open(picto).convert("RGBA")
    cote = 170 * S
    embleme = embleme.resize((cote, cote), Image.LANCZOS)
    fond = Image.new("RGBA", (cote + 24 * S, cote + 24 * S), (255, 255, 255, 255))
    fond.alpha_composite(embleme, (12 * S, 12 * S))
    img.paste(fond.convert("RGB"), ((L - cote - 24 * S) // 2, 170 * S))
    # titre
    f_titre = police(SERIF_GRAS, 46 if len(titre) <= 12 else 40)
    d = ImageDraw.Draw(img)
    y = 380 * S
    centrer(d, y, titre, f_titre, ENCRE)
    # filet sous le titre
    d.line((L / 2 - 60 * S, y + 70 * S, L / 2 + 60 * S, y + 70 * S), fill=OR, width=2 * S)
    # sous-titre (retour à la ligne automatique ~32 caractères)
    f_sous = police(SERIF, 19)
    mots = sous_titre.split(" ")
    lignes, courante = [], ""
    for mot in mots:
        essai = (courante + " " + mot).strip()
        if d.textlength(essai, font=f_sous) > (L - 2 * marge - 60 * S):
            lignes.append(courante)
            courante = mot
        else:
            courante = essai
    lignes.append(courante)
    y = 468 * S
    for ligne in lignes:
        y = centrer(d, y, ligne, f_sous, (70, 60, 40)) + 28 * S
    # auteur (bloc fixe, séparé du bloc éditeur)
    centrer(d, 566 * S, "Prof. ACHIEPO YAPO", police(SERIF_GRAS, 22), ENCRE)
    centrer(d, 596 * S, "Prêtre guérisseur komian, oracle tradipraticien", police(SANS, 12), (90, 80, 60))
    # éditeur
    base = H - 96 * S
    d.line((L / 2 - 40 * S, base, L / 2 + 40 * S, base), fill=OR, width=S)
    centrer(d, base + 12 * S, "MAISON DE VIE IKNA · ABIDJAN", police(SANS, 12), OR_SOMBRE)
    centrer(d, base + 32 * S, "Édition 2026", police(SANS, 11), (120, 105, 70))
    img.save(f"{SORTIE}/{key}.jpg", quality=88, optimize=True)
    return lignes


for livre in LIVRES:
    lignes = couverture(*livre)
    print(livre[0], "→", len(lignes), "lignes de sous-titre")

# planche de contrôle
vignettes = [Image.open(f"{SORTIE}/{k}.jpg").resize((300, 480), Image.LANCZOS) for k, *_ in LIVRES]
planche = Image.new("RGB", (4 * 320, 500), "white")
for i, v in enumerate(vignettes):
    planche.paste(v, (10 + i * 320, 10))
planche.save("/tmp/livres/planche.jpg", quality=80)
print("planche ok")
