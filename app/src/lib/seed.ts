import fs from "node:fs";
import path from "node:path";
import type Database from "better-sqlite3";
import Papa from "papaparse";
import { DREAM_MOTIFS } from "./engines/oniromancie";
import { EGYPTIAN_MONTHS, EPAGOMENE_DAYS, decadeOrdinal } from "./engines/astralite";
import { DECANS } from "./engines/stellometrie";
import { MED_CASES, MED_DOMAINS } from "./engines/medicometrie";
import { PHARMACOPEE } from "./engines/medicometrie-pharmacopee";

const SEEDS_VERSION = "2026.12.v6";

/* Clients fictifs insérés par défaut au premier lancement : ils servent aux
 * tests des parcours de consultation. Le drapeau en base empêche de les
 * recréer s'ils ont été supprimés par la suite. */
const TEST_CLIENTS_VERSION = "v1";
const TEST_CLIENTS: {
  code: string;
  name: string;
  ageRange: string;
  sex: string;
  contact: string;
  location: string;
  notes: string;
  birthDate: string;
  birthTime: string;
}[] = [
  {
    code: "CLI-TEST-001",
    name: "Awa Koffi (client test)",
    ageRange: "30–39",
    sex: "Féminin",
    contact: "+225 07 00 00 00 01",
    location: "Abidjan – Cocody",
    notes: "Client fictif de démonstration — tests de consultation.",
    birthDate: "1990-05-14",
    birthTime: "07:30",
  },
  {
    code: "CLI-TEST-002",
    name: "Kouadio Yao (client test)",
    ageRange: "40–49",
    sex: "Masculin",
    contact: "+225 07 00 00 00 02",
    location: "Abidjan – Yopougon",
    notes: "Client fictif de démonstration — tests de consultation.",
    birthDate: "1982-11-03",
    birthTime: "22:15",
  },
  {
    code: "CLI-TEST-003",
    name: "Mariam Traoré (client test)",
    ageRange: "20–29",
    sex: "Féminin",
    contact: "+225 07 00 00 00 03",
    location: "Bouaké",
    notes: "Client fictif de démonstration — tests de consultation.",
    birthDate: "2001-02-20",
    birthTime: "",
  },
];

/* Corpus des papyrus d'astronomie-astrologie pharaonique connus au monde :
 * toutes les entrées sont des documents réels, avec leur lieu et leur apport
 * à la doctrine décanique consignée dans la Stellométrie. */
