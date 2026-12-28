"""Icône ORACLEK — applis Windows et favicon : carré arrondi indigo, filet or,
ankh doré en relief ; décliné en 256/128/64/48/32/16 px (variante simplifiée
pour les petites tailles), assemblé en .ico multi-résolutions (entrées PNG)."""
import os

from PIL import Image, ImageDraw, ImageFilter

SORTIE = "/home/z/my-project/download"
os.makedirs(SORTIE, exist_ok=True)

INDIGO_HAUT = (43, 39, 102)
INDIGO_BAS = (18, 15, 52)
OR_HAUT = (247, 222, 142)
OR_MILIEU = (201, 162, 39)
OR_BAS = (150, 116, 34)


def _melange(c1, c2, t):
    return tuple(int(c1[i] * (1 - t) + c2[i] * t) for i in range(3)) + (255,)


def degrade(taille, haut, bas, milieu=None):
    """Dégradé vertical (éventuellement à trois teintes) — ligne de 1 px étirée."""
    ligne = Image.new("RGBA", (1, taille))
    px = ligne.load()
    for y in range(taille):
        t = y / max(1, taille - 1)
        if milieu is None:
            px[0, y] = _melange(haut, bas, t)
        elif t < 0.5:
            px[0, y] = _melange(haut, milieu, t * 2)
        else:
            px[0, y] = _melange(milieu, bas, (t - 0.5) * 2)
    return ligne.resize((taille, taille), Image.NEAREST)


def ankh_mask(unite, epaisseur=1.0):
    """Forme de l'ankh (anse, bras, tige) dans un repère 1000×1000, rendue à
    la taille `unite` ; `epaisseur` > 1 épaissit les traits pour les petites tailles."""
    k = unite / 1000
    m = Image.new("L", (unite, unite), 0)
    d = ImageDraw.Draw(m)
    e = epaisseur

    def box(x0, y0, x1, y1):
        return (x0 * k, y0 * k, x1 * k, y1 * k)

    # anse : anneau (ellipse extérieure moins ellipse intérieure)
    d.ellipse(box(345, 185, 655, 585), fill=255)
    d.ellipse(box(345 + 66 * e, 185 + 66 * e, 655 - 66 * e, 585 - 66 * e), fill=0)
    # bras horizontal
    d.rounded_rectangle(box(262, 462, 738, 462 + 86 * e), radius=43 * e * k, fill=255)
    # tige verticale, légèrement évasée vers le bas
    d.rounded_rectangle(box(500 - 44 * e, 540, 500 + 44 * e, 900), radius=26 * e * k, fill=255)
    d.polygon([((500 - 44 * e) * k, 540 * k), ((500 + 44 * e) * k, 540 * k), (532 * k, 898 * k), (468 * k, 898 * k)], fill=255)
    return m


def rendu(taille, petit=False):
    u = 1000
    S = 3  # suréchantillonnage
    U = u * S
    img = degrade(U, INDIGO_HAUT, INDIGO_BAS)
    # léger halo lumineux en haut à gauche
    halo = Image.new("RGBA", (U, U), (0, 0, 0, 0))
    hd = ImageDraw.Draw(halo)
    hd.ellipse((-U * 0.35, -U * 0.55, U * 0.75, U * 0.35), fill=(120, 110, 200, 70))
    halo = halo.filter(ImageFilter.GaussianBlur(U // 14))
    img.alpha_composite(halo)

    # masque du carré arrondi
    arrondi = Image.new("L", (U, U), 0)
    ImageDraw.Draw(arrondi).rounded_rectangle((0, 0, U - 1, U - 1), radius=int(U * 0.22), fill=255)

    if not petit:
        # filet or intérieur
        filet = Image.new("RGBA", (U, U), (0, 0, 0, 0))
        ImageDraw.Draw(filet).rounded_rectangle((int(U * 0.05),) * 2 + (U - int(U * 0.05),) * 2, radius=int(U * 0.19), outline=(201, 162, 39, 170), width=max(2, U // 110))
        img.alpha_composite(filet)
        # anneau discret autour de l'ankh
        anneau = Image.new("RGBA", (U, U), (0, 0, 0, 0))
        ImageDraw.Draw(anneau).ellipse((U * 0.17, U * 0.17, U * 0.83, U * 0.83), outline=(201, 162, 39, 95), width=max(2, U // 150))
        img.alpha_composite(anneau)

    e = 1.35 if petit else 1.0
    masque = ankh_mask(U, e)
    # ombre portée
    ombre = Image.new("RGBA", (U, U), (0, 0, 0, 0))
    ombre.paste((0, 0, 0, 140), (int(U * 0.008), int(U * 0.014)), masque)
    ombre = ombre.filter(ImageFilter.GaussianBlur(U // 90))
    img.alpha_composite(ombre)
    # ankh doré (dégradé vertical) découpé par le masque
    or_ = degrade(U, OR_HAUT, OR_BAS, milieu=OR_MILIEU)
    img.paste(or_, (0, 0), masque)
    # reflet : léger éclaircissement en haut des formes
    reflet = Image.new("RGBA", (U, U), (0, 0, 0, 0))
    haut = Image.new("L", (U, U), 0)
    haut.paste(255, (0, 0, U, int(U * 0.42)))
    haut = haut.filter(ImageFilter.GaussianBlur(U // 30))
    combine = Image.composite(masque, Image.new("L", (U, U), 0), haut)
    reflet.paste((255, 240, 200, 70), (0, 0), combine)
    img.alpha_composite(reflet)

    img.putalpha(arrondi)
    return img.resize((taille, taille), Image.LANCZOS)


TAILLES = [(256, False), (128, False), (64, False), (48, True), (32, True), (16, True)]
images = {t: rendu(t, petit) for t, petit in TAILLES}

# .ico : entrées PNG (Windows Vista+)
import struct
blobs = []
for t, _ in TAILLES:
    import io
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
print("ico :", os.path.getsize(os.path.join(SORTIE, "ORACLEK.ico")), "octets")

# planche de contrôle : tailles réelles et zoom 4×
planche = Image.new("RGBA", (6 * 96, 96 + 300), (245, 242, 233, 255))
x = 8
for t, _ in TAILLES:
    planche.alpha_composite(images[t], (x, 24))
    x += 96
planche.alpha_composite(images[16].resize((128, 128), Image.NEAREST), (8, 130))
planche.alpha_composite(images[32].resize((192, 192), Image.NEAREST), (150, 130))
planche.alpha_composite(images[48].resize((240, 240), Image.LANCZOS), (360, 130))
planche.alpha_composite(images[256], (620, 130))
planche.convert("RGB").save("/tmp/oraclek_icone_planche.png")
print("planche ok")
