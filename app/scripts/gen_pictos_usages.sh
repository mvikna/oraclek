#!/bin/bash
# Pictos des objectifs de sollicitation (Onirométrie, Médicométrie, Archimétrie)
# + deux rites manquants. Style aligné sur les pictos existants (still life égyptisant).
set -u
P=/home/z/my-project/oraclek-v4/public/img/pictos
STYLE="flat cartoon vector icon in ancient Egyptian style, single centered object, bold dark outline, warm ochre gold brown and turquoise colors, plain white background, no text, no letters, square icon"

declare -A IMGS=(
  ["oni_usage_lecture"]="a woven sleeping mat with a small headrest, a few stars drawn in the sky above it"
  ["oni_usage_ancien"]="an old rolled papyrus dream register with faint hieroglyphs, a dried ink reed beside it"
  ["oni_usage_action"]="a small garden door standing open at dawn, low sun rising behind it"
  ["oni_usage_question"]="a small burning oil lamp with a long flame in the darkness"
  ["med_usage_examen"]="a doctor's tray with a shallow bronze bowl, a rolled medical papyrus and a small bronze blade on a reed mat"
  ["med_usage_passe"]="a rounded healing stela with faint hieroglyphs carved on it"
  ["med_usage_prevention"]="a bundle of medicinal herbs tied with a cord, with a small blue faience eye amulet beside it"
  ["med_usage_suivi"]="a stone pot of ointment with a small measuring cup and a checklist papyrus beside it"
  ["archi_usage_construction"]="a builder's knotted measuring cord stretched between two wooden stakes on sand"
  ["archi_usage_calendrier"]="a circular Nilotic calendar wheel divided into three seasons, carved in stone"
  ["archi_usage_existant"]="an ancient stone temple wall with visible cracks, a wooden cubit rod leaning against it"
  ["archi_usage_fondation"]="a small clay foundation deposit with a bronze cone, tiny amulets and bread arranged on a cloth"
  ["rit_purification"]="a water vessel pouring a thin stream of clear water into a shallow libation basin"
  ["rit_fondation"]="a small clay foundation cone with faint hieroglyphs, planted upright in the ground"
)

for key in "${!IMGS[@]}"; do
  out="$P/${key}.png"
  if [ -s "$out" ]; then
    echo "== $key existe déjà, skip"
    continue
  fi
  echo "== génération $key"
  z-ai image -p "${IMGS[$key]}, $STYLE" -o "$out" -s 1024x1024 >/dev/null 2>&1
  if [ -s "$out" ]; then echo "   ok"; else echo "   ÉCHEC $key"; fi
done
echo "terminé"
