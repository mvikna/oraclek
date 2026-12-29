import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères."),
  ageRange: z.string().trim().min(1),
  sex: z.string().trim(),
  contact: z.string().trim(),
  location: z.string().trim(),
  notes: z.string().trim(),
  birthDate: z
    .string()
    .trim()
    .min(1, "La date de naissance est obligatoire : consignez le jour, le mois et l'année.")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La date de naissance doit être complète (jour, mois et année)."),
  birthTime: z.string().trim().optional().default(""),
});

export const consultationSchema = z
  .object({
    module: z.enum(["astromancie", "oniromancie", "medicometrie", "archimetrie"]),
    system: z.string().trim().min(1, "Choisissez un système."),
    cadre: z.string().trim().min(1, "Choisissez un cadre de consultation."),
    clientId: z.coerce.number().int().positive("Choisissez un client enregistré."),
    questionTheme: z.string().trim(),
    questionDetail: z.string().trim().optional().default(""),
    observationType: z.string().trim(),
    observationDetail: z.string().trim().optional().default(""),
    birthDate: z.string().trim().optional().default(""),
    stelloUsage: z.enum(["chemin", "conseil", "evenement", "question"]).optional().default("chemin"),
    stelloActivite: z.string().trim().optional().default(""),
    stelloDateDebut: z.string().trim().optional().default(""),
    stelloDateFin: z.string().trim().optional().default(""),
    stelloDeroulement: z.enum(["bon", "contrarie", "mixte", "inconnu"]).optional().default("inconnu"),
    stelloQuestionTheme: z.string().trim().optional().default(""),
    dreamMotifs: z.array(z.string()).optional().default([]),
    dreamSymbols: z.array(z.string()).optional().default([]),
    dreamClass: z.string().trim().optional().default("message"),
    dreamCharge: z.string().trim().optional().default(""),
    oniroUsage: z.enum(["lecture", "ancien", "action", "question"]).optional().default("lecture"),
    oniroSuites: z.enum(["conforme", "contrarie", "mixte", "inconnu"]).optional().default("inconnu"),
    oniroActivite: z.string().trim().optional().default(""),
    oniroDateDebut: z.string().trim().optional().default(""),
    oniroDateFin: z.string().trim().optional().default(""),
    oniroTheme: z.string().trim().optional().default(""),
    celestialEvent: z.string().trim().optional().default("aucun"),
    birthTime: z.string().trim().optional().default(""),
    medUsage: z.enum(["examen", "passe", "prevention", "suivi"]).optional().default("examen"),
    medDateDebut: z.string().trim().optional().default(""),
    medDateFin: z.string().trim().optional().default(""),
    medSuites: z.enum(["guerie", "trainee", "revenue", "inconnu"]).optional().default("inconnu"),
    medConforme: z.enum(["oui", "partiel", "non"]).optional().default("oui"),
    medEffets: z.enum(["amelioration", "stable", "aggravation"]).optional().default("stable"),
    archiUsage: z.enum(["construction", "calendrier", "existant", "fondation"]).optional().default("construction"),
    archiTravaux: z.string().trim().optional().default(""),
    archiDateDebut: z.string().trim().optional().default(""),
    archiDateFin: z.string().trim().optional().default(""),
    medCases: z.array(z.string()).optional().default([]),
    medExams: z.array(z.string()).optional().default([]),
    medGravity: z.array(z.string()).optional().default([]),
    medGeneral: z.array(z.string()).optional().default([]),
    medSaison: z.string().trim().optional().default(""),
    medPosologie: z.string().trim().optional().default("adulte"),
    archiType: z.string().trim().optional().default("pyramide"),
    archiIntention: z.string().trim().optional().default(""),
    archiLumiere: z.string().trim().optional().default(""),
    archiEtat: z.string().trim().optional().default(""),
    /* Édifice debout : les mesures relevées sur site, en unités actuelles (m). */
    archiBase: z.string().trim().optional().default(""),
    archiHauteur: z.string().trim().optional().default(""),
    archiTop: z.string().trim().optional().default(""),
    archiLongueur: z.string().trim().optional().default(""),
    archiLargeur: z.string().trim().optional().default(""),
    archiEpaisseur: z.string().trim().optional().default(""),
    archiMateriau: z.string().trim().optional().default("calcaire"),
  })
  .superRefine((value, ctx) => {
    if (value.system === "Astralité pharaonique") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value.birthDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["birthDate"],
          message: "Renseignez la date de naissance (jour, mois et année).",
        });
      }
      if (value.stelloUsage === "conseil" || value.stelloUsage === "evenement") {
        if (value.stelloUsage === "conseil" && !value.stelloActivite) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["stelloActivite"],
            message: "Dites quelle action ou activité vous envisagez.",
          });
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value.stelloDateDebut)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["stelloDateDebut"],
            message:
              value.stelloUsage === "evenement"
                ? "Renseignez la date de l'événement passé (jour, mois et année)."
                : "Renseignez la date visée (jour, mois et année).",
          });
        }
        if (value.stelloDateFin && !/^\d{4}-\d{2}-\d{2}$/.test(value.stelloDateFin)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["stelloDateFin"],
            message: "La fin de la plage de dates n'est pas valide.",
          });
        }
        const fin = value.stelloDateFin || value.stelloDateDebut;
        if (
          /^\d{4}-\d{2}-\d{2}$/.test(value.stelloDateDebut) &&
          /^\d{4}-\d{2}-\d{2}$/.test(fin) &&
          fin < value.stelloDateDebut
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["stelloDateFin"],
            message: "La fin de la plage doit être postérieure ou égale au premier jour visé.",
          });
        }
        if (
          /^\d{4}-\d{2}-\d{2}$/.test(value.stelloDateDebut) &&
          /^\d{4}-\d{2}-\d{2}$/.test(fin)
        ) {
          const duree = Math.round(
            (Date.parse(`${fin}T00:00:00Z`) - Date.parse(`${value.stelloDateDebut}T00:00:00Z`)) / 86400000,
          );
          if (duree > 60) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["stelloDateFin"],
              message: "La plage de dates visées ne peut pas dépasser 60 jours : resserrez la plage.",
            });
          }
        }
        /* Un événement consulté doit être révolu : pour l'avenir, le conseil
           d'action est l'usage dédié. */
        if (
          value.stelloUsage === "evenement" &&
          /^\d{4}-\d{2}-\d{2}$/.test(value.stelloDateDebut)
        ) {
          const aujourdHui = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Abidjan" }).format(new Date());
          if (value.stelloDateDebut > aujourdHui) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["stelloDateDebut"],
              message: "L'événement doit être passé : pour une action à venir, choisissez le conseil d'action.",
            });
          }
        }
      }
      /* Consultation divinatoire générale : le domaine de la question est requis. */
      if (value.stelloUsage === "question" && !value.stelloQuestionTheme) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["stelloQuestionTheme"],
          message: "Choisissez le domaine de votre question.",
        });
      }
    }
    if (
      value.system === "Oniromancie pharaonique" &&
      value.dreamMotifs.length < 1 &&
      value.dreamSymbols.length < 1
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["dreamSymbols"],
        message: "Cochez au moins un symbole observé dans le rêve.",
      });
    }
    /* Les quatre objectifs de l'Onirométrie ont chacun leurs champs propres. */
    if (value.system === "Oniromancie pharaonique" && value.dreamSymbols.length > 0) {
      if (value.oniroUsage === "action") {
        if (!value.oniroActivite) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["oniroActivite"],
            message: "Dites quelle action le songe doit présager.",
          });
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value.oniroDateDebut)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["oniroDateDebut"],
            message: "Renseignez la date visée de l'action (jour, mois et année).",
          });
        }
        const oniroFin = value.oniroDateFin || value.oniroDateDebut;
        if (
          /^\d{4}-\d{2}-\d{2}$/.test(value.oniroDateDebut) &&
          /^\d{4}-\d{2}-\d{2}$/.test(oniroFin)
        ) {
          if (oniroFin < value.oniroDateDebut) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["oniroDateFin"],
              message: "La fin de la plage doit être postérieure ou égale au premier jour visé.",
            });
          } else if (
            Math.round(
              (Date.parse(`${oniroFin}T00:00:00Z`) - Date.parse(`${value.oniroDateDebut}T00:00:00Z`)) / 86400000,
            ) > 60
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["oniroDateFin"],
              message: "La plage de dates visées ne peut pas dépasser 60 jours : resserrez la plage.",
            });
          }
        }
      }
      if (value.oniroUsage === "question" && !value.oniroTheme) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["oniroTheme"],
          message: "Choisissez le domaine de la question posée au songe.",
        });
      }
      if (value.oniroUsage === "ancien") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value.birthDate)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["birthDate"],
            message: "Renseignez la date du songe ancien (jour, mois et année).",
          });
        } else {
          const aujourdHui = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Abidjan" }).format(new Date());
          if (value.birthDate > aujourdHui) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["birthDate"],
              message: "Un songe ancien est déjà fait : la date du songe doit être passée.",
            });
          }
        }
      }
    }
    if (value.system === "Médicométrie") {
      /* La prévention n'examine aucun signe et ne pose aucun diagnostic :
         elle demande la saison. Les trois autres objectifs lisent la table
         des cas et l'examen adapté. */
      if (value.medUsage === "prevention") {
        if (!value.medSaison) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["medSaison"],
            message: "Choisissez la saison de la consultation préventive.",
          });
        }
      } else {
        if (value.medCases.length < 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["medCases"],
            message: "Cochez au moins un cas dans la table des cas.",
          });
        }
        if (value.medExams.length < 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["medExams"],
            message: "Consignez au moins un signe de l'examen adapté avant de rendre le conseil.",
          });
        }
        if (value.medUsage === "passe") {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(value.medDateDebut)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["medDateDebut"],
              message: "Renseignez la période de la maladie passée (jour, mois et année).",
            });
          } else {
            const aujourdHui = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Abidjan" }).format(new Date());
            if (value.medDateDebut > aujourdHui) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["medDateDebut"],
                message: "Une maladie révolue est déjà passée : la période doit être antérieure à aujourd'hui.",
              });
            }
          }
          if (value.medDateFin && !/^\d{4}-\d{2}-\d{2}$/.test(value.medDateFin)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["medDateFin"],
              message: "La fin de la période n'est pas valide.",
            });
          }
        }
      }
    }
    if (value.system === "Archimétrie") {
      if (value.archiUsage === "calendrier") {
        if (!value.archiTravaux) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["archiTravaux"],
            message: "Dites quels travaux vous envisagez.",
          });
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value.archiDateDebut)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["archiDateDebut"],
            message: "Renseignez la date visée des travaux (jour, mois et année).",
          });
        }
        const archiFin = value.archiDateFin || value.archiDateDebut;
        if (
          /^\d{4}-\d{2}-\d{2}$/.test(value.archiDateDebut) &&
          /^\d{4}-\d{2}-\d{2}$/.test(archiFin)
        ) {
          if (archiFin < value.archiDateDebut) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["archiDateFin"],
              message: "La fin de la plage doit être postérieure ou égale au premier jour visé.",
            });
          } else if (
            Math.round(
              (Date.parse(`${archiFin}T00:00:00Z`) - Date.parse(`${value.archiDateDebut}T00:00:00Z`)) / 86400000,
            ) > 60
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["archiDateFin"],
              message: "La plage de dates visées ne peut pas dépasser 60 jours : resserrez la plage.",
            });
          }
        }
      }
      /* Un édifice debout se juge sur ses mesures relevées (en mètres) et
         l'état observé : base et hauteur, au minimum. */
      if (value.archiUsage === "existant") {
        for (const champ of ["archiBase", "archiHauteur"] as const) {
          const brut = value[champ];
          if (!brut || !Number.isFinite(Number(brut)) || Number(brut) <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: [champ],
              message: "Renseignez les mesures relevées de l'édifice en mètres (base et hauteur au minimum).",
            });
          }
        }
      }
    }
  });

