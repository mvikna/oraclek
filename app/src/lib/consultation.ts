import { db, type ConsultationRow } from "./db";
import { isKnownModule, systemModule, type ModuleKey } from "./constants";
import { identifyDreamMotifs } from "./engines/oniromancie";
import {
  conseilOnirographique,
  readDream,
  readDreamAncien,
  questionOnirographique,
  dreamClassFor,
  type OniroUsage,
} from "./engines/onirometrie";
import {
  statutLabel,
  conseilStellometrique,
  cheminDeVie,
  evenementPasse,
  questionDivinatoire,
  type Deroulement,
} from "./engines/stellometrie";
import {
  readMedicométrie,
  MED_AMULETTES,
  MED_INGREDIENTS,
  type MedFiche,
} from "./engines/medicometrie";
import { ficheJsonDe } from "./med-fiche-data";
import {
  medicometriePasse,
  medicometriePrevention,
  medicometrieSuivi,
  type MedUsage,
} from "./engines/medicometrie-usages";
import { constructionArchi } from "./engines/archimetrie";
import {
  calendrierArchi,
  examenEdifice,
  fondationArchi,
  type ArchiUsage,
} from "./engines/archimetrie-usages";
import { consultationCode, nowIso } from "./utils";
import { estCadreAutoConsultation } from "./maison-de-vie";

export type ConsultationInput = {
  module: ModuleKey;
  system: string;
  cadre: string;
  clientId: number;
  questionTheme: string;
  questionDetail: string;
  observationType: string;
  observationDetail: string;
  birthDate: string;
  /** Quatre usages de la Stellométrie : chemin de vie, conseil d'action,
      consultation sur un événement passé, question divinatoire générale. */
  stelloUsage?: "chemin" | "conseil" | "evenement" | "question";
  stelloActivite?: string;
  stelloDateDebut?: string;
  stelloDateFin?: string;
  /** Consultation sur un événement passé : déroulement observé. */
  stelloDeroulement?: Deroulement;
  /** Consultation générale : domaine de la question posée à l'oracle. */
  stelloQuestionTheme?: string;
  dreamMotifs: string[];
  /** Champs propres aux formulaires Onirométrie et Stellométrie. */
  dreamSymbols?: string[];
  dreamClass?: string;
  dreamCharge?: string;
  /** Quatre objectifs de sollicitation de l'Onirométrie : lecture d'un songe,
      relecture d'un songe ancien, songe présage d'une action, question posée
      par incubation. */
  oniroUsage?: OniroUsage;
  oniroSuites?: "conforme" | "contrarie" | "mixte" | "inconnu";
  oniroActivite?: string;
  oniroDateDebut?: string;
  oniroDateFin?: string;
  oniroTheme?: string;
  celestialEvent?: string;
  birthTime?: string;
  /** Quatre objectifs de sollicitation de la Médicométrie : examen du
      malade, relecture d'une maladie révolue, prévention, suivi de
      traitement. */
  medUsage?: MedUsage;
  medDateDebut?: string;
  medDateFin?: string;
  medSuites?: "guerie" | "trainee" | "revenue" | "inconnu";
  medConforme?: "oui" | "partiel" | "non";
  medEffets?: "amelioration" | "stable" | "aggravation";
  /** Champs de l'examen adapté (cas, signes, gravité, saison, posologie). */
  medCases?: string[];
  medExams?: string[];
  medGravity?: string[];
  medGeneral?: string[];
  medSaison?: string;
  medPosologie?: string;
  /** Champs propres au formulaire Archimétrie + quatre objectifs de
      sollicitation : construction, calendrier des travaux, édifice debout,
      rite de fondation. */
  archiUsage?: ArchiUsage;
  archiTravaux?: string;
  archiDateDebut?: string;
  archiDateFin?: string;
  /** Champs propres au formulaire Archimétrie : le client donne des éléments
      qualitatifs (intention, lumière, matériau, état observé) et, pour un
      édifice debout, des mesures relevées sur site en mètres — le système
      trace les cotes en unités actuelles avec la mesure pharaonique entre
      parenthèses. */
  archiType?: string;
  archiIntention?: string;
  archiLumiere?: string;
  archiEtat?: string;
  archiBase?: string;
  archiHauteur?: string;
  archiTop?: string;
  archiLongueur?: string;
  archiLargeur?: string;
  archiEpaisseur?: string;
  archiMateriau?: string;
};

export type Match = {
  id: number;
  key: string;
  title: string;
  meaning: string;
  source: string | null;
  status: string;
};

