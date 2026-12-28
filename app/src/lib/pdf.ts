import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";
import { couperPhrases, formatDate, statusLabel } from "./utils";
import { domainLabel, systemLabel } from "./constants";
import { observationSummary } from "./observations";
import type { ConsultationWithClient } from "./consultation";
import type { Match } from "./consultation";
import {
  fichesDeResult,
  monographieDeElement,
  prescriptionSegmentee,
  type MedFicheJson,
  type MedMonographieJson,
} from "./med-fiche-data";

const FONT_REGULAR = path.join(process.cwd(), "public", "fonts", "DejaVuSans.ttf");
const FONT_BOLD = path.join(process.cwd(), "public", "fonts", "DejaVuSans-Bold.ttf");
const LOGO = path.join(process.cwd(), "public", "branding", "logo-ikna.jpg");

const INK = "#1f2937";
const MUTED = "#6b7280";
const LINE = "#d1d5db";
const INDIGO = "#1e1b4b";
const GOLD = "#b8892b";

export type PublicPdf = "patient" | "praticien";

/* Deux versions du même rapport : « praticien » (complet, avec références,
   correspondances documentaires et annexe des fiches-matières) et « patient »
   (ce que le client doit comprendre et suivre : client, signes, diagnostic,
   traitement et rite, conseil — sans références ni annexes). */