export const knowledgeSchema = z.object({
  id: z.coerce.number().int().optional(),
  module: z.enum(["astromancie", "oniromancie", "medicometrie", "archimetrie"]),
  system: z.string().trim().min(1),
  key: z.string().trim().min(1, "La clé est obligatoire."),
  title: z.string().trim().min(1, "Le titre est obligatoire."),
  meaning: z.string().trim().min(1, "L'interprétation documentée est obligatoire."),
  source: z.string().trim().min(1, "La source est obligatoire."),
  status: z.enum(["à vérifier", "documenté", "validé", "contesté"]),
});

export const appointmentSchema = z.object({
  clientId: z.coerce.number().int().positive("Choisissez un client enregistré."),
  scheduledAt: z.string().trim().min(1, "La date est obligatoire."),
  system: z.string().trim().min(1),
  oracleName: z.string().trim(),
  modality: z.enum(["video", "audio"]),
  durationMinutes: z.coerce.number().int(),
  maxParticipants: z.coerce.number().int().min(1).max(50),
  notes: z.string().trim(),
  consent: z.boolean(),
});

export const loginSchema = z.object({
  username: z.string().trim().min(3),
  password: z.string().trim().min(12, "Le mot de passe doit contenir au moins 12 caractères."),
  role: z.enum(["administrateur", "oracle"]).optional(),
});

export const userAccountSchema = z
  .object({
    username: z.string().trim().min(3, "L'identifiant doit contenir au moins 3 caractères."),
    role: z.enum(["administrateur", "oracle"]),
    password: z.string().trim().min(12, "Le mot de passe doit contenir au moins 12 caractères."),
    confirm: z.string().trim(),
  })
  .refine((value) => value.password === value.confirm, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirm"],
  });

export const userPasswordSchema = z
  .object({
    userId: z.coerce.number().int().positive(),
    password: z.string().trim().min(12, "Le mot de passe doit contenir au moins 12 caractères."),
    confirm: z.string().trim(),
  })
  .refine((value) => value.password === value.confirm, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirm"],
  });

export const setupSchema = z
  .object({
    username: z.string().trim().min(3),
    password: z.string().trim().min(12, "Le mot de passe doit contenir au moins 12 caractères."),
    confirm: z.string().trim(),
  })
  .refine((value) => value.password === value.confirm, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirm"],
  });

export function zodError(result: z.ZodError): string {
  return result.issues.map((issue) => issue.message).join(" ");
}
