#!/usr/bin/env bash
# Génère les icônes Stellométrie manquantes (nature morte égyptienne, sans personne).
set -uo pipefail
cd /home/z/my-project/oraclek-v4

STYLE="Ancient Egyptian flat vector icon illustration, still life only, ocher gold and Egyptian blue palette, clean white background, no people, no faces, no hands, no letters, no text, centered single object, crisp edges"

gen() {
  local file="$1"; local prompt="$2"
  if [ -s "public/img/pictos/$file" ]; then echo "SKIP $file"; return 0; fi
  for attempt in 1 2 3; do
    z-ai image --prompt "$STYLE. Object: $prompt" --output "public/img/pictos/$file" && [ -s "public/img/pictos/$file" ] && { echo "OK $file"; return 0; }
    echo "RETRY($attempt) $file"; sleep 2
  done
  echo "FAIL $file"; return 1
}

gen "lune_croissante.png"     "a golden crescent moon with three small stars"
gen "lune_quartier.png"       "a half moon disc, one side golden and one side dark blue"
gen "lune_pleine.png"         "a full golden moon disc surrounded by a ring of small stars"
gen "lune_declin.png"         "a waning crescent moon fading, thin sliver of gold on dark disc"
gen "jour_faste.png"          "a rising golden sun disk with five bright stars above it"
gen "jour_nevralgique.png"    "a veiled sun disk half covered by a cloud band, one star beside it"
gen "jour_funeste.png"        "a dark sun disk behind a knotted cord, shadowed stars"
gen "stello_chemin.png"       "an unrolled papyrus map showing a dotted star path leading to one bright star"
gen "stello_conseil.png"      "an Egyptian water clock (clepsydra) beside a star chart scroll"
gen "stello_evenement.png"    "a sealed papyrus scroll tied with cord, a constellation imprint above it"
gen "stello_question.png"     "an ankh symbol and the Eye of Horus above a small star"
gen "stello_verdict_favorable.png"     "a golden ankh crowned with a ring of stars, radiating"
gen "stello_verdict_conditionne.png"   "the feather of Maat standing on a balance scale level with a half sun"
gen "stello_verdict_defavorable.png"   "a closed Eye of Horus under a dark inverted star"
gen "rit_offrande.png"        "a stone offering table with flat bread loaves, figs and grapes"
gen "rit_encens.png"          "a bronze incense burner with rising smoke wisps"
gen "rit_libation.png"        "a tall ceramic libation jar pouring water into a shallow basin"
gen "rit_lampe.png"           "a small Egyptian oil lamp with a lit flame"
gen "rit_incantation.png"     "an open papyrus scroll with a reed pen resting on it"
gen "rit_natte.png"           "a rolled woven reed mat tied with a cord"
gen "rit_couleur.png"         "folded linen cloth bands in white, blue and ocher"
gen "rit_fil.png"             "a tied thread ring of white and red cord, knot in the middle"
gen "act_voyage.png"          "a wooden papyrus boat with a sail on the Nile under stars"
gen "act_commerce.png"        "a brass balance scale weighing grain sacks"
gen "act_mariage.png"         "two intertwined gold rings with lotus flowers"
gen "act_plantation.png"      "sprouted seeds in soil beside a wooden hoe"
gen "act_construction.png"    "a builder's cord, plumb level and a stack of mud bricks"
gen "act_demenagement.png"    "a closed wooden chest with sealed jars beside it"
gen "act_justice.png"         "the feather of Maat on top of a balance scale"
gen "act_etudes.png"          "a scribe's palette with reed pen and ink cakes"
gen "act_sante.png"           "a clay bowl of remedy beside an Eye of Horus amulet"
gen "act_spiritualite.png"    "a bronze censer smoking in front of a small temple naos"
gen "act_negociation.png"     "a treaty tablet flanked by two cylinder seals"
gen "act_signature.png"       "a carved stone stele with a cylinder seal and cord"
gen "act_emploi.png"          "a tidy rack of ordered tools on a wall shelf"
gen "act_naissance.png"       "a carved birth bed beside a Taweret amulet"
gen "act_cloture.png"         "a closed ledger scroll with a grain tally stick"
gen "act_projet.png"          "a small building model on a table beside a measuring rule"
gen "act_achat_bien.png"      "a field plot bounded by a stretched measuring cord and a boundary stele"
gen "act_autre.png"           "a four-pointed star inside a golden circle ring"

echo "DONE"
