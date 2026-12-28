"""Passage en langage clair des textes produits (tous systèmes) : plus d'indice,
de « table », de « registre », de « consigner », de transcriptions kemit ni de
termes de méthode dans le texte destiné au client. Remplacements exacts,
vérifiés un par un."""
import re
import sys

ROOT = "/home/z/my-project/oraclek-v4/src/"


def remplacer(chemin, paires, regex=False):
    p = ROOT + chemin
    s = open(p, encoding="utf-8").read()
    for ancien, nouveau in paires:
        if regex:
            s2, n = re.subn(ancien, nouveau, s)
        else:
            n = s.count(ancien)
            s2 = s.replace(ancien, nouveau)
        if n == 0:
            print(f"INTROUVABLE dans {chemin} : {ancien[:80]!r}")
            sys.exit(1)
        s = s2
    open(p, "w", encoding="utf-8").write(s)
    print(f"ok {chemin} ({len(paires)} remplacements)")


# ————— Onirométrie —————
if False: remplacer("lib/engines/onirometrie.ts", [
    ("portez-la au jour de l'oracle plutôt qu'au songe", "portez-la à votre praticien en séance plutôt qu'au songe"),
    ('"Onirométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (annexe A et chapitres 3, 8, 9, 14, 15)."',
     '"Onirométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026."'),
])

# ————— Stellométrie —————
remplacer("lib/engines/stellometrie-rituels.ts", [
    ("réciter l'incantation quatre fois", "réciter la formule quatre fois"),
])
remplacer("lib/engines/stellometrie.ts", [
    ("ce registre devient votre table des jours", "ce carnet devient votre calendrier des jours"),
    ('domaine: "Maât, équilibre, loi"', 'domaine: "équilibre, justice, loi"'),
    ('"Stellométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (annexe A, chapitres 8, 10, 11, 14)."',
     '"Stellométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026."'),
])