const CORPUS_PAPYRUS: { key: string; title: string; meaning: string; source: string }[] = [
  {
    key: "Horloges stellaires d'Assiout",
    title: "Horloges stellaires des cercueils (tables diagonales)",
    meaning:
      "Les plus anciennes tables des 36 décans connues (Moyen Empire, cercueils d'Assiout) : chaque décan se lève à une heure de la nuit et son lever règle l'heure ; sur chaque décade, le décan du ciel change et l'horloge diagonale le suit. C'est la première consignation du ciel décanique.",
    source:
      "Neugebauer et Parker, Egyptian Astronomical Texts I (1960) — cercueils d'Assiout, Moyen Empire.",
  },
  {
    key: "Plafond de Senenmut",
    title: "Plafond astronomique de Senenmut (tombe TT353)",
    meaning:
      "Le plus ancien planisphère conservé au monde (règne de Hatchepsout, vers 1473 av. J.-C.) : décans répartis dans le ciel de l'année, planètes, constellations du nord. Il montre la table des décans en usage au Nouvel Empire.",
    source: "Neugebauer et Parker, Egyptian Astronomical Texts I — tombe de Senenmut (TT353).",
  },
  {
    key: "Livre de Nout (Papyrus Carlsberg 1)",
    title: "Livre de Nout et son commentaire démotique (P. Carlsberg 1)",
    meaning:
      "La cosmologie décanique complète : les décans suivent trois passages — ils vivent dans le ciel (visibles), dans la Douat (environ soixante-dix jours d'invisibilité, comme le soleil de la nuit), puis sur terre à leur lever matinal. Cette triple existence est la subtilité majeure du chemin des décans.",
    source: "Papyrus Carlsberg 1 (commentaire démotique du Livre de Nout) ; plafonds de Seti Ier et Ramsès IV.",
  },
  {
    key: "Zodiaque de Dendérah",
    title: "Zodiaque circulaire de Dendérah",
    meaning:
      "Planisphère du pronaos du temple de Hathor (vers 50 av. J.-C.) : les 36 décans tiennent la ceinture du ciel, avec les signes et les planètes. L'original est conservé au Louvre ; une copie moulée demeure dans le temple.",
    source: "Temple de Hathor, Dendérah — original au Musée du Louvre.",
  },
  {
    key: "Zodiaque d'Esna",
    title: "Zodiaque du temple de Khnoum à Esna",
    meaning:
      "Variante du planisphère de Dendérah : les décans y portent leurs noms égyptiens et leurs heures. Il confirme que la table décanique restait en usage à l'époque gréco-romaine.",
    source: "Temple de Khnoum, Esna — pronaos gréco-romain.",
  },
  {
    key: "Horoscopes décaniques de Dendérah",
    title: "Horoscopes de naissance gravés à Dendérah",
    meaning:
      "Deux nativités gravées sur les murs (an 45 et an 51 de notre ère) : le thème est lu au décan — position au décan du soleil, de la lune et des cinq planètes. C'est la preuve gravée de la consultation décanique des naissances.",
    source: "Temple de Hathor, Dendérah — nativités de l'an 45 et de l'an 51.",
  },
  {
    key: "Papyrus de Tanis (P. Carlsberg 9)",
    title: "Papyrus de Tanis / Papyrus Carlsberg 9 — horoscope décanique",
    meaning:
      "Horoscope décanique en démotique : la vie est divisée en périodes de douze ans gouvernées par les décans, à commencer par le décan qui règne à la naissance. C'est la doctrine du chemin de vie consignée dans la Stellométrie.",
    source:
      "Neugebauer et Parker, Egyptian Astronomical Texts III (1969) — Papyrus de Tanis (P. Carlsberg 9).",
  },
  {
    key: "Calendrier des jours néfastes (P. Caire 86637)",
    title: "Calendrier des jours fastes et néfastes",
    meaning:
      "Liste des jours de l'année avec leur verdict — faste, funeste, à moitié — et l'événement mythologique qui le règle (« jour néfaste, ne rien entreprendre ce jour-là »). Il fonde la distinction des jours fastes, névralgiques et funestes.",
    source: "Papyrus du Caire 86637 (calendrier des jours néfastes) ; calendrier de Sallier IV.",
  },
  {
    key: "Hérodote, Euterpe II.82",
    title: "Témoignage d'Hérodote sur les jours des Égyptiens",
    meaning:
      "« Les Égyptiens ont assigné à chaque mois et à chaque jour un dieu ; et selon la naissance de chacun, ils savent ce qui lui adviendra et ce qu'il fera, ce qu'il aime et ce qu'il n'aime pas. » Témoignage antique du jugement des jours par la naissance.",
    source: "Hérodote, Enquête, livre II (Euterpe), § 82.",
  },
  {
    key: "Incantation d'Isis (Papyrus Ebers)",
    title: "Incantation d'Isis jointe au remède (Papyrus Ebers)",
    meaning:
      "« Ce remède est efficace : il a été préparé par Isis elle-même, il a été validé par Thot, le seigneur des paroles. Qu'il guérisse, comme Horus a été guéri. » La parole efficace accompagne le remède — modèle du volet rituel des prescriptions de l'oracle.",
    source: "Papyrus Ebers — formule du remède efficacé (Nouvel Empire).",
  },
];

type SeedRow = Record<string, string>;

