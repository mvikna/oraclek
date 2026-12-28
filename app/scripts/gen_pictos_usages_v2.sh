#!/bin/bash
# Refonte complète des pictos « Pourquoi consultez-vous l'oracle ? »
# (les 4 objectifs de chacune des 4 systèmes : Stellométrie, Onirométrie,
# Médicométrie, Archimétrie). 12 refaits + 4 nouveaux pour la Stellométrie.
# Style égyptisant unifié : nature morte, palette sable/or/lapis, ligne fine —
# sans anachronisme (pas de stylo, pas de tasse à anse, pas de lampe diya).
set -u
P=/home/z/my-project/oraclek-v4/public/img/pictos
STYLE="flat vector illustration in ancient Egyptian art style, one single centered still-life object, clean thin dark brown outline, warm sandstone beige gold ochre and deep lapis blue palette, subtle turquoise accent, soft flat shading, generous white margin, plain white background, no text, no letters, square icon"

declare -A IMGS=(
  # Stellométrie — l'oracle des 36 décans (ciel et étoiles)
  ["stello_usage_chemin"]="a path of small golden stars rising over a sand dune toward one large radiant five-pointed star, deep lapis blue night sky"
  ["stello_usage_conseil"]="an Egyptian papyrus calendar sheet with a small grid of days, one day marked with a golden circle, a small sun disc above the papyrus"
  ["stello_usage_evenement"]="a bright comet with a long golden tail crossing a deep lapis blue night sky above the silhouette of a stone obelisk"
  ["stello_usage_question"]="an Egyptian bronze arm-shaped censer held upright, with one curl of fragrant smoke rising toward a small star"

  # Onirométrie — les songes
  ["oni_usage_lecture"]="an Egyptian carved wooden bed with an elegant headrest, a crescent moon and a few small stars above it"
  ["oni_usage_ancien"]="an unrolled old papyrus with faint hieroglyph columns, a dry reed pen and a small round ink pot beside it"
  ["oni_usage_action"]="a small Egyptian temple pylon gate standing open, a golden rising sun on the horizon behind it"
  ["oni_usage_question"]="a lotus-shaped oil lamp with a soft flame beside a carved wooden headrest, under a crescent moon and one star"

  # Médicométrie — la médecine par les oracles
  ["med_usage_examen"]="a shallow copper bowl, a rolled linen bandage and a small bronze blade arranged on a woven reed mat"
  ["med_usage_passe"]="a rounded sandstone healing stela with faint carved hieroglyphs, standing on a small stone base"
  ["med_usage_prevention"]="a bundle of dried medicinal herbs tied with a cord, beside a small blue faience Eye of Horus amulet"
  ["med_usage_suivi"]="a stone pot of ointment beside a small faience beaker without handle and a papyrus sheet with a short list of tick marks"

  # Archimétrie — l'architecture sacrée
  ["archi_usage_construction"]="a papyrus building plan with a pyramid drawing on it, beside a knotted measuring cord stretched between two wooden stakes"
  ["archi_usage_calendrier"]="a circular stone Nilotic calendar wheel divided into three sectors, one sector highlighted in gold, a small sun disc above the wheel"
  ["archi_usage_existant"]="a fine limestone wall of dressed blocks with a plumb line and a wooden cubit rod leaning against it"
  ["archi_usage_fondation"]="a low cloth with small clay bricks, round bread loaves and a tiny gold ankh amulet arranged as a foundation deposit"
)

if [ $# -gt 0 ]; then
  outer=("$@")
else
  outer=("ALL")
fi

for pick in "${outer[@]}"; do
  if [ -n "${IMGS[$pick]:-}" ]; then
    keys=("$pick")
  else
    keys=("${!IMGS[@]}")
  fi
  for key in "${keys[@]}"; do
    out="$P/${key}.png"
    echo "== génération $key"
    z-ai image -p "${IMGS[$key]}, $STYLE" -o "$out" -s 1024x1024 >/dev/null 2>&1
    if [ -s "$out" ]; then echo "   ok ($(stat -c%s "$out") octets)"; else echo "   ÉCHEC $key"; fi
  done
done
echo "terminé"