# ————— Médicométrie (examen) —————
remplacer("lib/engines/medicometrie.ts", [
    ("le seigneur des paroles du Netjer", "le seigneur des paroles divines"),
    ("const affections = reads.map((read) => `${read.cas.label} (${read.cas.kemit})`);",
     "const affections = reads.map((read) => read.cas.label);"),
    ("`Diagnostic établi d'après la table des cas : ${affections.join(\" ; \")}.`",
     "`Diagnostic : ${affections.join(\" ; \")}.`"),
    ("const parties: string[] = [`${read.cas.label} (${read.cas.kemit})`];",
     "const parties: string[] = [`${read.cas.label}`];"),
    ("`Examen général consigné : ${general.map((item) => `${item.label}${item.kemit ? ` (${item.kemit})` : \"\"}`).join(\" ; \")}.`",
     "`Examen général relevé : ${general.map((item) => item.label).join(\" ; \")}.`"),
    ("`Saison consignée : ${saison.label} — ${saison.note}.`", "`Saison : ${saison.label} — ${saison.note}.`"),
    ("\"Aspect physique — \" +", "\"Ce qu'il faut faire — \" +"),
    ("${fiche.code} (${fiche.indication}). Composition : ${fiche.composition}.",
     "${fiche.code} — ${fiche.indication}. Composition : ${fiche.composition}."),
    ("${plante.nom}${plante.pharaonique ? \" (marque pharaonique)\" : \"\"} : ${plante.retenir}", "${plante.nom} : ${plante.retenir}"),
    ("Aucune prescription ne se déduit : les signes de l'examen adapté ne sont pas encore consignés.",
     "Aucune prescription ne se déduit : les signes de l'examen adapté ne sont pas encore relevés."),
    ("`Traitements propres aux formes consignées de « ${read.cas.label} » : ${read.variantes.join(\" \")}`",
     "`Traitements propres aux formes relevées de « ${read.cas.label} » : ${read.variantes.join(\" \")}`"),
    ("`Geste documenté pour « ${read.cas.label} » : ${read.cas.geste}`", "`Geste pour « ${read.cas.label} » : ${read.cas.geste}`"),
    ("\"Aspect rituel — \" +", "\"Le rite — \" +"),
    ("\"1. purifier le médecin et le patient (bain, natron) ; \" +", "\"1. purifier le soignant et le patient (bain, natron) ; \" +"),
    ("\"3. administrer le remède ; \" +", "\"3. donner le remède ; \" +"),
    ("\"4. faire offrande aux netjerou (encens, libation) ; \" +", "\"4. faire une offrande (encens, eau versée) ; \" +"),
    ("`5. placer en protection finale l'amulette ${amuletteDef.label} (${amuletteDef.matiere}) — ${amuletteDef.fonction}.`,",
     "`5. porter en protection l'amulette ${amuletteDef.label.replace(/\\s*\\([^)]*\\)\\s*$/, \"\")} en ${amuletteDef.matiere.replace(\", \", \" ou \")} — ${amuletteDef.fonction}.`,"),
    ("Cas sans signes consignés : aucun remède ni rituel ne se déduit — reprendre l'examen adapté.",
     "Cas sans signes relevés : aucun remède ni rite ne se déduit — reprendre l'examen adapté."),
    ("Aucun verdict ne se lit : consigner les signes de l'examen adapté avant de conduire le traitement.",
     "Aucun verdict ne se lit : relever les signes de l'examen adapté avant de conduire le traitement."),
    ("\"Verdict favorable : entreprendre le traitement prescrit — suivre la posologie et la durée indiquées, puis contrôler l'évolution.\"",
     "\"Verdict favorable : le traitement peut être entrepris — suivre la posologie et la durée indiquées, puis contrôler l'évolution.\""),
    ("`Complément ciblé (${pharmacopee.length} plante${pharmacopee.length > 1 ? \"s\" : \"\"} — le plus direct pour le remède prescrit ; les plantes du corpus pharaonique sont marquées) : ${pharmacopee.map((plante) => plante.nom).join(\", \")}. Signes d'alerte ou aggravation — renvoyer à l'agent de santé.`",
     "`Complément : ${pharmacopee.map((plante) => plante.nom).join(\", \")}. Signes d'alerte ou aggravation — renvoyer à l'agent de santé.`"),
    ('"Médicométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (chapitres 3 à 26 : examen adapté, table des cas, triple verdict, formulaire thérapeutique, magie médicale)."',
     '"Médicométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026."'),
])