export type Analysis = {
  kind:
    | "astralite"
    | "oniromancie"
    | "onirometrie"
    | "stellometrie"
    | "medicometrie"
    | "archimetrie";
  title: string;
  notice: string;
  result: Record<string, unknown> | null;
  sign: string;
  signature: string;
  matches: Match[];
  /** Lecture structurée : diagnostic, prescription, conseil. */
  reading?: { diagnostic: string; prescription: string; conseil: string; source: string; repereTechnique?: string };
};

export type AnalyzeResult = {
  consultationId: number;
  analysis: Analysis;
  input: ConsultationInput;
};

export function findMatches(module: string, system: string, keys: string[]): Match[] {
  const unique = Array.from(new Set(keys.filter(Boolean)));
  if (!unique.length) return [];
  const placeholders = unique.map(() => "?").join(",");
  return db
    .prepare(
      `SELECT id, key, title, meaning, source, status FROM knowledge
       WHERE module=? AND system=? AND key IN (${placeholders})
       ORDER BY status='validé' DESC, id ASC`,
    )
    .all(module, system, ...unique) as Match[];
}

/* Sérialisation de la lecture Médicométrie pour le rendu : cas, examens
 * adaptés, verdicts, fiches et amulettes — tout avec ses pictos. */
function medReadingJson(reading: ReturnType<typeof readMedicométrie>): Record<string, unknown> {
  /* Fiche sérialisée par le module partagé (fiche-matière complète avec son
     volet professionnel) — même forme que l'aperçu, l'archive et le PDF. */
  const ficheJson = ficheJsonDe;
  return {
    cases: reading.cases.map((read) => ({
      key: read.cas.key,
      label: read.cas.label,
      kemit: read.cas.kemit,
      domainLabel: read.domainLabel,
      picto: read.cas.picto,
      source: read.cas.source,
      description: read.cas.description,
      examen: read.examConsignes.map((item) => ({
        label: item.label,
        kemit: item.kemit ?? "",
        poids:
          typeof item.dweight === "number"
            ? String(item.dweight).replace(".", ",")
            : "",
      })),
      gravite: read.gravityConsignes.map((item) => ({
        label: item.label,
        poids: String(item.weight).replace(".", ","),
      })),
      score: String(read.score).replace(".", ","),
      dScore:
        read.dScore === null
          ? ""
          : String(read.dScore).replace(".", ","),
      verdict: {
        key: read.verdict.key,
        label: read.verdict.label,
        formule: read.verdict.formule,
        seuil: read.verdict.seuil,
        conduite: read.verdict.conduite,
        picto: read.verdict.picto,
      },
      incertain: read.incertain,
      fiches: read.fiches.map(ficheJson),
      variantes: read.variantes,
      geste: read.cas.geste ?? "",
      amulette: MED_AMULETTES[read.cas.amulette]
        ? {
            label: MED_AMULETTES[read.cas.amulette].label,
            matiere: MED_AMULETTES[read.cas.amulette].matiere,
            fonction: MED_AMULETTES[read.cas.amulette].fonction,
            picto: MED_AMULETTES[read.cas.amulette].picto,
          }
        : null,
      incantation: read.cas.incantation ?? "",
    })),
    general: reading.general.map((item) => ({
      label: item.label,
      kemit: item.kemit ?? "",
    })),
    saison: reading.saison
      ? {
          label: reading.saison.label,
          note: reading.saison.note,
          picto: reading.saison.picto,
        }
      : null,
    posologie: reading.posologie
      ? { label: reading.posologie.label, note: reading.posologie.note }
      : null,
    motif: reading.motif,
    affections: reading.affections,
    alertesPosologie: reading.alertesPosologie,
    pharmacopee: reading.pharmacopee.map((plante) => ({
      key: plante.key,
      nom: plante.nom,
      latin: plante.latin,
      origine: plante.origine,
      partie: plante.partie,
      niveau: plante.niveau,
      actions: plante.actions,
      indications: plante.indications,
      usage: plante.usage,
      pratique: plante.pratique,
      precautions: plante.precautions,
      retenir: plante.retenir,
      pharaonique: plante.pharaonique,
      attestation: plante.attestation ?? "",
      fichesPharaoniques: plante.fichesPharaoniques ?? [],
      recette: plante.recette ?? "",
    })),
    pharmacopeeSource: reading.pharmacopeeSource,
    verdictGlobal: {
      key: reading.verdictGlobal.key,
      label: reading.verdictGlobal.label,
      formule: reading.verdictGlobal.formule,
      seuil: reading.verdictGlobal.seuil,
      conduite: reading.verdictGlobal.conduite,
      picto: reading.verdictGlobal.picto,
    },
    fiches: reading.fiches.map(ficheJson),
  };
}