function readCsv(name: string): SeedRow[] {
  const candidates = [
    path.join(process.cwd(), "public", "data", name),
    path.join(process.cwd(), "src", "data", name),
  ];
  const file = candidates.find((candidate) => fs.existsSync(candidate));
  if (!file) return [];
  const parsed = Papa.parse<SeedRow>(fs.readFileSync(file, "utf8"), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.replace(/^\uFEFF/, "").trim(),
  });
  return parsed.data ?? [];
}

function seedReferentiel(db: Database.Database): void {
  const insertSign = db.prepare(
    "INSERT OR IGNORE INTO signs(module, system, name, source, status) VALUES(?, ?, ?, ?, ?)",
  );
  const insertKnowledge = db.prepare(
    `INSERT INTO knowledge(module, system, key, title, meaning, source, status, created_at)
     VALUES(?,?,?,?,?,?,?,?)
     ON CONFLICT(module, system, key)
     DO UPDATE SET title=excluded.title, meaning=excluded.meaning, source=excluded.source, status=excluded.status`,
  );

  const tx = db.transaction(() => {
    // La Géomancie a été retirée : aucun référentiel n'est semé pour elle.

    // Astralité pharaonique : 36 décades du calendrier civil égyptien
    // (12 mois × 3 décades de 10 jours) + 5 jours épagomènes.
    for (const [monthIndex, month] of EGYPTIAN_MONTHS.entries()) {
      for (let decade = 1; decade <= 3; decade += 1) {
        const numero = monthIndex * 3 + decade;
        insertSign.run(
          "astromancie",
          "Astralité pharaonique",
          `${month} — ${numero}${decadeOrdinal(numero)} décade`,
          "Calendrier civil égyptien : 36 décades de 10 jours + 5 épagomènes ; convention canonique alexandrine (1er Thout = 19 juillet)",
          "documenté",
        );
      }
    }
    for (const [index, nom] of EPAGOMENE_DAYS.entries()) {
      insertSign.run(
        "astromancie",
        "Astralité pharaonique",
        `Épagomène ${index + 1} — ${nom}`,
        "Calendrier civil égyptien : 5 jours épagomènes ; convention canonique alexandrine (1er Thout = 19 juillet)",
        "documenté",
      );
    }

    // Astralité pharaonique : les 36 décans gardés par leurs entités, avec la
    // doctrine décanique du Livre de Nout (triple passage des décans).
    for (const decan of DECANS) {
      insertKnowledge.run(
        "astromancie",
        "Astralité pharaonique",
        decan.nom,
        `Décan ${decan.no} — ${decan.nom} (${decan.entite})`,
        `Gardé par ${decan.entite}. Influence consignée : ${decan.influenceTexte}. Période ${decan.periode} du calendrier civil. Doctrine : le décan passe trois fois — dans le ciel, dans la Douat, sur terre (Livre de Nout, P. Carlsberg 1).`,
        "Stellométrie, annexe A — Livre de Nout (P. Carlsberg 1) ; tables décaniques (Neugebauer et Parker, EAT)",
        "documenté",
        new Date().toISOString(),
      );
    }

    // Astralité pharaonique : corpus des papyrus d'astronomie-astrologie
    // pharaonique connus au monde — documents réels, avec leur apport.
    for (const document of CORPUS_PAPYRUS) {
      insertKnowledge.run(
        "astromancie",
        "Astralité pharaonique",
        document.key,
        document.title,
        document.meaning,
        document.source,
        "documenté",
        new Date().toISOString(),
      );
    }

    // Oniromancie pharaonique : motifs attestés du Livre des rêves
    // (Papyrus Chester Beatty III, édition Gardiner 1935).
    for (const motif of DREAM_MOTIFS) {
      insertSign.run("oniromancie", "Oniromancie pharaonique", motif.label, motif.source, motif.status);
      insertKnowledge.run(
        "oniromancie",
        "Oniromancie pharaonique",
        motif.key,
        motif.label,
        `Verdict documenté : ${motif.verdict}. ${motif.meaning}`,
        motif.source,
        motif.status,
        new Date().toISOString(),
      );
    }
    // Ingénierie : les quatre activités ont leur référentiel (audit 2026 —
    // 60 entrées « Divination » seulement). Médicométrie : 17 spécialités,
    // 53 cas de la table, 51 plantes et 18 recettes ; Archimétrie : les
    // tables opérationnelles du manuel. Source : Pratique Oraculaire Kémite.
    for (const domaine of MED_DOMAINS) {
      const nombre = MED_CASES.filter((cas) => cas.domain === domaine.key).length;
      insertKnowledge.run(
        "medicometrie",
        "Médicométrie",
        `specialite:${domaine.key}`,
        `Spécialité — ${domaine.label}`,
        `${domaine.note}. ${nombre} cas dans la table des cas, avec examen adapté, signes de gravité, verdict triple et formulaire thérapeutique.`,
        "Pratique Oraculaire Kémite, chapitres 16 à 27 (Médicométrie)",
        "documenté",
        new Date().toISOString(),
      );
    }
    for (const cas of MED_CASES) {
      insertKnowledge.run(
        "medicometrie",
        "Médicométrie",
        `cas:${cas.key}`,
        `Cas — ${cas.label} (${cas.kemit})`,
        `${cas.description} Verdict de base : ${cas.baseline}.`,
        `Pratique Oraculaire Kémite — ${cas.source}`,
        "documenté",
        new Date().toISOString(),
      );
    }
    for (const plante of PHARMACOPEE) {
      insertKnowledge.run(
        "medicometrie",
        "Médicométrie",
        `plante:${plante.key}`,
        `Plante — ${plante.nom}${plante.latin ? ` (${plante.latin})` : ""}`,
        `${plante.partie} — ${plante.actions}. ${plante.indications}. ${plante.usage} Ce qu'il faut retenir : ${plante.retenir}${plante.pharaonique ? " Marque pharaonique." : ""}`,
        plante.attestation || "Pratique Oraculaire Kémite, chapitre 29 (Les cinquante-et-une plantes)",
        "documenté",
        new Date().toISOString(),
      );
      if (plante.recette) {
        insertKnowledge.run(
          "medicometrie",
          "Médicométrie",
          `recette:${plante.key}`,
          `Recette — ${plante.nom}`,
          plante.recette,
          "Pratique Oraculaire Kémite, chapitre 30 (Les dix-huit recettes et la posologie)",
          "documenté",
        new Date().toISOString(),
      );
      }
    }
    const tablesArchi: { key: string; title: string; meaning: string }[] = [
      { key: "AR-1", title: "Table AR-1 — Conversion des mesures", meaning: "Doigt (1,87 cm), paume (7,47 cm), coudée royale (52,3 cm), coudée sacrée, khet, iteru, schoene, setjat, coudée carrée et cubique, khar, héqat, mètre ; masse (kité 9,1 g, deben 91 g) et volume (ro 14 mL, hin 450 mL, heqat 4,8 L)." },
      { key: "AR-2", title: "Table AR-2 — Tracé au cordeau", meaning: "Cordeau à treize nœuds, segments 3-4-5 : l'angle droit se tient seul (3² + 4² = 5²) ; gamme des triplets et contrôle au tiers central." },
      { key: "AR-3", title: "Table AR-3 — Seked", meaning: "Recul horizontal en paumes pour une coudée de montée : seked = 7 × (base / 2) / hauteur ; angle de face lu en degrés (Grande Pyramide : 5,50 paumes, 51,84°)." },
      { key: "AR-4", title: "Table AR-4 — Volumes et masses", meaning: "Pyramide, obélisque (tronc), temple et mur en coudées ; masse par densité du matériau (calcaire, granit, grès, basalte)." },
      { key: "AR-5", title: "Table AR-5 — Stabilité", meaning: "Règle du noyau central : |M|/N < B/6 — le joint reste comprimé, l'édifice tient." },
      { key: "AR-6", title: "Table AR-6 — Luminosité", meaning: "L(x) = L₀ · exp(−x/λ) : éclairement décroissant avec la profondeur de la salle ; portée utile et jours de lumière." },
      { key: "arpentage", title: "Arpentage — formule de Héron", meaning: "Surface d'une parcelle triangulaire connaissant les trois côtés a, b, c : s = (a + b + c)/2 ; S = √(s(s − a)(s − b)(s − c)). S'applique aux parcelles irrégulières découpées en triangles." },
      { key: "proportions", title: "Proportions sacrées", meaning: "Triangle 3-4-5 et gamme des triplets ; nombre d'or φ = (1 + √5)/2 ≈ 1,618 et rectangle qui le porte ; rapport √2 et spirale d'or ; application aux plans de temples." },
    ];
    for (const table of tablesArchi) {
      insertKnowledge.run(
        "archimetrie",
        "Archimétrie",
        `table:${table.key}`,
        table.title,
        table.meaning,
        "Pratique Oraculaire Kémite, chapitres 12 à 15 (Archimétrie)",
        "documenté",
        new Date().toISOString(),
      );
    }

  });
  tx();
}