# ————— Médicométrie (relecture, prévention, suivi) —————
remplacer("lib/engines/medicometrie-usages.ts", [
    ("Les signes consignés se relisent sans les suites : consigner cette relecture et la confronter aux suites dès qu'elles sont connues.",
     "Les signes relevés à l'époque se relisent sans savoir ce qui s'est passé ensuite : notez cette relecture et confrontez-la à la suite dès que vous la connaîtrez."),
    ("label: \"La table avait raison — le verdict favorable s'est tenu\"", "label: \"Le verdict favorable s'est tenu — la lecture avait vu juste\""),
    ("Le verdict favorable lu dans la table s'est tenu : la maladie est passée comme la table le portait. La conduite prescrite a porté — elle se consigne comme règle.",
     "Le verdict favorable s'est tenu : la maladie est passée comme la lecture l'annonçait. La conduite prescrite a porté — retenez-la comme règle."),
    ("label: \"La maladie est passée malgré la réserve de la table\"", "label: \"La maladie est passée malgré la réserve du verdict\""),
    ("La guérison a dépassé ce que la table portait : consigner ce cas au registre pour l'enseignement — la règle de la table ne se corrige que par écrit et par le praticien responsable.",
     "La guérison a dépassé ce que le verdict laissait attendre : notez ce cas pour l'enseignement — la règle se corrige par écrit et par le praticien responsable."),
    ("Ce que la table portait reste suspendu : la fiche se reprend depuis le début — posologie exacte, heures, durée — et le volet rituel se vérifie (purification faite, amulette portée, paroles dites).",
     "Le verdict reste suspendu : le traitement se reprend depuis le début — posologie exacte, heures, durée — et le rite se vérifie (purification faite, amulette portée, formules dites)."),
    ("L'accalmie n'était pas la guérison : la rechute se prévient par la saison (risques de la période consignée) et par le volet rituel de garde prolongé — la prévention se prescrit en même temps que la reprise de la fiche.",
     "L'accalmie n'était pas la guérison : la rechute se prévient par la saison (risques de la période) et par un rite de garde prolongé — la prévention se prescrit en même temps que la reprise du traitement."),
    ("Les suites ne sont pas dites : consigner cette relecture et la vérifier dès que les suites sont connues.",
     "Les suites ne sont pas dites : notez cette relecture et vérifiez-la dès que vous connaîtrez la suite."),
    ("{ picto: \"/img/pictos/rit_offrande.png\", label: \"Action de grâce\", texte: \"offrande posée sur natte neuve pour la guérison — remerciement consigné au registre du malade.\" }",
     "{ picto: \"/img/pictos/rit_offrande.png\", label: \"Remercier\", texte: \"offrande posée sur une natte neuve pour la guérison — remerciement noté sur la fiche du malade.\" }"),
    ("{ picto: \"/img/pictos/rit_libation.png\", label: \"Libation\", texte: \"verser l'eau claire en un filet continu le jour de la clôture de la maladie.\" }",
     "{ picto: \"/img/pictos/rit_libation.png\", label: \"Verser l'eau\", texte: \"verser l'eau claire en un filet continu le jour de la clôture de la maladie.\" }"),
    ("{ picto: \"/img/pictos/rit_natte.png\", label: \"Consigner\", texte: \"relecture consignée au registre du malade avec sa date ; les suites la vérifieront.\" }",
     "{ picto: \"/img/pictos/rit_natte.png\", label: \"Noter\", texte: \"relecture notée sur la fiche du malade avec sa date ; les suites la vérifieront.\" }"),
    ("\"Aspect physique — consolider : alimentation régulière et eau décantée pendant quinze jours, repos gardé, cause de la saison évitée ; aucune nouvelle fiche n'est déduite d'une maladie révolue sans ses signes.\"",
     "\"Ce qu'il faut faire — consolider : alimentation régulière et eau décantée pendant quinze jours, repos gardé, cause de la saison évitée ; aucun nouveau remède ne se déduit d'une maladie révolue sans ses signes.\""),
    ("\"Aspect physique — reprendre la fiche au complet et prévenir : la prévention de la saison se rajoute à la fiche (eau décantée ou bouillie, linge sec, ombre selon la période), sans jamais inventer de remède hors du formulaire.\"",
     "\"Ce qu'il faut faire — reprendre le traitement au complet et prévenir : la prévention de la saison s'ajoute au traitement (eau décantée ou bouillie, linge sec, ombre selon la période), sans jamais inventer de remède.\""),
    ("\"Aspect physique — reprendre la fiche depuis le début si le malade reprend le traitement : posologie exacte, heures, durée — rien ne se juge à moitié fait.\"",
     "\"Ce qu'il faut faire — reprendre le traitement depuis le début si le malade le reprend : posologie exacte, heures, durée — rien ne se juge à moitié fait.\""),
    ("\"La règle vérifiée se consigne : ce que la table a porté et ce que les suites ont confirmé devient une règle du registre.\"",
     "\"La règle vérifiée se retient : ce que le verdict annonçait et ce que la vie a confirmé devient une règle pour vous.\""),
    ("\"La relecture vérifie la conduite, elle ne l'invente pas : la fiche se reprend au complet ou se clôt par l'action de grâce — jamais à moitié.\"",
     "\"La relecture vérifie la conduite, elle ne l'invente pas : le traitement se reprend au complet ou se clôt par un remerciement — jamais à moitié.\""),
    ("\"Si la maladie traîne encore après la reprise complète, l'examen adapté se reprend : les signes se reconsignent et le verdict se relit.\"",
     "\"Si la maladie traîne encore après la reprise complète, l'examen adapté se reprend : les signes se relèvent à nouveau et le verdict se relit.\""),
    ("return \"Aspect rituel — \" + rites.map((rite) => `${rite.label} : ${rite.texte}`).join(\" \");",
     "return \"Le rite — \" + rites.map((rite) => `${rite.label} : ${rite.texte}`).join(\" \");"),
    ("`Saison consignée : ${saison.label} — ${saison.note}.`", "`Saison : ${saison.label} — ${saison.note}.`"),
    ("\"Aspect physique — \" +\n      regle.mesures", "\"Ce qu'il faut faire — \" +\n      regle.mesures"),
    ("et le diagnostic se lit dans la table des cas.", "et le diagnostic se lit à l'examen."),
    ("\"Médicométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (chapitres 9.4, 25, 26) : prévention saisonnière selon le contexte du Papyrus Ebers.\"",
     "\"Médicométrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026.\""),
    ("\"Si les signes montent sous traitement, la table se relit : reprendre l'examen adapté, reconsigner les signes et relire le verdict — le praticien responsable décide, l'automate ne remplace jamais la fiche par une autre.\"",
     "\"Si les signes montent sous traitement, le verdict se relit : reprendre l'examen adapté, relever les signes à nouveau et relire le verdict — le praticien responsable décide, jamais le remède ne se remplace à moitié fait.\""),
    ("La conduite n'est pas tenue : ni le remède ni le rite ne se jugent alors — la fiche se reprend depuis le début, posologie exacte, heures, durée, et le volet rituel avec elle.",
     "La conduite n'est pas tenue : ni le remède ni le rite ne se jugent alors — le traitement se reprend depuis le début, posologie exacte, heures, durée, et le rite avec lui."),
    ("Le remède tient sans gagner : poursuivre la conduite exacte et surveiller de près ; à la fin de la durée, revenir — les signes se reconsignent et le verdict se relit.",
     "Le remède tient sans gagner : poursuivre la conduite exacte et surveiller de près ; à la fin de la durée, revenir — les signes se relèvent à nouveau et le verdict se relit."),
    ("{ picto: \"/img/pictos/rit_natte.png\", label: \"Cocher\", texte: \"chaque prise se coche au registre du malade ; la liste du traitement se garde près du lit.\" }",
     "{ picto: \"/img/pictos/rit_natte.png\", label: \"Cocher\", texte: \"chaque prise se coche sur la fiche du malade ; la liste du traitement se garde près du lit.\" }"),
    ("{ picto: \"/img/pictos/rit_natte.png\", label: \"Reconsigner\", texte: \"reprendre l'examen adapté et reconsigner les signes avant toute autre décision.\" }",
     "{ picto: \"/img/pictos/rit_natte.png\", label: \"Relever à nouveau\", texte: \"reprendre l'examen adapté et relever les signes à nouveau avant toute autre décision.\" }"),
])