export function analyzeConsultation(input: ConsultationInput): Analysis {
  if (!isKnownModule(input.module)) throw new Error("Famille de consultation inconnue.");
  const moduleSystems = systemModule(input.system);
  if (moduleSystems !== input.module) throw new Error("Système non reconnu pour cette famille.");

  if (input.system === "Astralité pharaonique") {
    /* Second usage : le conseil d'action. Le consultant vise une activité à une
       date ou sur une plage ; le conseil confronte son décan de naissance au
       ciel du jour de la consultation, aux jours visés et à la nature de
       l'activité, et répond sans ambiguïté. */
    if (input.stelloUsage === "conseil") {
      const reading = conseilStellometrique({
        birthDate: input.birthDate,
        activiteKey: input.stelloActivite ?? "autre",
        dateDebut: input.stelloDateDebut ?? "",
        dateFin: input.stelloDateFin ?? input.stelloDateDebut ?? "",
      });
      return {
        kind: "stellometrie",
        title: `Conseil d'action — ${reading.activite.label}`,
        notice: "Conseil selon la Stellométrie : votre décan de naissance, le ciel du jour et les jours visés sont confrontés ; le verdict et le jour favorable sont dits clairement.",
        result: reading as unknown as Record<string, unknown>,
        sign: reading.activite.label,
        signature: reading.verdictLabel,
        matches: [],
        reading: {
          diagnostic: reading.diagnostic,
          prescription: reading.prescription,
          conseil: reading.conseil,
          source: reading.source,
          repereTechnique: reading.repereTechnique,
        },
      };
    }
    /* Troisième usage : la consultation sur un événement passé. La Stellométrie
       relit le ciel du jour révolu, le confronte au décan de naissance et à la
       nature de l'événement, et dit ce que le ciel portait — puis prescrit le
       rite de délivrance ou de consolidation et le jour de reprise. */
    if (input.stelloUsage === "evenement") {
      const reading = evenementPasse({
        birthDate: input.birthDate,
        dateEvenement: input.stelloDateDebut ?? "",
        dateFin: input.stelloDateFin ?? input.stelloDateDebut ?? "",
        activiteKey: input.stelloActivite || undefined,
        deroulement: input.stelloDeroulement ?? "inconnu",
      });
      return {
        kind: "stellometrie",
        title: "Consultation sur un événement passé",
        notice: "Relecture selon la Stellométrie : le ciel du jour révolu est confronté à votre décan de naissance et à l'événement ; la lecture dit ce que le ciel portait et ce qu'il y a à faire.",
        result: reading as unknown as Record<string, unknown>,
        sign: reading.decanJour?.nom ?? reading.epagomeneJour ?? "Événement",
        signature: reading.verdictLabel,
        matches: [],
        reading: {
          diagnostic: reading.diagnostic,
          prescription: reading.prescription,
          conseil: reading.conseil,
          source: reading.source,
          repereTechnique: reading.repereTechnique,
        },
      };
    }
    /* Quatrième usage : la consultation divinatoire générale. Toute question
       peut être portée à l'oracle : le ciel du jour, le décan de naissance et
       la nature de la question donnent une réponse claire et un rite. */
    if (input.stelloUsage === "question") {
      const reading = questionDivinatoire({
        birthDate: input.birthDate,
        themeKey: input.stelloQuestionTheme ?? "autre",
        question: input.questionDetail,
      });
      return {
        kind: "stellometrie",
        title: `Question oraculaire — ${reading.theme.label}`,
        notice: "Question selon la Stellométrie : le ciel du jour, votre décan de naissance et la nature de la question sont confrontés ; la réponse est dite clairement, avec le jour de retour s'il faut attendre.",
        result: reading as unknown as Record<string, unknown>,
        sign: reading.theme.label,
        signature: reading.verdictLabel,
        matches: [],
        reading: {
          diagnostic: reading.diagnostic,
          prescription: reading.prescription,
          conseil: reading.conseil,
          source: reading.source,
          repereTechnique: reading.repereTechnique,
        },
      };
    }
    /* Premier usage : le chemin de vie — décan de naissance, triade, périodes
       de vie gouvernées par les décans (Papyrus de Tanis) et rite gardien. */
    const chemin = cheminDeVie({
      birthDate: input.birthDate,
      celestialEvent: input.celestialEvent ?? "aucun",
    });
    const matches = findMatches(input.module, input.system, [chemin.decan.nom]);
    return {
      kind: "stellometrie",
      title: "Chemin de vie — décan de naissance et périodes",
      notice: "Lecture selon la Stellométrie : le décan qui vous garde, la période de l'année qui vous porte et les périodes de votre vie.",
      result: chemin as unknown as Record<string, unknown>,
      sign: chemin.decan.nom,
      signature: statutLabel(chemin.statut),
      matches,
      reading: {
        diagnostic: chemin.diagnostic,
        prescription: chemin.prescription,
        conseil: chemin.conseil,
        source: chemin.source,
      },
    };
  }

  if (input.system === "Oniromancie pharaonique") {
    if (input.dreamSymbols?.length) {
      const dreamClassKey = input.dreamClass ?? "message";
      const usage: OniroUsage = input.oniroUsage ?? "lecture";
      /* Deuxième objectif : la relecture d'un songe ancien à la lumière des
         suites — la table relit ce que la nuit portait, le ciel de ce
         soir-là, et prescrit le rite de clôture ou de correction. */
      if (usage === "ancien") {
        const reading = readDreamAncien({
          keys: input.dreamSymbols,
          dreamClassKey,
          dateSonge: input.birthDate,
          suites: input.oniroSuites ?? "inconnu",
        });
        return {
          kind: "onirometrie",
          title: "Relecture d'un songe ancien",
          notice: "Relecture de votre songe selon l'Onirométrie (Maison de Vie IKNA).",
          result: reading as unknown as Record<string, unknown>,
          sign: reading.symbols.map((symbol) => symbol.label).join(" · "),
          signature: reading.orientationClaire.replace(/^la lecture reste à compléter$/, "lecture à compléter").replace(/^([a-zà-ÿ])/, (m) => m.toUpperCase()),
          matches: [],
          reading: {
            diagnostic: reading.diagnostic,
            prescription: reading.prescription,
            conseil: reading.conseil,
            source: reading.source,
            repereTechnique: reading.repereTechnique,
          },
        };
      }
      /* Troisième objectif : le songe présage d'une action projetée à une
         date — verdict aller, différer ou sous conditions, jour recommandé
         et rite avant l'acte. */
      if (usage === "action") {
        const reading = conseilOnirographique({
          keys: input.dreamSymbols,
          dreamClassKey,
          activiteKey: input.oniroActivite || "autre",
          dateDebut: input.oniroDateDebut ?? "",
          dateFin: input.oniroDateFin ?? input.oniroDateDebut ?? "",
        });
        return {
          kind: "onirometrie",
          title: `Songe présage — ${reading.activite.label}`,
          notice: "Présage selon l'Onirométrie (Maison de Vie IKNA) : votre songe et le calendrier des 36 décans disent si l'action est portée et quel jour choisir.",
          result: reading as unknown as Record<string, unknown>,
          sign: reading.activite.label,
          signature: reading.verdictLabel,
          matches: [],
          reading: {
            diagnostic: reading.diagnostic,
            prescription: reading.prescription,
            conseil: reading.conseil,
            source: reading.source,
            repereTechnique: reading.repereTechnique,
          },
        };
      }
      /* Quatrième objectif : la question posée au songe par incubation —
         la lecture du songe reçu répond oui, sous conditions ou non pour
         aujourd'hui, avec le rite qui suit et le jour de retour. */
      if (usage === "question") {
        const reading = questionOnirographique({
          keys: input.dreamSymbols,
          dreamClassKey,
          themeKey: input.oniroTheme || "autre",
          question: input.questionDetail,
        });
        return {
          kind: "onirometrie",
          title: `Question portée au songe — ${reading.theme.label}`,
          notice: "Question posée au songe selon l'Onirométrie (Maison de Vie IKNA) : le songe reçu répond oui, sous conditions ou non pour aujourd'hui.",
          result: reading as unknown as Record<string, unknown>,
          sign: reading.theme.label,
          signature: reading.verdictLabel,
          matches: [],
          reading: {
            diagnostic: reading.diagnostic,
            prescription: reading.prescription,
            conseil: reading.conseil,
            source: reading.source,
            repereTechnique: reading.repereTechnique,
          },
        };
      }
      /* Premier objectif : la lecture réglée d'un songe consigné. */
      const dreamClass = dreamClassFor(dreamClassKey);
      const reading = readDream(input.dreamSymbols, dreamClassKey);
      return {
        kind: "onirometrie",
        title: "Lecture du songe",
        notice: "Lecture de votre songe selon l'Onirométrie (Maison de Vie IKNA).",
        result: {
          classe: { label: dreamClass.label, origine: dreamClass.origine, statut: dreamClass.statut, traitement: dreamClass.traitement, lisible: dreamClass.lisible },
          symbols: reading.symbols.map((symbol) => ({
            no: symbol.no,
            label: symbol.label,
            family: symbol.family,
            force: symbol.force,
            sens: symbol.sens,
            geste: symbol.geste,
            polarity: symbol.polarity,
            action: symbol.action,
            picto: symbol.picto,
          })),
          orientation: reading.orientation,
          orientationClaire: reading.orientationClaire,
          repereTechnique: reading.repereTechnique,
          indice: reading.indice,
          favorables: reading.favorables,
          defavorables: reading.defavorables,
          neutres: reading.neutres,
          rites: reading.rites,
        },
        sign: reading.symbols.map((symbol) => symbol.label).join(" · "),
        signature: reading.orientationClaire.replace(/^la lecture reste à compléter$/, "lecture à compléter").replace(/^([a-zà-ÿ])/, (m) => m.toUpperCase()),
        matches: [],
        reading: {
          diagnostic: reading.diagnostic,
          prescription: reading.prescription,
          conseil: reading.conseil,
          source: reading.source,
          repereTechnique: reading.repereTechnique,
        },
      };
    }
    const result = identifyDreamMotifs(input.dreamMotifs);
    const matches = findMatches(
      input.module,
      input.system,
      result.motifs.map((motif) => motif.key),
    );
    return {
      kind: "oniromancie",
      title: "Motifs oniromantiques documentés",
      notice: "Lecture des motifs du songe selon le Livre des rêves égyptien (Maison de Vie IKNA) : verdicts et orientations documentés ci-dessous.",
      result: result as unknown as Record<string, unknown>,
      sign: result.motifs.map((motif) => motif.label).join(" · "),
      signature: `${result.favorables} favorables / ${result.defavorables} défavorables`,
      matches,
    };
  }

  if (input.system === "Médicométrie") {
    const medUsage: MedUsage = input.medUsage ?? "examen";

    /* Troisième objectif : la consultation de prévention — aucun signe
       n'est examiné, aucun diagnostic n'est posé : risques de la saison,
       conduite préventive physique et volet rituel de garde. */
    if (medUsage === "prevention") {
      const reading = medicometriePrevention({
        saison: input.medSaison ?? "",
        posologie: input.medPosologie,
        motif: input.questionDetail,
      });
      return {
        kind: "medicometrie",
        title: "Consultation de prévention",
        notice: "Prévention de saison selon la Médicométrie (Maison de Vie IKNA) : les risques de la saison et la conduite à tenir — aucun signe n'est examiné, aucun diagnostic n'est posé.",
        result: reading as unknown as Record<string, unknown>,
        sign: reading.saison.label,
        signature: "prévention saisonnière",
        matches: [],
        reading: {
          diagnostic: reading.diagnostic,
          prescription: reading.prescription,
          conseil: reading.conseil,
          source: reading.source,
        },
      };
    }

    /* Deuxième objectif : la relecture d'une maladie révolue — la table des
       cas relit les signes consignés à l'époque, les suites vérifient la
       conduite, la prescription consolide et prévient la rechute. */
    if (medUsage === "passe") {
      const result = medicometriePasse({
        caseKeys: input.medCases ?? [],
        exams: input.medExams ?? [],
        gravities: input.medGravity ?? [],
        general: input.medGeneral ?? [],
        saison: input.medSaison,
        posologie: input.medPosologie,
        motif: input.questionDetail,
        dateDebut: input.medDateDebut ?? "",
        dateFin: input.medDateFin ?? input.medDateDebut ?? "",
        suites: input.medSuites ?? "inconnu",
      });
      return {
        kind: "medicometrie",
        title: "Relecture d'une maladie révolue",
        notice: "Relecture de la maladie selon la Médicométrie (Maison de Vie IKNA) : les signes relevés se relisent, le verdict se redit, les suites vérifient la conduite.",
        result: {
          ...medReadingJson(result.reading),
          usage: "passe",
          dateDebut: result.dateDebut,
          dateFin: result.dateFin,
          suites: result.suites,
          suitesLabel: result.suitesLabel,
          verdictPasse: result.verdictPasse,
          rites: result.rites,
          rituel: result.rituel,
        },
        sign: `Relecture — ${result.reading.affections.join(" ; ") || "examen"}`,
        signature: result.reading.verdictGlobal.label,
        matches: [],
        reading: {
          diagnostic: result.reading.diagnostic,
          prescription: result.reading.prescription,
          conseil: result.reading.conseil,
          source: result.reading.source,
        },
      };
    }

    /* Quatrième objectif : le suivi d'un traitement — la conduite tenue est
       vérifiée contre la fiche, le remède est poursuivi, surveillé ou
       repris, et le rite d'achèvement clôt le traitement. */
    if (medUsage === "suivi") {
      const result = medicometrieSuivi({
        caseKeys: input.medCases ?? [],
        exams: input.medExams ?? [],
        gravities: input.medGravity ?? [],
        general: input.medGeneral ?? [],
        saison: input.medSaison,
        posologie: input.medPosologie,
        motif: input.questionDetail,
        conforme: input.medConforme ?? "oui",
        effets: input.medEffets ?? "stable",
      });
      return {
        kind: "medicometrie",
        title: "Suivi d'un traitement",
        notice: "Suivi du traitement selon la Médicométrie (Maison de Vie IKNA) : la conduite tenue est vérifiée, le remède est poursuivi, surveillé ou repris.",
        result: {
          ...medReadingJson(result.reading),
          usage: "suivi",
          conforme: result.conforme,
          conformeLabel: result.conformeLabel,
          effets: result.effets,
          effetsLabel: result.effetsLabel,
          verdictSuivi: result.verdictSuivi,
          rites: result.rites,
          rituel: result.rituel,
        },
        sign: `Suivi — ${result.reading.affections.join(" ; ") || "examen"}`,
        signature: result.reading.verdictGlobal.label,
        matches: [],
        reading: {
          diagnostic: result.reading.diagnostic,
          prescription: result.reading.prescription,
          conseil: result.reading.conseil,
          source: result.reading.source,
        },
      };
    }

    /* Premier objectif : l'examen du malade — signes observés, examen
       adapté à chaque cas, verdict lu dans la table des cas, prescription
       physique et rituelle. */
    const reading = readMedicométrie({
      caseKeys: input.medCases ?? [],
      exams: input.medExams ?? [],
      gravities: input.medGravity ?? [],
      general: input.medGeneral ?? [],
      saison: input.medSaison,
      posologie: input.medPosologie,
      motif: input.questionDetail,
    });
    return {
      kind: "medicometrie",
      title: "Consultation médicale",
      notice: "Examen adapté à votre cas, verdict et traitement — selon la Médicométrie (Maison de Vie IKNA).",
      result: medReadingJson(reading),
      sign: reading.cases.map((read) => read.cas.label).join(" · ") || "Examen",
      signature: reading.verdictGlobal.label,
      matches: [],
      reading: {
        diagnostic: reading.diagnostic,
        prescription: reading.prescription,
        conseil: reading.conseil,
        source: reading.source,
      },
    };
  }

  if (input.system === "Archimétrie") {
    const archiUsage: ArchiUsage = input.archiUsage ?? "construction";

    /* Deuxième objectif : choisir le moment des travaux — le calendrier
       nilotique et le ciel des jours sont pesés pour les dates visées. */
    if (archiUsage === "calendrier") {
      const reading = calendrierArchi({
        travauxKey: input.archiTravaux ?? "trace",
        dateDebut: input.archiDateDebut ?? "",
        dateFin: input.archiDateFin ?? input.archiDateDebut ?? "",
      });
      return {
        kind: "archimetrie",
        title: "Calendrier des travaux",
        notice: "Calendrier selon l'Archimétrie (Maison de Vie IKNA) : la saison des travaux et le ciel des jours sont pesés pour les dates visées ; verdict, date recommandée et rite d'ouverture.",
        result: reading as unknown as Record<string, unknown>,
        sign: reading.travaux.label,
        signature: reading.verdictLabel,
        matches: [],
        reading: {
          diagnostic: reading.diagnostic,
          prescription: reading.prescription,
          conseil: reading.conseil,
          source: reading.source,
        },
      };
    }

    /* Troisième objectif : l'examen d'un édifice debout — les mesures relevées
       sur site (en mètres) sont reprises et vérifiées, l'état observé dit en
       mots règle le verdict du tiers central, l'entretien et le rite suivent. */
    if (archiUsage === "existant") {
      const reading = examenEdifice({
        type: input.archiType ?? "pyramide",
        base: input.archiBase ?? "",
        hauteur: input.archiHauteur ?? "",
        top: input.archiTop ?? "",
        longueur: input.archiLongueur ?? "",
        largeur: input.archiLargeur ?? "",
        epaisseur: input.archiEpaisseur ?? "",
        materiau: input.archiMateriau ?? "calcaire",
        etat: input.archiEtat ?? "aucune",
      });
      return {
        kind: "archimetrie",
        title: "Examen d'un édifice debout",
        notice: "Examen de l'édifice selon l'Archimétrie (Maison de Vie IKNA) : les mesures sont reprises et vérifiées — ce qui tient, ce qui fatigue — puis l'entretien et le rite.",
        result: reading as unknown as Record<string, unknown>,
        sign: reading.type.label,
        signature: reading.verdictLabel,
        matches: [],
        reading: {
          diagnostic: reading.diagnostic,
          prescription: reading.prescription,
          conseil: reading.conseil,
          source: reading.source,
        },
      };
    }

    /* Quatrième objectif : le rite de fondation et consécration — la
       conduite réglée du chantier sacré, pas à pas, avec le jour faste. */
    if (archiUsage === "fondation") {
      const reading = fondationArchi({
        type: input.archiType ?? "pyramide",
        intention: input.archiIntention,
        materiau: input.archiMateriau ?? "calcaire",
        dateRite: input.archiDateDebut || null,
      });
      return {
        kind: "archimetrie",
        title: "Rite de fondation et consécration",
        notice: "Conduite du chantier selon l'Archimétrie (Maison de Vie IKNA) : jour favorable, purification, cordeau à treize nœuds, dépôts aux quatre angles, parole de fondation et première pierre.",
        result: reading as unknown as Record<string, unknown>,
        sign: reading.type.label,
        signature: "rite de fondation",
        matches: [],
        reading: {
          diagnostic: reading.diagnostic,
          prescription: reading.prescription,
          conseil: reading.conseil,
          source: reading.source,
        },
      };
    }

    /* Premier objectif : le conseil de construction — le client décrit ce
       que l'édifice doit être, le système trace les cotes conformes en
       unités actuelles, la mesure pharaonique réellement utilisée entre
       parenthèses. */
    const reading = constructionArchi({
      type: input.archiType ?? "pyramide",
      intention: input.archiIntention,
      materiau: input.archiMateriau ?? "calcaire",
      lumiere: input.archiLumiere,
    });
    return {
      kind: "archimetrie",
      title: "Conseil de construction",
      notice: "Le tracé conforme à votre intention selon l'Archimétrie (Maison de Vie IKNA) : cotes en mètres avec la mesure du cordeau entre parenthèses, pente, volume, assise et lumière.",
      result: reading as unknown as Record<string, unknown>,
      sign: reading.intention.label,
      signature: `${reading.type.label} — ${reading.intention.label}`,
      matches: [],
      reading: {
        diagnostic: reading.diagnostic,
        prescription: reading.prescription,
        conseil: reading.conseil,
        source: reading.source,
      },
    };
  }

  throw new Error("Système non reconnu pour cette famille.");
}

