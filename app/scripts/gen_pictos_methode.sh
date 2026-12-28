#!/bin/bash
# Pictos des champs « Méthode d'observation » et « Événement céleste »
# de la Stellométrie (étape ciel de naissance). Style égyptisant unifié
# (nature morte, sable/or/lapis, ligne fine, sans chiffres ni texte).
set -u
P=/home/z/my-project/oraclek-v4/public/img/pictos
STYLE="flat vector illustration in ancient Egyptian art style, one single centered still-life object, clean thin dark brown outline, warm sandstone beige gold ochre and deep lapis blue palette, subtle turquoise accent, soft flat shading, generous white margin, plain white background, no text, no letters, no numbers, square icon"

declare -A IMGS=(
  # Méthode d'observation — comment le praticien fixe le décan du jour
  ["stello_methode_calculee"]="an Egyptian papyrus table with neat rows of small star symbols separated by fine ink lines, a dry reed pen resting on the papyrus"
  ["stello_methode_directe"]="an ancient Egyptian merkhet sighting instrument made of a wooden handle with a hanging plumb line, pointed toward one bright star rising above a dark horizon line in a deep lapis blue night sky"
  ["stello_methode_evenement"]="an Egyptian papyrus record with a small comet drawn in gold ink beside rows of star symbols, the comet row marked with a small red ink circle"

  # Événement céleste — le signe observé ce jour-là
  ["stello_evt_aucun"]="a calm deep lapis blue night sky with a few small scattered stars and a thin dark horizon line at the bottom, quiet and even"
  ["stello_evt_favorable"]="a bright golden five-pointed star and a glowing crescent moon side by side in a deep lapis blue sky, with a soft radiance around them"
  ["stello_evt_defavorable"]="a dark disc passing in front of the sun with a thin golden corona ring visible around the dark disc, the sky around it dimmed"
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