function migrateObsoleteSigns(db: Database.Database): void {
  const del = db.prepare("DELETE FROM signs WHERE system=? AND source LIKE ?");
  const tx = db.transaction(() => {
    // Purge des signes transposés d'un autre système (interdits par les guides).
    del.run("AFA", "%usage à confirmer%");
    del.run("AFAN", "%usage à confirmer%");
    del.run("FÁ", "%usage à confirmer%");
    // La Géomancie (Ifá, cauris : Dilogún, Jogo de Búzios, Mérìndìnlógún)
    // a été retirée de l'application — son référentiel est supprimé.
    db.prepare("DELETE FROM signs WHERE module='geomancie'").run();
    db.prepare("DELETE FROM knowledge WHERE module='geomancie'").run();
    db.prepare("DELETE FROM consultations WHERE module='geomancie'").run();
    db.prepare("DELETE FROM signs WHERE system='Astralité pharaonique' AND source='Tradition des 36 décans'").run();
    db.prepare("DELETE FROM signs WHERE system='Oniromancie pharaonique' AND source='Repères de saisie oniromantique'").run();
  });
  tx();
}

function seedTestClients(db: Database.Database): void {
  const marker = db.prepare("SELECT value FROM settings WHERE key='test_clients_version'").get() as
    | { value: string }
    | undefined;
  if (marker?.value === TEST_CLIENTS_VERSION) return;
  const insertClient = db.prepare(
    `INSERT OR IGNORE INTO clients(code, name, age_range, sex, contact, location, notes, birth_date, birth_time, created_at)
     VALUES(?,?,?,?,?,?,?,?,?,?)`,
  );
  const setMarker = db.prepare(
    "INSERT INTO settings(key, value) VALUES('test_clients_version', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
  );
  const tx = db.transaction(() => {
    const createdAt = new Date().toISOString();
    for (const client of TEST_CLIENTS) {
      insertClient.run(
        client.code,
        client.name,
        client.ageRange,
        client.sex,
        client.contact,
        client.location,
        client.notes,
        client.birthDate,
        client.birthTime,
        createdAt,
      );
    }
    setMarker.run(TEST_CLIENTS_VERSION);
  });
  tx();
}

export function seedDatabase(db: Database.Database): void {
  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO settings(key, value) VALUES(?, ?)",
  );
  const upsertSetting = db.prepare(
    "INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
  );

  const tx = db.transaction(() => {
    insertSetting.run("app_name", "ORACLEK");
    insertSetting.run("version", "4.1.0");
  });
  tx();

  const seedsRow = db.prepare("SELECT value FROM settings WHERE key='seeds_version'").get() as
    | { value: string }
    | undefined;
  if ((seedsRow?.value ?? "") !== SEEDS_VERSION) {
    migrateObsoleteSigns(db);
    seedReferentiel(db);
    upsertSetting.run("seeds_version", SEEDS_VERSION);
  }

  seedTestClients(db);
}