/* L'Auto-Consultation se limite au diagnostic : le résultat renvoyé au
   navigateur et archivé est débarrassé des prescriptions, rites, amulettes,
   pharmacopée, posologies et conduites — le rapport public ne s'appuie donc
   jamais sur un remède caché. */
const CLES_HORS_AUTO_CONSULTATION = new Set([
  "prescription",
  "conseil",
  "rites",
  "rituel",
  "pharmacopee",
  "fiches",
  "posologie",
  "alertesPosologie",
  "amulette",
  "mesures",
  "etapes",
  "geste",
  "action",
  "conduite",
  "incantation",
]);

function filtrerResultatAutoConsultation(valeur: unknown, cle?: string): unknown {
  if (Array.isArray(valeur)) {
    return valeur.map((element) => filtrerResultatAutoConsultation(element));
  }
  if (valeur && typeof valeur === "object") {
    const entree = valeur as Record<string, unknown>;
    const sortie: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(entree)) {
      if (CLES_HORS_AUTO_CONSULTATION.has(k)) continue;
      sortie[k] = filtrerResultatAutoConsultation(v, k);
    }
    return sortie;
  }
  if (cle === "reponse" && typeof valeur === "string") {
    return valeur.replace(
      / (Remerciez d'abord|Traitez les difficultés signalées|Faites l'annulation)[\s\S]*$/,
      "",
    );
  }
  return valeur;
}