export function generateConsultationPdf(
  consultation: ConsultationWithClient,
  matches: Match[],
  options: { public?: PublicPdf } = {},
): Promise<Buffer> {
  const publicPdf: PublicPdf = options.public ?? "praticien";
  const patient = publicPdf === "patient";
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margins: { top: 48, bottom: 48, left: 48, right: 48 } });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.registerFont("DejaVu", FONT_REGULAR);
    doc.registerFont("DejaVu-Bold", FONT_BOLD);
    doc.font("DejaVu").fillColor(INK);

    if (fs.existsSync(LOGO)) {
      doc.image(LOGO, 48, 36, { width: 36, height: 36 });
    }
    doc.font("DejaVu-Bold").fontSize(24).fillColor(INDIGO).text("ORACLEK", 96, 34);
    doc.font("DejaVu").fontSize(9).fillColor(MUTED).text("Maison de Vie IKNA", 96, 64);
    doc.font("DejaVu-Bold").fontSize(15).fillColor(INK).text("Rapport de consultation oraculaire", 48, 90);
    doc.font("DejaVu").fontSize(9).fillColor(MUTED).text(`Généré le ${formatDate(new Date().toISOString())}`, 48, 108);
    doc.moveTo(48, 132).lineTo(547, 132).strokeColor(LINE).lineWidth(0.7).stroke();
    doc.moveDown(1.2);

    const section = (title: string) => {
      const y = doc.y ?? 72;
      doc.font("DejaVu-Bold").fontSize(11).fillColor(GOLD).text(title, 48, y, { paragraphGap: 4 });
      doc.moveDown(0.1);
    };
    /* Une rubrique lisible : le texte est rendu phrase par phrase, chaque
       phrase avec sa puce et son retrait suspendu — jamais un bloc dense. */
    const listeLisible = (texte: string) => {
      const phrases = couperPhrases(texte);
      for (const phrase of phrases) {
        const y = doc.y ?? 72;
        doc.font("DejaVu").fontSize(9.5).fillColor(INK).text(`\u2022\u00A0 ${phrase}`, 48, y, {
          width: 485,
          indent: 14,
          paragraphGap: 3,
        });
      }
      if (!phrases.length) {
        const y = doc.y ?? 72;
        doc.font("DejaVu").fontSize(9.5).fillColor(INK).text(texte, 48, y, { width: 485 });
      }
      doc.moveDown(0.2);
    };
    const row = (label: string, value: string) => {
      const y = doc.y ?? 72;
      doc.font("DejaVu-Bold").fontSize(9.5).fillColor(MUTED).text(label, 48, y, { width: 140 });
      doc.font("DejaVu").fontSize(9.5).fillColor(INK).text(value || "Non renseigné", 200, y, {
        width: 347,
      });
      doc.moveDown(0.3);
    };
    /* ————— Rubriques structurées du résultat —————
       Chaque activité expose ses éléments propres (décan, périodes, symboles,
       cas, cotes…) rubrique par rubrique : le rapport se lit comme une fiche
       professionnelle, jamais comme un bloc de texte. */
    const data = (() => {
      try {
        return JSON.parse(consultation.result ?? "{}") as Record<string, unknown>;
      } catch {
        return {} as Record<string, unknown>;
      }
    })();
    const objet = (v: unknown): Record<string, unknown> =>
      v && typeof v === "object" ? (v as Record<string, unknown>) : {};
    const texte = (v: unknown): string => {
      if (typeof v === "string") return v;
      if (v == null) return "";
      return String(v);
    };
    const liste = (v: unknown): Record<string, unknown>[] =>
      Array.isArray(v) ? (v as Record<string, unknown>[]) : [];
    const puce = (t: string) => {
      if (!t) return;
      const y = doc.y ?? 72;
      doc.font("DejaVu").fontSize(9).fillColor(INK).text(`\u2022\u00A0 ${t}`, 48, y, {
        width: 487,
        indent: 12,
        paragraphGap: 2,
      });
    };
    const puceGras = (gras: string, t: string) => {
      if (!gras && !t) return;
      const y = doc.y ?? 72;
      doc.font("DejaVu-Bold").fontSize(9).fillColor(INK).text(`\u2022\u00A0 ${gras}`, 48, y, {
        continued: true,
        width: 487,
        indent: 12,
      });
      doc.font("DejaVu").fontSize(9).fillColor(INK).text(` ${t}`, { width: 487, paragraphGap: 2 });
    };
    const dateLongue = (iso: string) => {
      if (!iso) return "";
      try {
        return new Intl.DateTimeFormat("fr-FR", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${iso}T12:00:00Z`));
      } catch {
        return iso;
      }
    };
    const rituelPdf = (rituel: unknown, titre = "LE RITE") => {
      const r = objet(rituel);
      if (!Object.keys(r).length) return;
      section(titre);
      if (r.titre) puceGras("Rite :", texte(r.titre));
      if (r.domaine) puceGras("Ce qu'il règle :", texte(r.domaine));
      if (r.moment) puceGras("Moment :", texte(r.moment));
      if (r.offrande) puceGras("Offrande :", texte(r.offrande));
      if (r.encens) puceGras("Encens :", texte(r.encens));
      if (r.couleur) puceGras("Couleur :", texte(r.couleur));
      const amulette = objet(r.amulette);
      if (amulette.label) {
        const matiere = amulette.matiere ? ` (${texte(amulette.matiere)})` : "";
        const fonction = amulette.fonction ? ` — ${texte(amulette.fonction)}` : "";
        puceGras("Amulette :", `${texte(amulette.label)}${matiere}${fonction}`);
      }
      if (r.gestes) puceGras("Gestes :", texte(r.gestes));
      if (r.incantation) puceGras("Incantation :", texte(r.incantation));
      if (r.formule) puceGras("Parole du rite :", texte(r.formule));
      doc.moveDown(0.4);
    };
    const ritesPdf = (rites: unknown, titre = "PRESCRIPTION RITUELLE — LE RITE, PAS À PAS") => {
      const pas = liste(rites);
      if (!pas.length) return;
      section(titre);
      for (const rite of pas) {
        const r = objet(rite);
        if (!r.label) continue;
        const y = doc.y ?? 72;
        doc.font("DejaVu-Bold").fontSize(9).fillColor(INK).text(`${texte(r.label)} : `, 48, y, {
          continued: true,
          width: 487,
          indent: 12,
        });
        doc.font("DejaVu").fontSize(9).fillColor(INK).text(texte(r.texte), { width: 487, paragraphGap: 2 });
      }
      doc.moveDown(0.4);
    };
    const periodesPdf = (periodes: unknown) => {
      const items = liste(periodes);
      if (!items.length) return;
      section("LES GRANDES PÉRIODES DE VOTRE VIE");
      for (const p of items) {
        const periode = objet(p);
        const actuelle = periode.actuelle ? " — en ce moment" : "";
        puceGras(
          `${texte(periode.ageDebut)}–${texte(periode.ageFin)} ans${actuelle} :`,
          texte(periode.vieTexte),
        );
      }
      doc.moveDown(0.4);
    };
    const joursPdf = (jours: unknown, titre = "LES JOURS PESÉS") => {
      const items = liste(jours);
      if (!items.length) return;
      section(titre);
      for (const j of items) {
        const jour = objet(j);
        const lune = jour.lune ? ` — ${texte(jour.lune)}` : "";
        const statut = jour.statut ? ` — jour ${texte(jour.statut)}` : "";
        const note = jour.note ? ` ${texte(jour.note)}` : "";
        puceGras(
          `${dateLongue(texte(jour.dateIso))} · ${texte(jour.decanNom)}${statut}${lune} :`,
          note,
        );
      }
      doc.moveDown(0.4);
    };
    const jourPdf = (jour: unknown, titre: string) => {
      const j = objet(jour);
      if (!j.dateIso) return;
      section(titre);
      const lune = j.lune ? ` — ${texte(j.lune)}` : "";
      puceGras(`${dateLongue(texte(j.dateIso))} · ${texte(j.decanNom)}${lune} :`, texte(j.note));
      doc.moveDown(0.4);
    };

    const rubriques = () => {
    if (consultation.system === "Astralité pharaonique") {
      const usage = texte(data.usage);
      const decan = objet(data.decan);
      const triade = objet(data.triade);
      const phase = objet(data.phase);
      const statut = texte(data.statut);
      const lunePhrase = (zone: string) =>
        zone === "croissant"
          ? "Le temps où les choses prennent racine et où les projets peuvent s'élever."
          : zone === "premier quartier"
            ? "Le temps de trancher et de donner une direction claire à ce qui est en route."
            : zone === "pleine lune"
              ? "Le temps où tout se voit au grand jour et où les forces sont à leur comble."
              : "Le temps de laisser partir, de trier et de terminer ce qui est achevé.";
      const statutPhrase = (s: string) =>
        s === "faste"
          ? "Un jour porteur : ce que vous démarrez tient debout."
          : s === "funeste"
            ? "Un jour pesant : vous avez appris à traverser les moments lourds et à protéger les vôtres."
            : "Un jour partagé : vous avez l'art de la mesure et du bon moment.";

      if (decan.nom && (!usage || usage === "chemin")) {
        section("VOTRE DÉCAN DE NAISSANCE");
        puceGras("Décan :", `${texte(decan.no)} — ${texte(decan.nom)}`);
        if (decan.entite) puceGras("Entité gardienne :", texte(decan.entite));
        if (decan.periode) puceGras("Période de l'année :", texte(decan.periode));
        if (decan.plain) listeLisible(texte(decan.plain));
        doc.moveDown(0.4);

        section("VOTRE SAISON DE NAISSANCE");
        if (triade.plain) listeLisible(texte(triade.plain));
        else if (data.periodeNote) listeLisible(texte(data.periodeNote));
        doc.moveDown(0.4);

        section("LE MOMENT DE VOTRE NAISSANCE");
        puceGras("Lune du jour :", texte(phase.zone));
        listeLisible(lunePhrase(texte(phase.zone)));
        doc.moveDown(0.4);

        section("LE JOUR DE VOTRE NAISSANCE");
        puceGras("Statut du jour :", statut);
        listeLisible(statutPhrase(statut));
        doc.moveDown(0.4);

        periodesPdf(data.periodes);
        rituelPdf(data.rituel, "VOTRE RITE GARDIEN");
      } else if (usage === "conseil") {
        const activite = objet(data.activite);
        const decanNaissance = objet(data.decanNaissance);
        const triadeNaissance = objet(data.triadeNaissance);
        const statutConsultation = objet(data.statutConsultation);
        const jourRecommande = objet(data.jourRecommande);
        section("L'ACTION VISÉE");
        if (activite.label) puceGras("Activité :", texte(activite.label));
        if (data.dateDebut) {
          puceGras("Dates visées :", `${dateLongue(texte(data.dateDebut))}${data.dateFin && data.dateFin !== data.dateDebut ? ` au ${dateLongue(texte(data.dateFin))}` : ""}`);
        }
        if (data.dateConsultation) puceGras("Date de la consultation :", dateLongue(texte(data.dateConsultation)));
        doc.moveDown(0.4);

        section("VOTRE CIEL DE NAISSANCE");
        if (decanNaissance.plain) listeLisible(texte(decanNaissance.plain));
        if (triadeNaissance.plain) listeLisible(texte(triadeNaissance.plain));
        doc.moveDown(0.4);

        section("LE CIEL DU JOUR CONSULTÉ");
        if (statutConsultation.decanNom) puceGras("Décan du jour :", texte(statutConsultation.decanNom));
        if (statutConsultation.statut) puceGras("Statut :", texte(statutConsultation.statut));
        if (statutConsultation.note) listeLisible(texte(statutConsultation.note));
        doc.moveDown(0.4);

        section("LE VERDICT");
        listeLisible(texte(data.verdictLabel));
        doc.moveDown(0.4);

        joursPdf(data.jours, "LES JOURS PESÉS");
        jourPdf(jourRecommande, "LE JOUR RECOMMANDÉ");
        rituelPdf(data.rituel, "LE RITE DU JOUR");
      } else if (usage === "evenement") {
        const activite = objet(data.activite);
        const decanJour = objet(data.decanJour);
        const triadeJour = objet(data.triadeJour);
        section("L'ÉVÉNEMENT RELU");
        if (data.dateEvenement) {
          puceGras("Date de l'événement :", `${dateLongue(texte(data.dateEvenement))}${data.dateFin && data.dateFin !== data.dateEvenement ? ` au ${dateLongue(texte(data.dateFin))}` : ""}`);
        }
        if (activite.label) puceGras("Nature de l'événement :", texte(activite.label));
        if (data.deroulement) puceGras("Déroulement :", texte(data.deroulement));
        doc.moveDown(0.4);

        section("LE CIEL DE CE JOUR");
        if (decanJour.nom) puceGras("Décan du jour :", `${texte(decanJour.no)} — ${texte(decanJour.nom)}`);
        if (triadeJour.plain) listeLisible(texte(triadeJour.plain));
        if (data.lune) puceGras("Lune du jour :", texte(data.lune));
        if (data.statut) puceGras("Statut du jour :", texte(data.statut));
        doc.moveDown(0.4);

        section("CE QUE LE CIEL PORTAIT");
        listeLisible(texte(data.verdictLabel));
        if (data.affinitePhrase) listeLisible(texte(data.affinitePhrase));
        doc.moveDown(0.4);

        jourPdf(data.jourRetour, "LE JOUR DE RETOUR");
        rituelPdf(data.rituel, "RITE DE DÉLIVRANCE OU DE CONSOLIDATION");
      } else if (usage === "question") {
        const theme = objet(data.theme);
        const decanNaissance = objet(data.decanNaissance);
        const decanJour = objet(data.decanJour);
        const triadeJour = objet(data.triadeJour);
        section("VOTRE QUESTION");
        if (theme.label) puceGras("Domaine :", texte(theme.label));
        if (data.question) puceGras("Question posée :", texte(data.question));
        if (data.dateConsultation) puceGras("Date de la consultation :", dateLongue(texte(data.dateConsultation)));
        doc.moveDown(0.4);

        section("VOTRE CIEL DE NAISSANCE");
        if (decanNaissance.plain) listeLisible(texte(decanNaissance.plain));
        doc.moveDown(0.4);

        section("LE CIEL DU JOUR");
        if (decanJour.nom) puceGras("Décan du jour :", `${texte(decanJour.no)} — ${texte(decanJour.nom)}`);
        if (triadeJour.plain) listeLisible(texte(triadeJour.plain));
        if (data.lune) puceGras("Lune du jour :", texte(data.lune));
        if (data.statut) puceGras("Statut du jour :", texte(data.statut));
        doc.moveDown(0.4);

        section("LA RÉPONSE");
        listeLisible(texte(data.verdictLabel));
        if (data.reponse) listeLisible(texte(data.reponse));
        doc.moveDown(0.4);

        jourPdf(data.jourRetour, "LE JOUR DE RETOUR");
        rituelPdf(data.rituel, "VOTRE RITE GARDIEN");
      }
    }

    if (consultation.system === "Oniromancie pharaonique") {
      const classe = objet(data.classe);
      const symbols = liste(data.symbols);
      const verdict = objet(data.verdict);
      const theme = objet(data.theme);
      section("LA CLASSE DU SONGE");
      if (classe.label) puceGras("Classe :", texte(classe.label));
      if (classe.origine) puceGras("Origine :", texte(classe.origine));
      if (classe.statut) puceGras("Statut :", texte(classe.statut));
      if (classe.traitement) puceGras("Traitement :", texte(classe.traitement));
      doc.moveDown(0.4);

      if (symbols.length) {
        section("LES SYMBOLES DU SONGE");
        for (const s of symbols) {
          const symbole = objet(s);
          const polarite = Number(symbole.polarity) > 0 ? "favorable" : Number(symbole.polarity) < 0 ? "défavorable" : "neutre";
          puceGras(
            `${texte(symbole.no)}. ${texte(symbole.label)} (${texte(symbole.family)}, ${texte(symbole.force)}, ${polarite}) :`,
            texte(symbole.action),
          );
        }
        doc.moveDown(0.4);
      }

      section("L'ORIENTATION DE LA LECTURE");
      if (data.orientation) puceGras("Orientation :", texte(data.orientation));
      if (data.indice != null) puceGras("Indice d'orientation :", texte(data.indice));
      if (data.favorables != null) {
        puceGras("Signes :", `${texte(data.favorables)} favorables · ${texte(data.defavorables)} défavorables · ${texte(data.neutres)} neutres`);
      }
      doc.moveDown(0.4);

      if (theme.label || data.question) {
        section("LA QUESTION POSÉE");
        if (theme.label) puceGras("Domaine :", texte(theme.label));
        if (data.question) puceGras("Question :", texte(data.question));
        doc.moveDown(0.4);
      }
      if (verdict.label) {
        section("LE VERDICT");
        puceGras(texte(verdict.label), texte(verdict.phrase));
        doc.moveDown(0.4);
      }
      if (data.dateSonge) {
        section("LE SONGE ANCIEN");
        puceGras("Date du songe :", dateLongue(texte(data.dateSonge)));
        if (data.suitesLabel) puceGras("Suites :", texte(data.suitesLabel));
        doc.moveDown(0.4);
      }
      if (data.reponse) {
        section("LA RÉPONSE AU SONGE");
        listeLisible(texte(data.reponse));
        doc.moveDown(0.4);
      }
      joursPdf(data.jours, "LES JOURS PESÉS");
      jourPdf(data.jourRecommande ?? data.jourRetour, "LE JOUR RECOMMANDÉ");
      ritesPdf(data.rites);
      rituelPdf(data.rituel, "LE RITE DU SONGE");
    }

    if (consultation.system === "Médicométrie") {
      const cas = liste(data.cases);
      const verdictGlobal = objet(data.verdictGlobal);
      const general = liste(data.general);
      if (cas.length) {
        section("LES CAS EXAMINÉS");
        for (const c of cas) {
          const casJson = objet(c);
          const verdict = objet(casJson.verdict);
          const kemit = casJson.kemit ? ` — ${texte(casJson.kemit)}` : "";
          puceGras(`${texte(casJson.label)}${kemit} :`, `${texte(verdict.key)} · ${texte(verdict.label)} — ${texte(verdict.conduite)}`);
        }
        doc.moveDown(0.4);
      }
      if (verdictGlobal.label) {
        section("LE VERDICT DOMINANT");
        puceGras(`${texte(verdictGlobal.key)} — ${texte(verdictGlobal.label)} :`, texte(verdictGlobal.formule));
        if (verdictGlobal.conduite) puceGras("Conduite :", texte(verdictGlobal.conduite));
        doc.moveDown(0.4);
      }
      if (general.length) {
        section("L'EXAMEN GÉNÉRAL");
        for (const g of general) {
          const item = objet(g);
          const kemit = item.kemit ? ` (${texte(item.kemit)})` : "";
          puce(`${texte(item.label)}${kemit}`);
        }
        doc.moveDown(0.4);
      }
      if (data.affections) {
        const affections = liste(data.affections);
        if (affections.length) {
          section("LES AFFECTIONS IDENTIFIÉES");
          for (const a of affections) puce(texte(a));
          doc.moveDown(0.4);
        }
      }
      if (Array.isArray(data.pharmacopee) && data.pharmacopee.length) {
        section("LA PHARMACOPÉE NATURELLE (ÉDUCATION MÉDICINALE)");
        for (const p of liste(data.pharmacopee)) {
          const plante = objet(p);
          const latin = plante.latin ? ` — ${texte(plante.latin)}` : "";
          puceGras(`${texte(plante.nom)}${latin} :`, texte(plante.retenir));
        }
        doc.moveDown(0.4);
      }
      if (data.saison) {
        const saison = objet(data.saison);
        section("LA SAISON DE LA CONSULTATION");
        puceGras("Saison :", texte(saison.label));
        if (saison.note) listeLisible(texte(saison.note));
        doc.moveDown(0.4);
      }
      ritesPdf(data.rites);
    }

    if (consultation.system === "Archimétrie") {
      const usage = texte(data.usage);
      const type = objet(data.type);
      const materiau = objet(data.materiau);
      const intention = objet(data.intention);
      if (usage === "construction") {
        section("L'ÉDIFICE PROJETÉ");
        puceGras("Forme :", texte(type.label));
        if (intention.label) puceGras("Intention :", texte(intention.label));
        if (materiau.label) puceGras("Matériau :", texte(materiau.label));
        const lumiere = objet(data.lumiere);
        if (lumiere.label) puceGras("Lumière demandée :", texte(lumiere.label));
        doc.moveDown(0.4);
        const cotes = liste(data.cotes);
        if (cotes.length) {
          section("LES COTES TRACÉES");
          for (const c of cotes) {
            const cote = objet(c);
            puceGras(`${texte(cote.label)} :`, `${texte(cote.moderne)} (${texte(cote.pharaonique)})`);
          }
          doc.moveDown(0.4);
        }
        if (data.volume) {
          const volume = objet(data.volume);
          section("LE VOLUME");
          puceGras("Volume :", `${texte(volume.moderne)} (${texte(volume.pharaonique)})`);
          doc.moveDown(0.4);
        }
        section("LES RÈGLES DU TRACÉ");
        if (data.masse) puceGras("Masse :", texte(data.masse));
        if (data.pente) puceGras("Pente :", texte(data.pente));
        if (data.assise) puceGras("Assise :", texte(data.assise));
        if (data.eclairement) puceGras("Éclairement :", texte(data.eclairement));
        doc.moveDown(0.4);
      } else if (usage === "calendrier") {
        const travaux = objet(data.travaux);
        const saisonVisee = objet(data.saisonVisee);
        const jourRecommande = objet(data.jourRecommande);
        section("LES TRAVAUX VISÉS");
        puceGras("Travaux :", texte(travaux.label));
        if (data.dateDebut) {
          puceGras("Dates visées :", `${dateLongue(texte(data.dateDebut))}${data.dateFin && data.dateFin !== data.dateDebut ? ` au ${dateLongue(texte(data.dateFin))}` : ""}`);
        }
        if (saisonVisee.label) puceGras("Saison :", texte(saisonVisee.label));
        doc.moveDown(0.4);
        section("LE VERDICT");
        listeLisible(texte(data.verdictLabel));
        doc.moveDown(0.4);
        joursPdf(data.jours, "LES JOURS PESÉS");
        jourPdf(jourRecommande, "LE JOUR RECOMMANDÉ");
        ritesPdf(data.rites);
        rituelPdf(data.rituel, "LE RITE DES TRAVAUX");
      } else if (usage === "existant") {
        section("L'ÉDIFICE EXAMINÉ");
        puceGras("Forme :", texte(type.label));
        if (materiau.label) puceGras("Matériau :", texte(materiau.label));
        doc.moveDown(0.4);
        const mesures = liste(data.mesures);
        if (mesures.length) {
          section("LES MESURES RELEVÉES");
          for (const m of mesures) {
            const mesure = objet(m);
            puceGras(`${texte(mesure.label)} :`, texte(mesure.texte));
          }
          doc.moveDown(0.4);
        }
        section("LE VERDICT DE L'EXAMEN");
        listeLisible(texte(data.verdictLabel));
        doc.moveDown(0.4);
        ritesPdf(data.rites);
        rituelPdf(data.rituel, "LE RITE DU PILIER DROIT");
      } else if (usage === "fondation") {
        section("LE RITE DE FONDATION");
        puceGras("Édifice à fonder :", texte(type.label));
        if (materiau.label) puceGras("Matériau :", texte(materiau.label));
        if (data.dateRite) puceGras("Jour du rite :", dateLongue(texte(data.dateRite)));
        doc.moveDown(0.4);
        const etapes = liste(data.etapes);
        if (etapes.length) {
          section("LES ÉTAPES DU RITE");
          for (const e of etapes) {
            const etape = objet(e);
            puceGras(`${texte(etape.label)} :`, texte(etape.texte));
          }
          doc.moveDown(0.4);
        }
        rituelPdf(data.rituel, "LE RITE DU TRAÇAGE JUSTE");
      }
    }
    };
    /* Une fiche du traitement, lue comme un formulaire professionnel :
       éléments retenus (rôle, quantité, raison), mode de composition pas à
       pas, mode de prise explicite, précautions. */
    const fichePdf = (fiche: MedFicheJson) => {
      doc.font("DejaVu-Bold").fontSize(10).fillColor(INK).text(
        `${fiche.code} — ${fiche.indication}`,
        { paragraphGap: 1 },
      );
      if (!patient) {
        doc.font("DejaVu").fontSize(8.5).fillColor(MUTED).text(
          `Source : ${fiche.source || "Non renseignée"}`,
          { paragraphGap: 2 },
        );
      }
      const elements = fiche.elements ?? [];
      if (elements.length) {
        doc.font("DejaVu-Bold").fontSize(9).fillColor(INK).text("Éléments retenus :", { paragraphGap: 1 });
        let groupeCourant = "";
        for (const el of elements) {
          if (el.groupe && el.groupe !== groupeCourant) {
            groupeCourant = el.groupe;
            doc.font("DejaVu-Bold").fontSize(9).fillColor(INK).text(`${el.groupe} :`, { indent: 8, paragraphGap: 1 });
          }
          doc.font("DejaVu-Bold").fontSize(9).fillColor(INK).text(
            `\u2022 ${el.nom} — ${el.role}${el.quantite ? `, ${el.quantite}` : ""} : `,
            { continued: true, width: 499, indent: 14 },
          );
          doc.font("DejaVu").fontSize(9).fillColor(INK).text(el.note, { width: 499 });
        }
      } else {
        doc.font("DejaVu").fontSize(9.5).fillColor(INK).text(`Composition : ${fiche.composition}`, {
          width: 499,
          paragraphGap: 1,
        });
      }
      if (fiche.modeComposition?.length) {
        doc.font("DejaVu-Bold").fontSize(9).fillColor(INK).text("Mode de composition :", { paragraphGap: 1 });
        fiche.modeComposition.forEach((pas, index) => {
          doc.font("DejaVu").fontSize(9).fillColor(INK).text(`${index + 1}. ${pas}`, {
            width: 499,
            indent: 14,
          });
        });
      }
      if (fiche.modePrise) {
        doc.font("DejaVu-Bold").fontSize(9).fillColor(INK).text("Mode de prise :", { paragraphGap: 1 });
        const prise = [
          fiche.modePrise.voie,
          fiche.modePrise.dose,
          fiche.modePrise.frequence,
          fiche.modePrise.moment,
        ]
          .filter(Boolean)
          .join(", ");
        doc.font("DejaVu").fontSize(9).fillColor(INK).text(`${prise}. Durée : ${fiche.modePrise.duree}.`, {
          width: 499,
          indent: 14,
          paragraphGap: 1,
        });
        if (fiche.modePrise.remarque) {
          doc.font("DejaVu").fontSize(9).fillColor(INK).text(`Remarque : ${fiche.modePrise.remarque}`, {
            width: 499,
            indent: 14,
          });
        }
      }
      if (fiche.precautions) {
        doc.font("DejaVu-Bold").fontSize(9).fillColor(INK).text("Précautions :", { continued: true, width: 499 });
        doc.font("DejaVu").fontSize(9).fillColor(INK).text(` ${fiche.precautions}`, { width: 499 });
      }
    };

    section("CLIENT");
    row("Nom", consultation.client_name ?? "");
    row("Référence client", consultation.client_code ?? "—");
    row("Âge", consultation.client_age ?? "");
    row("Genre", consultation.client_sex ?? "");
    row("Contact", consultation.client_contact ?? "");
    row("Localité", consultation.client_location ?? "");
    doc.moveDown(0.5);

    section("CONSULTATION");
    if (!patient) row("Référence", consultation.code);
    row("Date", formatDate(consultation.created_at));
    row("Domaine", domainLabel(consultation.module));
    row("Système", systemLabel(consultation.system));
    if (!patient) row("Cadre / référence", consultation.cadre ?? "");
    const question = [consultation.question_theme, consultation.question_detail].filter(Boolean).join(" — ");
    row("Question / intention", question);
    row("Signe / élément", consultation.sign ?? "");
    row("Orientation", consultation.signature ?? "");
    if (!patient) row("Source", consultation.source ?? "");
    doc.moveDown(0.5);

    section("SIGNES OBSERVÉS");
    const observation = [observationSummary(consultation.observation_type), consultation.observation_detail]
      .filter(Boolean)
      .join(" — ");
    doc.font("DejaVu").fontSize(9.5).fillColor(INK).text(observation || "Aucune observation renseignée.", {
      width: 499,
    });
    doc.moveDown(0.6);

    rubriques();

    const diagnostic = consultation.interpretation ?? "";
    const prescription = consultation.caveat ?? "";
    const conseil = consultation.conseil ?? "";
    const fichesArchivees = fichesDeResult(consultation.result);
    if (diagnostic) {
      section("DIAGNOSTIC");
      listeLisible(diagnostic);
      doc.moveDown(0.4);
    }
    if (prescription) {
      const fiches = fichesArchivees;
      if (fiches.length) {
        /* Prescription structurée : les fiches conservées se lisent fiche par
           fiche — éléments retenus, modes de composition et de prise. */
        section(patient ? "PRESCRIPTION — TRAITEMENT" : "PRESCRIPTION — FORMULES DU TRAITEMENT (ME-4)");
        for (const fiche of fiches) {
          fichePdf(fiche);
          doc.moveDown(0.3);
        }
        const { suite, rituel } = prescriptionSegmentee(prescription);
        if (suite) {
          section(patient ? "COMPLÉMENTS ET GESTES" : "SUITE DE LA PRESCRIPTION — COMPLÉMENTS, GESTES ET RÉSERVES");
          listeLisible(suite);
          doc.moveDown(0.4);
        }
        if (rituel) {
          section(patient ? "LE RITE" : "VOLET RITUEL (CHAPITRE 25)");
          listeLisible(rituel);
          doc.moveDown(0.4);
        }
      } else {
        section("PRESCRIPTION");
        listeLisible(prescription);
        doc.moveDown(0.4);
      }
    }
    if (conseil) {
      section("CONSEIL");
      listeLisible(conseil);
      if (consultation.source && !patient) {
        doc.font("DejaVu").fontSize(8.5).fillColor(MUTED).text(consultation.source, {
          paragraphGap: 6,
        });
      }
      doc.moveDown(0.4);
    }

    /* Repères techniques du livre (praticien seulement) : triplet du ciel et
       I(j), indice d'orientation I = (F − D)/T — conservés dans le résultat. */
    if (!patient) {
      try {
        const data = JSON.parse(consultation.result ?? "{}") as { repereTechnique?: string };
        if (data.repereTechnique) {
          section("REPÈRES TECHNIQUES (PRATICIEN)");
          doc.font("DejaVu").fontSize(9).fillColor(INK).text(data.repereTechnique, { width: 499 });
          doc.moveDown(0.5);
        }
      } catch {
        /* résultat non structuré */
      }
    }
    if (!patient) {
    section("CORRESPONDANCES DOCUMENTAIRES");
    if (matches.length) {
      for (const match of matches) {
        doc.font("DejaVu-Bold").fontSize(10).fillColor(INK).text(match.title, { paragraphGap: 2 });
        doc.font("DejaVu").fontSize(9.5).fillColor(INK).text(match.meaning, { width: 499 });
        doc.font("DejaVu").fontSize(8.5).fillColor(MUTED).text(
          `Source : ${match.source || "Non renseignée"} · Statut : ${statusLabel(match.status)}`,
          { paragraphGap: 6 },
        );
        doc.moveDown(0.2);
      }
    } else {
      doc.font("DejaVu").fontSize(9.5).fillColor(INK).text(
        "Aucune correspondance exacte trouvée dans le référentiel local au moment de la consultation.",
        { width: 499 },
      );
    }
    doc.moveDown(0.6);
    }

    /* Annexe professionnelle : la fiche-matière complète de chaque élément
       retenu dans les fiches prescrites — identification de la matière,
       description, principes connus, surveillance clinique, usage africain,
       marque pharaonique. À l'usage des praticiens de la médecine
       holistique africaine. */
    const matieresVues = new Map<string, MedMonographieJson>();
    for (const fiche of fichesArchivees) {
      for (const el of fiche.elements ?? []) {
        if (!el.monographie || matieresVues.has(el.key)) continue;
        matieresVues.set(el.key, monographieDeElement(el));
      }
    }
    if (!patient && matieresVues.size) {
      doc.addPage();
      section("ANNEXE — FICHES-MATIÈRES DES ÉLÉMENTS RETENUS");
      doc.font("DejaVu").fontSize(8.5).fillColor(MUTED).text(
        "À l'usage des Prêtres Guérisseurs Komians, Oracles Tradipraticiens Professionnels et praticiens de la médecine holistique africaine : identifier la matière, connaître ses principes, surveiller la cure.",
        { width: 499, paragraphGap: 4 },
      );
      const champ = (label: string, valeur: string) => {
        if (!valeur) return;
        doc.font("DejaVu-Bold").fontSize(8.5).fillColor(MUTED).text(`${label} : `, {
          continued: true,
          width: 499,
        });
        doc.font("DejaVu").fontSize(8.5).fillColor(INK).text(valeur, { width: 499 });
      };
      for (const mono of matieresVues.values()) {
        doc.font("DejaVu-Bold").fontSize(10.5).fillColor(INK).text(
          `${mono.nom}${mono.kemit ? ` (${mono.kemit})` : ""}${mono.latin ? ` — ${mono.latin}` : ""}${mono.pharaonique ? "  ·  marque pharaonique" : ""}`,
          { paragraphGap: 1 },
        );
        champ("Nature", mono.nature);
        champ("Identification de la matière", mono.pro?.identification ?? "");
        champ("Description complète", mono.description);
        if (mono.proprietes?.length) champ("Propriétés", mono.proprietes.join(" ; "));
        if (mono.pro?.principesActifs?.length) champ("Principes connus", mono.pro.principesActifs.join(" ; "));
        champ("Rôle dans les remèdes", mono.roleTypique);
        champ("Préparation de l'ingrédient", mono.preparation);
        champ("Conservation", mono.conservation);
        champ("Surveillance clinique", mono.pro?.surveillance ?? "");
        champ("Précautions", mono.precautions);
        champ("Usage traditionnel africain (hors marque pharaonique)", mono.pro?.usageAfricain ?? "");
        champ("Attestation pharaonique", mono.pharaonique ? mono.attestation : "");
        doc.moveDown(0.35);
      }
    }

    doc.fontSize(8).fillColor(MUTED).text(
      "Document généré par ORACLEK — Maison de Vie IKNA · kamite.komain@gmail.com",
      48,
      790,
      { width: 499, align: "center" },
    );
    doc.end();
  });
}
