"""Allègement des pictos : les images s'affichent au maximum à 64 px (h-16) ;
les sources à 1024 px sont ramenées à 256 px (4× en rétine), puis chaque image
est quantifiée en palette (essai de plusieurs variantes, conservation de la
plus petite sans perdre la transparence). Originales sauvegardées hors de public/."""
import io
import os
import shutil

from PIL import Image

D = "public/img/pictos"
BACKUP = ".backup-pictos-optim"
os.makedirs(BACKUP, exist_ok=True)


def a_transparence(im: Image.Image) -> bool:
    return im.convert("RGBA").getchannel("A").getextrema()[0] < 255


total_avant = total_apres = 0
redimensionnees = 0
for f in sorted(os.listdir(D)):
    if not f.endswith(".png"):
        continue
    p = os.path.join(D, f)
    sauvegarde = os.path.join(BACKUP, f)
    if not os.path.exists(sauvegarde):
        shutil.copy2(p, sauvegarde)
    original = Image.open(sauvegarde).convert("RGBA")
    total_avant += os.path.getsize(sauvegarde)
    image = original
    if max(image.size) > 256:
        image = image.resize((256, 256), Image.LANCZOS)
        redimensionnees += 1
    candidats: list[bytes] = []
    for couleurs, trame in [
        (256, Image.Dither.FLOYDSTEINBERG),
        (256, Image.Dither.NONE),
        (128, Image.Dither.FLOYDSTEINBERG),
        (128, Image.Dither.NONE),
        (64, Image.Dither.NONE),
    ]:
        q = image.quantize(colors=couleurs, method=Image.Quantize.FASTOCTREE, dither=trame)
        buf = io.BytesIO()
        q.save(buf, format="PNG", optimize=True)
        candidats.append(buf.getvalue())
    buf = io.BytesIO()
    image.save(buf, format="PNG", optimize=True)
    candidats.append(buf.getvalue())
    source_transparente = a_transparence(original)
    valables = [
        c for c in candidats if not source_transparente or a_transparence(Image.open(io.BytesIO(c)))
    ] or [candidats[-1]]
    meilleur = min(valables, key=len)
    with open(p, "wb") as fh:
        fh.write(meilleur)
    total_apres += len(meilleur)

print(f"images : {redimensionnees} redimensionnées ; {total_avant/1e6:.1f} Mo → {total_apres/1e6:.1f} Mo")