# ————— Médicométrie (fiches : précautions sans référence de papyrus) —————
remplacer("lib/engines/medicometrie-fiches.ts", [
    ("Bain de bouche antiseptique documenté (Ebers 355) : ", "Bain de bouche antiseptique : "),
    ("lésion vertébrale possible (Smith cas 29–33), renvoyer au praticien.", "lésion vertébrale possible, renvoyer au praticien."),
    ("Fièvre ou douleurs pelviennes fortes : praticienne. Selon la table du Papyrus Kahun pour les pessaires et les fumigations.",
     "Fièvre ou douleurs pelviennes fortes : praticienne. Pessaires et fumigations restent d'usage traditionnel, sous contrôle de la praticienne."),
    ("Soins d'urgence du Papyrus Brooklyn : rassurer le patient", "Soins d'urgence : rassurer le patient"),
    ("(miel et natron sans gomme, autre recette du Kahun)", "(miel et natron sans gomme, autre recette traditionnelle)"),
    ("Méthode traditionnelle du Kahun : elle ne protège pas", "Méthode traditionnelle : elle ne protège pas"),
])

# ————— Pharmacopée : source courte —————
p = ROOT + "lib/engines/medicometrie-pharmacopee.ts"
s = open(p, encoding="utf-8").read()
s2, n = re.subn(r'export const PHARMACOPEE_SOURCE =\s*\n\s*"[^"]*";',
                'export const PHARMACOPEE_SOURCE =\n  "Pharmacopée naturelle — Éducation médicinale : plantes d\'Europe et d\'Afrique de l\'Ouest, recettes traditionnelles (Maison de Vie IKNA, 2026).";', s)
