"""Icône ORACLEK v2 — composition premium : carré arrondi lapis (dégradé, étoiles,
lueur, filet or double, vignette) + emblème ankh doré (image générée, fond noir
fondu en mode « screen »). Grandes tailles : emblème détaillé ; petites tailles :
version simplifiée (traits épais) pour rester lisible."""
import io
import os
import struct
import sys

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

SRC = "/home/z/my-project/build-windows/icones"
SORTIE = "/home/z/my-project/download"
VARIANTE = sys.argv[1] if len(sys.argv) > 1 else "cand4"
EMBLEME = os.path.join(SRC, f"{VARIANTE}.png")

LAPIS_HAUT = (40, 36, 100)
LAPIS_BAS = (16, 13, 48)
OR = (201, 162, 39)
OR_CLAIR = (245, 214, 120)


def degrade_lineaire(taille, haut, bas):
    ligne = Image.new("RGBA", (1, taille))
    px = ligne.load()
    for y in range(taille):
        t = y / max(1, taille - 1)
        px[0, y] = tuple(int(haut[i] * (1 - t) + bas[i] * t) for i in range(3)) + (255,)
    return ligne.resize((taille, taille), Image.NEAREST)


def fond(unite, petit):
    """Fond lapis : dégradé, lueur centrale, étoiles, vignette, filet or."""
    img = degrade_lineaire(unite, LAPIS_HAUT, LAPIS_BAS)
    # lueur derrière l'emblème
    lueur = Image.new("RGBA", (unite, unite), (0, 0, 0, 0))
    ImageDraw.Draw(lueur).ellipse((unite * 0.18, unite * 0.12, unite * 0.82, unite * 0.80), fill=(90, 80, 190, 110))
    lueur = lueur.filter(ImageFilter.GaussianBlur(unite // 10))
    img = Image.alpha_composite(img, lueur)
    # étoiles fines
    if not petit:
        etoiles = Image.new("RGBA", (unite, unite), (0, 0, 0, 0))
        d = ImageDraw.Draw(etoiles)
        pts = [(0.12, 0.20), (0.84, 0.16), (0.08, 0.62), (0.90, 0.58), (0.22, 0.86), (0.74, 0.90), (0.50, 0.06), (0.94, 0.38), (0.06, 0.40)]
        for i, (x, y) in enumerate(pts):
            r = max(1, int(unite * (0.004 if i % 2 else 0.006)))
            d.ellipse((x * unite - r, y * unite - r, x * unite + r, y * unite + r), fill=(235, 220, 160, 150))
        img = Image.alpha_composite(img, etoiles)
    # vignette
    vign = Image.new("L", (unite, unite), 0)
    ImageDraw.Draw(vign).ellipse((-unite * 0.25, -unite * 0.25, unite * 1.25, unite * 1.25), fill=255)
    vign = vign.filter(ImageFilter.GaussianBlur(unite // 8))
    sombre = Image.new("RGBA", (unite, unite), (5, 3, 20, 150))
    img = Image.composite(img, Image.alpha_composite(img, sombre), vign)
    # reflet supérieur
    reflet = Image.new("RGBA", (unite, unite), (0, 0, 0, 0))
    ImageDraw.Draw(reflet).ellipse((-unite * 0.3, -unite * 0.65, unite * 1.3, unite * 0.35), fill=(255, 255, 255, 36))
    reflet = reflet.filter(ImageFilter.GaussianBlur(unite // 10))
    img = Image.alpha_composite(img, reflet)
    # filet or double
    filet = Image.new("RGBA", (unite, unite), (0, 0, 0, 0))
    d = ImageDraw.Draw(filet)
    m1 = unite * 0.045
    d.rounded_rectangle((m1, m1, unite - m1, unite - m1), radius=unite * 0.19, outline=OR + (210,), width=max(2, int(unite * 0.009)))
    m2 = unite * 0.045 + unite * 0.018
    d.rounded_rectangle((m2, m2, unite - m2, unite - m2), radius=unite * 0.175, outline=OR_CLAIR + (120,), width=max(1, int(unite * 0.003)))
    img = Image.alpha_composite(img, filet)
    return img


def masque_arrondi(unite):
    m = Image.new("L", (unite, unite), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, unite - 1, unite - 1), radius=int(unite * 0.22), fill=255)
    return m


def ankh_simple(unite, epaisseur):
    """Ankh vectoriel doré pour les petites tailles."""
    k = unite / 1000
    m = Image.new("L", (unite, unite), 0)
    d = ImageDraw.Draw(m)
    e = epaisseur

    def b(x0, y0, x1, y1):
        return (x0 * k, y0 * k, x1 * k, y1 * k)

    d.ellipse(b(340, 150, 660, 600), fill=255)
    d.ellipse(b(340 + 70 * e, 150 + 70 * e, 660 - 70 * e, 600 - 70 * e), fill=0)
    d.rounded_rectangle(b(250, 470, 750, 470 + 95 * e), radius=47 * e * k, fill=255)
    d.rounded_rectangle(b(500 - 50 * e, 540, 500 + 50 * e, 900), radius=30 * e * k, fill=255)
    d.polygon([((500 - 50 * e) * k, 540 * k), ((500 + 50 * e) * k, 540 * k), (540 * k, 898 * k), (460 * k, 898 * k)], fill=255)
    or_ = degrade_lineaire(unite, (250, 226, 150), (160, 124, 36))
    or_.putalpha(m)
    return or_


_embleme_cache = {}


def embleme(taille_cible):
    """Emblème généré, fond noir retiré par luminosité, recadré et redimensionné."""
    if taille_cible in _embleme_cache:
        return _embleme_cache[taille_cible]
    im = Image.open(EMBLEME).convert("RGB")
    # recadrage sur le sujet (la colonne la plus large non noire)
    gris = im.convert("L")
    boite = gris.point(lambda v: 255 if v > 28 else 0).getbbox()
    if boite:
        x0, y0, x1, y1 = boite
        c = ((x0 + x1) // 2, (y0 + y1) // 2)
        demi = max(x1 - x0, y1 - y0) // 2 + 20
        im = im.crop((c[0] - demi, c[1] - demi, c[0] + demi, c[1] + demi))
    im = ImageEnhance.Color(im).enhance(1.08)
    im = im.resize((taille_cible, taille_cible), Image.LANCZOS)
    _embleme_cache[taille_cible] = im
    return im


def rendu(taille, petit=False):
    S = 3 if taille >= 128 else 4
    u = taille * S
    img = fond(u, petit)
    if not petit:
        # emblème détaillé fondu en screen (le noir disparaît)
        cote = int(u * 0.82)
        emb = embleme(cote)
        calque = Image.new("RGB", (u, u), (0, 0, 0))
        calque.paste(emb, ((u - cote) // 2, int(u * 0.10)))
        fondu = ImageChops.screen(img.convert("RGB"), calque)
        img = fondu.convert("RGBA")
        # léger halo autour de l'or
        or_mask = calque.convert("L").point(lambda v: 255 if v > 60 else 0).filter(ImageFilter.GaussianBlur(u // 40))
        halo = Image.new("RGBA", (u, u), (255, 200, 90, 0))
        halo.putalpha(or_mask.point(lambda v: int(v * 0.35)))
        img = Image.alpha_composite(img, halo)
    else:
        ank = ankh_simple(u, 1.25 if taille >= 32 else 1.45)
        ombre = Image.new("RGBA", (u, u), (0, 0, 0, 0))
        ombre.paste((0, 0, 0, 150), (int(u * 0.012), int(u * 0.02)), ank.getchannel("A"))
        ombre = ombre.filter(ImageFilter.GaussianBlur(u // 50))
        img = Image.alpha_composite(img, ombre)
        img = Image.alpha_composite(img, ank)
    img.putalpha(masque_arrondi(u))
    fin = img.resize((taille, taille), Image.LANCZOS)
    if taille >= 64:
        fin = fin.filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
    return fin


TAILLES = [(256, False), (128, False), (64, False), (48, True), (32, True), (16, True)]
images = {t: rendu(t, p) for t, p in TAILLES}

# aperçu
apercu = Image.new("RGBA", (300 + 128 + 64 + 48 + 32 + 16 + 120, 300), (243, 239, 229, 255))
x = 20
for t, _ in TAILLES:
    apercu.alpha_composite(images[t], (x, 20))
    x += t + 24
apercu.convert("RGB").save(f"/tmp/oraclek_icone_{VARIANTE}.png")

# sortie si demandé
if "--ecrire" in sys.argv:
    blobs = []
    for t, _ in TAILLES:
        buf = io.BytesIO()
        images[t].save(buf, format="PNG", optimize=True)
        blobs.append(buf.getvalue())
    entete = struct.pack("<HHH", 0, 1, len(blobs))
    offset = 6 + 16 * len(blobs)
    entrees = b""
    for (t, _), b in zip(TAILLES, blobs):
        entrees += struct.pack("<BBBBHHII", t % 256, t % 256, 0, 0, 1, 32, len(b), offset)
        offset += len(b)
    with open(os.path.join(SORTIE, "ORACLEK.ico"), "wb") as fh:
        fh.write(entete + entrees + b"".join(blobs))
    images[256].save(os.path.join(SORTIE, "ORACLEK-icone-256.png"))
    print("écrit : ORACLEK.ico, ORACLEK-icone-256.png")
print("aperçu", f"/tmp/oraclek_icone_{VARIANTE}.png")