function analyserSansPrescription(analysis: Analysis): Analysis {
  const result = analysis.result
    ? (filtrerResultatAutoConsultation(analysis.result) as Record<string, unknown>)
    : null;
  /* La réponse de la Stellométrie porte une conduite à tenir : elle est
     retirée, le verdict et le diagnostic suffisent. */
  if (result && analysis.kind === "stellometrie") delete result.reponse;
  return {
    ...analysis,
    result,
    reading: analysis.reading
      ? {
          diagnostic: analysis.reading.diagnostic,
          prescription: "",
          conseil: "",
          source: analysis.reading.source,
          repereTechnique: analysis.reading.repereTechnique,
        }
      : undefined,
  };
}

export function createDraft(
  input: ConsultationInput,
  imagePath: string | null = null,
): AnalyzeResult {
  const analyseBrute = analyzeConsultation(input);
  const analysis = estCadreAutoConsultation(input.cadre)
    ? analyserSansPrescription(analyseBrute)
    : analyseBrute;
  const code = consultationCode();
  const first = analysis.matches[0];
  const result = db
    .prepare(
      `INSERT INTO consultations(
        code, module, system, cadre, client_id, question_theme, question_detail,
        observation_type, observation_detail, sign, signature, interpretation, source,
        caveat, conseil, result, image_path, status, created_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      code,
      input.module,
      input.system,
      input.cadre,
      input.clientId,
      input.questionTheme,
      input.questionDetail || null,
      input.observationType,
      input.observationDetail || null,
      analysis.sign,
      analysis.signature,
      analysis.reading?.diagnostic ?? first?.meaning ?? null,
      analysis.reading?.source ?? first?.source ?? null,
      analysis.reading?.prescription || null,
      analysis.reading?.conseil || null,
      /* La lecture structurée se conserve : la prescription archivée se relit
         fiche par fiche (éléments retenus, modes de composition et de prise). */
      analysis.result ? JSON.stringify(analysis.result) : null,
      imagePath,
      "draft",
      nowIso(),
    );
  return {
    consultationId: Number(result.lastInsertRowid),
    analysis,
    input,
  };
}

export function saveDraft(id: number): ConsultationRow | null {
  const row = db.prepare("SELECT * FROM consultations WHERE id=?").get(id) as
    | ConsultationRow
    | undefined;
  if (!row || row.status !== "draft") return row ?? null;
  db.prepare("UPDATE consultations SET status='saved' WHERE id=?").run(id);
  return db.prepare("SELECT * FROM consultations WHERE id=?").get(id) as ConsultationRow;
}

export function deleteDraft(id: number): void {
  db.prepare("DELETE FROM consultations WHERE id=? AND status='draft'").run(id);
}

export type ConsultationWithClient = ConsultationRow & {
  client_name: string | null;
  client_code: string | null;
  client_age: string | null;
  client_sex: string | null;
  client_contact: string | null;
  client_location: string | null;
};

export function getConsultation(id: number): ConsultationWithClient | null {
  return db
    .prepare(
      `SELECT co.*, cl.name AS client_name, cl.code AS client_code, cl.age_range AS client_age,
              cl.sex AS client_sex, cl.contact AS client_contact, cl.location AS client_location
       FROM consultations co LEFT JOIN clients cl ON cl.id=co.client_id
       WHERE co.id=?`,
    )
    .get(id) as ConsultationWithClient | undefined ?? null;
}

export function listConsultations(search = ""): ConsultationWithClient[] {
  const q = search.trim();
  if (!q) {
    return db
      .prepare(
        `SELECT co.*, cl.name AS client_name, cl.code AS client_code, cl.age_range AS client_age,
                cl.sex AS client_sex, cl.contact AS client_contact, cl.location AS client_location
         FROM consultations co LEFT JOIN clients cl ON cl.id=co.client_id
         WHERE co.status='saved' ORDER BY co.id DESC`,
      )
      .all() as ConsultationWithClient[];
  }
  const like = `%${q}%`;
  return db
    .prepare(
      `SELECT co.*, cl.name AS client_name, cl.code AS client_code, cl.age_range AS client_age,
              cl.sex AS client_sex, cl.contact AS client_contact, cl.location AS client_location
       FROM consultations co LEFT JOIN clients cl ON cl.id=co.client_id
       WHERE co.status='saved'
         AND (cl.name LIKE ? OR co.code LIKE ? OR co.system LIKE ? OR co.sign LIKE ?)
       ORDER BY co.id DESC`,
    )
    .all(like, like, like, like) as ConsultationWithClient[];
}

export function recentConsultations(limit = 5): ConsultationWithClient[] {
  return db
    .prepare(
      `SELECT co.*, cl.name AS client_name, cl.code AS client_code, cl.age_range AS client_age,
              cl.sex AS client_sex, cl.contact AS client_contact, cl.location AS client_location
       FROM consultations co LEFT JOIN clients cl ON cl.id=co.client_id
       WHERE co.status='saved' ORDER BY co.id DESC LIMIT ?`,
    )
    .all(limit) as ConsultationWithClient[];
}

export function consultationsBySystem(): { system: string; count: number }[] {
  return db
    .prepare(
      `SELECT system, COUNT(*) AS count FROM consultations
       WHERE status='saved' GROUP BY system ORDER BY count DESC, system`,
    )
    .all() as { system: string; count: number }[];
}

export function countSaved(): number {
  return (db.prepare("SELECT COUNT(*) AS n FROM consultations WHERE status='saved'").get() as { n: number }).n;
}

export function matchesForConsultation(row: ConsultationRow): Match[] {
  return findMatches(
    row.module,
    row.system,
    [row.signature, row.sign].filter((value): value is string => Boolean(value)),
  );
}