assert n == 1, "PHARMACOPEE_SOURCE introuvable"
open(p, "w", encoding="utf-8").write(s2)
print("ok lib/engines/medicometrie-pharmacopee.ts")

# ————— Archimétrie —————
remplacer("lib/engines/archimetrie-usages.ts", [
    ("mesure, conversion, tracé au cordeau, seked, volume et masse, règle du tiers central et éclairement — le conseil est consigné",
     "mesure, conversion, tracé au cordeau, pente, volume et masse, règle du tiers central et éclairement — le conseil est noté"),
    ("{ picto: \"/img/pictos/rit_natte.png\", label: \"Consigner\", texte: \"noter la date d'ouverture", "{ picto: \"/img/pictos/rit_natte.png\", label: \"Noter\", texte: \"noter la date d'ouverture"),
    ("\"Aspect physique — ouvrez à la date recommandée : le cordeau se tend d'abord, la consignation ensuite, l'ouvrage ensuite.",
     "\"Ce qu'il faut faire — ouvrez à la date recommandée : le cordeau se tend d'abord, les notes ensuite, l'ouvrage ensuite."),
    ("\"Aspect physique — la saison porte, le jour se resserre", "\"Ce qu'il faut faire — la saison porte, le jour se resserre"),
    ("\"Aspect physique — le jour est faste, la saison ne porte pas", "\"Ce qu'il faut faire — le jour est favorable, la saison ne porte pas"),
    ("\"Aspect physique — rien ne s'ouvre dans ces jours-là", "\"Ce qu'il faut faire — rien ne s'ouvre dans ces jours-là"),
    ("\"Aspect rituel — \" + rites.map((rite) => `${rite.label} : ${rite.texte}`).join(\" \"),",
     "\"Le rite — \" + rites.map((rite) => `${rite.label} : ${rite.texte}`).join(\" \"),"),
    ("`Seked repris au cordeau : ${values.seked} pour une coudée de montée — angle de face ${values.angle}.`",
     "`Pente vérifiée au cordeau : ${values.seked} pour une coudée de montée, soit un angle de face de ${values.angle}.`"),
    ("re-tracer le cordeau à treize nœuds sur le tracé consigné et contrôler le seked :",
     "re-tracer le cordeau à treize nœuds sur le tracé noté et contrôler la pente :"),
    ("texte: \"verser une libation au pied du pilier le jour de la visite", "texte: \"verser un peu d'eau au pied du pilier le jour de la visite"),
    ("\"Aspect physique — entretenir : \" + mesures", "\"Ce qu'il faut faire — entretenir : \" + mesures"),
    ("\"Aspect physique — reprendre avant d'entretenir : ", "\"Ce qu'il faut faire — reprendre avant d'entretenir : "),
    ("{ picto: \"/img/pictos/rit_natte.png\", label: \"Consigner\", texte: \"noter sur le carnet de chantier", "{ picto: \"/img/pictos/rit_natte.png\", label: \"Noter\", texte: \"noter sur le carnet de chantier"),
    ("\"Aspect physique — \" +\n", "\"Ce qu'il faut faire — \" +\n"),
    ("respecter le seked calculé, ne pas charger", "respecter la pente prévue, ne pas charger"),
])
remplacer("lib/engines/archimetrie.ts", [
    ("`Seked ${values.seked} pour une coudée de montée — angle de face ${values.angle} (tan θ = 7/s).`",
     "`Pente : ${values.seked} pour une coudée de montée, soit un angle de face de ${values.angle}.`"),
    ("\"Respecter le seked calculé : la pente de la face se lit en paumes de recul par coudée de montée.\"",
     "\"Respecter la pente prévue : elle se lit en paumes de recul par coudée de montée.\""),
    ("re-tracer le cordeau à treize nœuds pour contrôle", "re-tracer le cordeau à treize nœuds pour vérification"),
    ('"Archimétrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026 (chapitres 4, 9, 12, 14 à 17 et 19)."',
     '"Archimétrie — Prof. Achiepo Yapó, Maison de Vie IKNA, 2026."'),
])

