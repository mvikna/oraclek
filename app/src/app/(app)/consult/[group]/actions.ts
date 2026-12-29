"use server";

import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CONSULT_GROUPS, isConsultGroup, isKnownModule } from "@/lib/constants";
import { consultationSchema, zodError } from "@/lib/validation";
import {
  createDraft,
  saveDraft,
  type Analysis,
  type ConsultationInput,
} from "@/lib/consultation";
import { uploadsDir } from "@/lib/db";
import { randomHex } from "@/lib/utils";
import { ensureAutoConsultationClient } from "@/lib/clients";
import { CADRE_AUTO_CONSULTATION } from "@/lib/maison-de-vie";

export type AnalyzeState = {
  error?: string;
  consultationId?: number;
  analysis?: Analysis;
  input?: ConsultationInput;
};

export async function analyzeConsultationAction(formData: FormData): Promise<AnalyzeState> {
  const module = String(formData.get("module") ?? "");
  if (!isKnownModule(module)) return { error: "Famille de consultation inconnue." };
  const groupKey = String(formData.get("group") ?? "");
  if (!isConsultGroup(groupKey)) return { error: "Groupe de consultation inconnu." };
  const group = CONSULT_GROUPS[groupKey];
  if (group.module !== module) return { error: "Groupe et famille incohérents." };
  const system = String(formData.get("system") ?? "");
  if (!(group.systems as readonly string[]).includes(system)) {
    return { error: "Ce système ne correspond pas au groupe choisi." };
  }
  const dreamMotifs = formData.getAll("dreamMotif").map((value) => String(value));
  /* Parcours Auto-Consultation public : le cadre est posé par le serveur et la
     consultation est rattachée à la fiche technique, jamais à un client. */
  const autoConsultation =
    String(formData.get("autoConsultation") ?? formData.get("autoConseil") ?? "") === "1";
  if (autoConsultation && String(formData.get("archiUsage") ?? "") === "fondation") {
    return { error: "L'Auto-Consultation se limite au diagnostic : le rite de fondation n'y est pas conduit." };
  }
  const raw = {
    module,
    system,
    cadre: autoConsultation ? CADRE_AUTO_CONSULTATION : String(formData.get("cadre") ?? ""),
    clientId: autoConsultation ? ensureAutoConsultationClient() : Number(formData.get("clientId") ?? 0),
    questionTheme: String(formData.get("questionTheme") ?? ""),
    questionDetail: String(formData.get("questionDetail") ?? ""),
    // Cases à cocher du champ « Observation » : plusieurs valeurs, stockées séparées par des virgules.
    observationType: formData.getAll("observation").map((value) => String(value)).join(", "),
    observationDetail: String(formData.get("observationDetail") ?? ""),
    birthDate: String(formData.get("birthDate") ?? ""),
    stelloUsage: String(formData.get("stelloUsage") ?? "chemin") as "chemin" | "conseil" | "evenement" | "question",
    stelloActivite: String(formData.get("stelloActivite") ?? ""),
    stelloDateDebut: String(formData.get("stelloDateDebut") ?? ""),
    stelloDateFin: String(formData.get("stelloDateFin") ?? ""),
    stelloDeroulement: String(formData.get("stelloDeroulement") ?? "inconnu") as "bon" | "contrarie" | "mixte" | "inconnu",
    stelloQuestionTheme: String(formData.get("stelloQuestionTheme") ?? ""),
    dreamMotifs,
    dreamSymbols: formData.getAll("dreamSymbol").map((value) => String(value)),
    dreamClass: String(formData.get("dreamClass") ?? "message"),
    dreamCharge: String(formData.get("dreamCharge") ?? ""),
    oniroUsage: String(formData.get("oniroUsage") ?? "lecture") as "lecture" | "ancien" | "action" | "question",
    oniroSuites: String(formData.get("oniroSuites") ?? "inconnu") as "conforme" | "contrarie" | "mixte" | "inconnu",
    oniroActivite: String(formData.get("oniroActivite") ?? ""),
    oniroDateDebut: String(formData.get("oniroDateDebut") ?? ""),
    oniroDateFin: String(formData.get("oniroDateFin") ?? ""),
    oniroTheme: String(formData.get("oniroTheme") ?? ""),
    celestialEvent: String(formData.get("celestialEvent") ?? "aucun"),
    birthTime: String(formData.get("birthTime") ?? ""),
    medUsage: String(formData.get("medUsage") ?? "examen") as "examen" | "passe" | "prevention" | "suivi",
    medDateDebut: String(formData.get("medDateDebut") ?? ""),
    medDateFin: String(formData.get("medDateFin") ?? ""),
    medSuites: String(formData.get("medSuites") ?? "inconnu") as "guerie" | "trainee" | "revenue" | "inconnu",
    medConforme: String(formData.get("medConforme") ?? "oui") as "oui" | "partiel" | "non",
    medEffets: String(formData.get("medEffets") ?? "stable") as "amelioration" | "stable" | "aggravation",
    medCases: formData.getAll("medCase").map((value) => String(value)),
    medExams: formData.getAll("medExam").map((value) => String(value)),
    medGravity: formData.getAll("medGravity").map((value) => String(value)),
    medGeneral: formData.getAll("medGeneral").map((value) => String(value)),
    medSaison: String(formData.get("medSaison") ?? ""),
    medPosologie: String(formData.get("medPosologie") ?? "adulte"),
    archiUsage: String(formData.get("archiUsage") ?? "construction") as "construction" | "calendrier" | "existant" | "fondation",
    archiTravaux: String(formData.get("archiTravaux") ?? ""),
    archiDateDebut: String(formData.get("archiDateDebut") ?? ""),
    archiDateFin: String(formData.get("archiDateFin") ?? ""),
    archiType: String(formData.get("archiType") ?? "pyramide"),
    archiIntention: String(formData.get("archiIntention") ?? ""),
    archiLumiere: String(formData.get("archiLumiere") ?? ""),
    archiEtat: String(formData.get("archiEtat") ?? ""),
    archiBase: String(formData.get("archiBase") ?? ""),
    archiHauteur: String(formData.get("archiHauteur") ?? ""),
    archiTop: String(formData.get("archiTop") ?? ""),
    archiLongueur: String(formData.get("archiLongueur") ?? ""),
    archiLargeur: String(formData.get("archiLargeur") ?? ""),
    archiEpaisseur: String(formData.get("archiEpaisseur") ?? ""),
    archiMateriau: String(formData.get("archiMateriau") ?? "calcaire"),
  };
  const parsed = consultationSchema.safeParse(raw);
  if (!parsed.success) return { error: zodError(parsed.error) };

  let imagePath: string | null = null;
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) return { error: "Photographie au format PNG, JPEG ou WebP uniquement." };
    if (file.size > 8 * 1024 * 1024) return { error: "La photographie ne doit pas dépasser 8 Mo." };
    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const filename = `${Date.now()}-${randomHex(10)}.${extension}`;
    fs.writeFileSync(path.join(uploadsDir, filename), Buffer.from(await file.arrayBuffer()));
    imagePath = `uploads/${filename}`;
  }

  try {
    const result = createDraft(parsed.data, imagePath);
    return {
      consultationId: result.consultationId,
      analysis: result.analysis,
      input: result.input,
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "L'analyse n'a pas pu être réalisée." };
  }
}

export async function saveConsultationAction(id: number): Promise<void> {
  saveDraft(id);
  revalidatePath("/history");
  revalidatePath("/");
  redirect(`/consultations/${id}`);
}
