/* Pharmacopée — interactions courantes (table 22) et index par symptôme
 * (annexe E) de Pratique Oraculaire Kémite (Maison de Vie IKNA, 2026).
 * Généré depuis le manuel : ne pas modifier à la main. */

export const PHARMACOPEE_INTERACTIONS: { plante: string; interaction: string; conduite: string }[] = [
  { plante: "Mille-feuille, ginkgo", interaction: "Anticoagulants", conduite: "Éviter sans avis." },
  { plante: "Réglisse", interaction: "Corticoïdes, hypertension", conduite: "Éviter sans avis." },
  { plante: "Laxatifs (séné, bourdaine)", interaction: "Diarrhée, déshydratation", conduite: "Cure courte, hydrater." },
  { plante: "Diurétiques (frêne, pissenlit)", interaction: "Diurétiques, déshydratation", conduite: "Surveiller l'hydratation." },
  { plante: "Menthe, camomille", interaction: "Sédatifs", conduite: "Prudence, ne pas conduire." },
  { plante: "Pamplemousse", interaction: "Beaucoup de médicaments", conduite: "Éviter sans avis." },
];

export const PHARMACOPEE_INDEX_SYMPTOMES: { symptome: string; plantes: string }[] = [
  { symptome: "Angine, gorge irritée", plantes: "Sauge, thym, mauve, citron, miel ; gargarismes." },
  { symptome: "Anxiété, nervosité", plantes: "Tilleul, valériane, houblon, orange amère ; tisanes du soir." },
  { symptome: "Ballonnements, coliques", plantes: "Fenouil, menthe, camomille, carvi ; tisanes après repas." },
  { symptome: "Brûlures légères", plantes: "Aloe vera, calendula, miel ; gel et compresses." },
  { symptome: "Constipation", plantes: "Lin, prune, rhubarbe, séné ; cures courtes." },
  { symptome: "Diarrhée", plantes: "Alchornea, acacia, bridélia, camomille, menthe." },
  { symptome: "Douleurs articulaires", plantes: "Reine des prés, frêne, groseillier, harpagophytum, gingembre." },
  { symptome: "Eczéma, irritations", plantes: "Aloe vera, calendula, camomille, bardane, nigelle." },
  { symptome: "Fièvre", plantes: "Sureau, tilleul, citronnelle, feuille amère, pawpaw." },
  { symptome: "Fatigue", plantes: "Moringa, ginseng, ail, gingembre, pollen." },
  { symptome: "Infection urinaire", plantes: "Busserole, pissenlit, chiendent, prêle, ortie." },
  { symptome: "Insomnie", plantes: "Tilleul, valériane, houblon, camomille, mélisse." },
  { symptome: "Maux de tête", plantes: "Camomille, menthe, tilleul, saule, lavande." },
  { symptome: "Nausées", plantes: "Menthe, gingembre, citronnelle, camomille." },
  { symptome: "Paludisme", plantes: "Feuille amère, citronnelle, pawpaw — avec traitement spécifique." },
  { symptome: "Parasites intestinaux", plantes: "Grenade, ail, absinthe, tanaisie — usage encadré." },
  { symptome: "Plaies", plantes: "Aloe vera, acacia, alchornea, miel, calendula." },
  { symptome: "Règles douloureuses", plantes: "Achillée, alchémille, gattilier, camomille." },
  { symptome: "Rhume, toux", plantes: "Thym, marrube, bouillon-blanc, sureau, mauve." },
  { symptome: "Sinusite, nez bouché", plantes: "Menthe, eucalyptus, thym, romarin ; inhalations." },
  { symptome: "Tension, stress", plantes: "Aubépine, valériane, tilleul, lavande." },
  { symptome: "Urticaire, allergies", plantes: "Camomille, mauve, plantain, ortie." },
  { symptome: "Vomitissements", plantes: "Gingembre, menthe, citronnelle, camomille." },
];
