import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

const globalForDb = globalThis as unknown as {
  oraclekDb?: Database.Database;
  oraclekDataDir?: string;
};

function resolveDataDir(): string {
  if (globalForDb.oraclekDataDir) return globalForDb.oraclekDataDir;
  const base = process.env.DATA_DIR || path.join(process.cwd(), "data");
  const dir = path.join(base, "oraclek");
  fs.mkdirSync(dir, { recursive: true });
  globalForDb.oraclekDataDir = dir;
  return dir;
}

export const dataDir = resolveDataDir();
export const uploadsDir = path.join(dataDir, "uploads");
export const reportsDir = path.join(dataDir, "reports");
fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(reportsDir, { recursive: true });

function createDb(): Database.Database {
  const database = new Database(path.join(dataDir, "oraclek.db"));
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS users(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'oracle',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS clients(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      age_range TEXT,
      sex TEXT,
      contact TEXT,
      location TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS consultations(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      module TEXT NOT NULL,
      system TEXT NOT NULL,
      cadre TEXT,
      client_id INTEGER REFERENCES clients(id),
      question_theme TEXT,
      question_detail TEXT,
      observation_type TEXT,
      observation_detail TEXT,
      sign TEXT,
      signature TEXT,
      interpretation TEXT,
      source TEXT,
      caveat TEXT,
      conseil TEXT,
      image_path TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS signs(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module TEXT NOT NULL,
      system TEXT NOT NULL,
      name TEXT NOT NULL,
      source TEXT,
      status TEXT,
      UNIQUE(system, name)
    );
    CREATE TABLE IF NOT EXISTS knowledge(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module TEXT NOT NULL,
      system TEXT NOT NULL,
      key TEXT NOT NULL,
      title TEXT NOT NULL,
      meaning TEXT NOT NULL,
      source TEXT,
      status TEXT NOT NULL DEFAULT 'à vérifier',
      created_at TEXT NOT NULL,
      UNIQUE(module, system, key)
    );
    CREATE TABLE IF NOT EXISTS appointments(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      client_id INTEGER REFERENCES clients(id),
      scheduled_at TEXT NOT NULL,
      system TEXT NOT NULL,
      oracle_name TEXT,
      modality TEXT NOT NULL DEFAULT 'video',
      meeting_url TEXT,
      consent INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'planifié',
      duration_minutes INTEGER NOT NULL DEFAULT 30,
      timezone TEXT NOT NULL DEFAULT 'Africa/Abidjan',
      invite_token_hash TEXT,
      password_salt TEXT,
      password_hash TEXT,
      max_participants INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT,
      confirmed_at TEXT,
      cancelled_reason TEXT
    );
    CREATE TABLE IF NOT EXISTS appointment_history(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_id INTEGER NOT NULL REFERENCES appointments(id),
      action TEXT NOT NULL,
      old_values TEXT,
      new_values TEXT,
      reason TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS participants(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_id INTEGER NOT NULL REFERENCES appointments(id),
      participant_key TEXT NOT NULL,
      joined_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      left_at TEXT,
      UNIQUE(appointment_id, participant_key)
    );
    CREATE TABLE IF NOT EXISTS settings(
      key TEXT PRIMARY KEY,
      value TEXT
    );
    CREATE TABLE IF NOT EXISTS formation_progress(
      exercice INTEGER PRIMARY KEY,
      date TEXT NOT NULL
    );
  `);
  // Migration : deux types de compte — administrateur et oracle. Les comptes
  // existants reçoivent le rôle « oracle », sauf le plus ancien qui devient
  // administrateur afin qu'un référent puisse gérer les comptes.
  const userColumns = database.prepare("PRAGMA table_info(users)").all() as { name: string }[];
  if (!userColumns.some((column) => column.name === "role")) {
    database.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'oracle'");
    database.exec(
      "UPDATE users SET role='administrateur' WHERE id=(SELECT MIN(id) FROM users)",
    );
  }
  const adminCount = (
    database.prepare("SELECT COUNT(*) AS n FROM users WHERE role='administrateur'").get() as {
      n: number;
    }
  ).n;
  if (adminCount === 0) {
    database.exec(
      "UPDATE users SET role='administrateur' WHERE id=(SELECT MIN(id) FROM users)",
    );
  }
  // Migration : la colonne « conseil » distingue le conseil du diagnostic et de la prescription.
  const columns = database.prepare("PRAGMA table_info(consultations)").all() as { name: string }[];
  if (!columns.some((column) => column.name === "conseil")) {
    database.exec("ALTER TABLE consultations ADD COLUMN conseil TEXT");
  }
  // Migration : la lecture structurée (fiches de prescription, monographies) se
  // conserve avec la consultation — la prescription archivée se relit fiche par
  // fiche, avec les modes de composition et de prise, pas en texte plat seul.
  if (!columns.some((column) => column.name === "result")) {
    database.exec("ALTER TABLE consultations ADD COLUMN result TEXT");
  }
  // Migration : naissance consignée sur la fiche client (date obligatoire, heure facultative).
  const clientColumns = database.prepare("PRAGMA table_info(clients)").all() as { name: string }[];
  if (!clientColumns.some((column) => column.name === "birth_date")) {
    database.exec("ALTER TABLE clients ADD COLUMN birth_date TEXT");
  }
  if (!clientColumns.some((column) => column.name === "birth_time")) {
    database.exec("ALTER TABLE clients ADD COLUMN birth_time TEXT");
  }
  return database;
}

export const db = globalForDb.oraclekDb ?? createDb();
if (process.env.NODE_ENV !== "production") globalForDb.oraclekDb = db;

seedDatabase(db);

export type ClientRow = {
  id: number;
  code: string;
  name: string;
  age_range: string | null;
  sex: string | null;
  contact: string | null;
  location: string | null;
  notes: string | null;
  birth_date: string | null;
  birth_time: string | null;
  created_at: string;
};

export type ConsultationRow = {
  id: number;
  code: string;
  module: string;
  system: string;
  cadre: string | null;
  client_id: number | null;
  question_theme: string | null;
  question_detail: string | null;
  observation_type: string | null;
  observation_detail: string | null;
  sign: string | null;
  signature: string | null;
  interpretation: string | null;
  source: string | null;
  caveat: string | null;
  conseil: string | null;
  /** Lecture structurée conservée (JSON — fiches, monographies, verdicts). */
  result: string | null;
  image_path: string | null;
  status: "draft" | "saved";
  created_at: string;
};

export type AppointmentRow = {
  id: number;
  code: string;
  client_id: number | null;
  scheduled_at: string;
  system: string;
  oracle_name: string | null;
  modality: string;
  meeting_url: string | null;
  consent: number;
  notes: string | null;
  status: string;
  duration_minutes: number;
  timezone: string;
  invite_token_hash: string | null;
  password_salt: string | null;
  password_hash: string | null;
  max_participants: number;
  created_at: string;
  updated_at: string | null;
  confirmed_at: string | null;
  cancelled_reason: string | null;
};