# ————— Marqueurs de la prescription segmentée (résultat et PDF) —————
remplacer("lib/med-fiche-data.ts", [
    ('const rituelIdx = texte.indexOf("Aspect rituel — ");', 'const rituelIdx = texte.indexOf("Le rite — ");'),
    ('rituelIdx === -1 ? "" : texte.slice(rituelIdx + "Aspect rituel — ".length).trim();', 'rituelIdx === -1 ? "" : texte.slice(rituelIdx + "Le rite — ".length).trim();'),
    ('const physiqueIdx = tete.indexOf("Aspect physique — ");', 'const physiqueIdx = tete.indexOf("Ce qu\'il faut faire — ");'),
    ('"Geste documenté ",', '"Geste pour ",'),
])

# ————— Notices de consultation.ts : une phrase claire par objectif —————
NOTICES = [
    "Conseil selon la Stellométrie : votre décan de naissance, le ciel du jour et les jours visés sont confrontés ; le verdict et le jour favorable sont dits clairement.",
    "Relecture selon la Stellométrie : le ciel du jour révolu est confronté à votre décan de naissance et à l'événement ; la lecture dit ce que le ciel portait et ce qu'il y a à faire.",
    "Question selon la Stellométrie : le ciel du jour, votre décan de naissance et la nature de la question sont confrontés ; la réponse est dite clairement, avec le jour de retour s'il faut attendre.",
    "Lecture selon la Stellométrie : le décan qui vous garde, la période de l'année qui vous porte et les périodes de votre vie.",
    "Relecture de votre songe selon l'Onirométrie (Maison de Vie IKNA).",
    "Présage selon l'Onirométrie (Maison de Vie IKNA) : votre songe et le calendrier des 36 décans disent si l'action est portée et quel jour choisir.",
    "Question posée au songe selon l'Onirométrie (Maison de Vie IKNA) : le songe reçu répond oui, sous conditions ou non pour aujourd'hui.",
    "Lecture de votre songe selon l'Onirométrie (Maison de Vie IKNA).",
    "Lecture des motifs du songe selon le Livre des rêves égyptien (Maison de Vie IKNA) : verdicts et orientations documentés ci-dessous.",
    "Prévention de saison selon la Médicométrie (Maison de Vie IKNA) : les risques de la saison et la conduite à tenir — aucun signe n'est examiné, aucun diagnostic n'est posé.",
    "Relecture de la maladie selon la Médicométrie (Maison de Vie IKNA) : les signes relevés se relisent, le verdict se redit, les suites vérifient la conduite.",
    "Suivi du traitement selon la Médicométrie (Maison de Vie IKNA) : la conduite tenue est vérifiée, le remède est poursuivi, surveillé ou repris.",
    "Examen adapté à votre cas, verdict et traitement — selon la Médicométrie (Maison de Vie IKNA).",
    "Calendrier selon l'Archimétrie (Maison de Vie IKNA) : la saison des travaux et le ciel des jours sont pesés pour les dates visées ; verdict, date recommandée et rite d'ouverture.",
    "Examen de l'édifice selon l'Archimétrie (Maison de Vie IKNA) : les mesures sont reprises et vérifiées — ce qui tient, ce qui fatigue — puis l'entretien et le rite.",
    "Conduite du chantier selon l'Archimétrie (Maison de Vie IKNA) : jour favorable, purification, cordeau à treize nœuds, dépôts aux quatre angles, parole de fondation et première pierre.",
    "Mesure, tracé et vérification selon l'Archimétrie (Maison de Vie IKNA).",
]
p = ROOT + "lib/consultation.ts"
s = open(p, encoding="utf-8").read()
motif = re.compile(r'notice:\s*\n?\s*"[^"]*"', re.S)
trouves = motif.findall(s)
assert len(trouves) == len(NOTICES), f"{len(trouves)} notices trouvées, {len(NOTICES)} prévues"
it = iter(NOTICES)
s = motif.sub(lambda m: f'notice: "{next(it)}"', s)
open(p, "w", encoding="utf-8").write(s)
print(f"ok lib/consultation.ts ({len(NOTICES)} notices)")
