import Papa from "papaparse";
import { db } from "./db";
import { MODULES, STATUSES } from "./constants";
import { nowIso } from "./utils";

export type KnowledgeRow = {
  id: number;
  module: string;
  system: string;
  key: string;
  title: string;
  meaning: string;
  source: string | null;
  status: string;
  created_at: string;
};

export function listKnowledge(search = ""): KnowledgeRow[] {
  const q = search.trim();
  if (!q) {
    return db.prepare("SELECT * FROM knowledge ORDER BY module, system, key").all() as KnowledgeRow[];
  }
  const like = `%${q}%`;
  return db
    .prepare(
      `SELECT * FROM knowledge
       WHERE key LIKE ? OR title LIKE ? OR system LIKE ? OR source LIKE ?
       ORDER BY module, system, key`,
    )
    .all(like, like, like, like) as KnowledgeRow[];
}

export function getKnowledge(id: number): KnowledgeRow | null {
  return db.prepare("SELECT * FROM knowledge WHERE id=?").get(id) as KnowledgeRow | undefined ?? null;
}

export function countSigns(): number {
  return (db.prepare("SELECT COUNT(*) AS n FROM signs").get() as { n: number }).n;
}

export function countKnowledge(): number {
  return (db.prepare("SELECT COUNT(*) AS n FROM knowledge").get() as { n: number }).n;
}

export function upsertKnowledge(input: {
  id?: number;
  module: string;
  system: string;
  key: string;
  title: string;
  meaning: string;
  source: string;
  status: string;
}): void {
  if (input.id) {
    db.prepare(
      `UPDATE knowledge SET module=?, system=?, key=?, title=?, meaning=?, source=?, status=?
       WHERE id=?`,
    ).run(
      input.module,
      input.system,
      input.key,
      input.title,
      input.meaning,
      input.source,
      input.status,
      input.id,
    );
    return;
  }
  db.prepare(
    `INSERT INTO knowledge(module, system, key, title, meaning, source, status, created_at)
     VALUES(?,?,?,?,?,?,?,?)
     ON CONFLICT(module, system, key)
     DO UPDATE SET title=excluded.title, meaning=excluded.meaning, source=excluded.source, status=excluded.status`,
  ).run(
    input.module,
    input.system,
    input.key,
    input.title,
    input.meaning,
    input.source,
    input.status,
    nowIso(),
  );
}

export function deleteKnowledge(id: number): void {
  db.prepare("DELETE FROM knowledge WHERE id=?").run(id);
}

export function sourceSuggestions(): string[] {
  const rows = db
    .prepare("SELECT DISTINCT source FROM knowledge WHERE source IS NOT NULL AND source!='' ORDER BY source")
    .all() as { source: string }[];
  const base = ["Abimbola 1997", "Bascom 1966", "Bascom 1980", "UNESCO 2008"];
  return Array.from(new Set([...rows.map((row) => row.source), ...base])).sort();
}

export function signOptions(system: string): string[] {
  const signs = db
    .prepare("SELECT name FROM signs WHERE system=? ORDER BY name")
    .all(system) as { name: string }[];
  const keys = db
    .prepare("SELECT DISTINCT key FROM knowledge WHERE system=? ORDER BY key")
    .all(system) as { key: string }[];
  return Array.from(new Set([...signs.map((row) => row.name), ...keys.map((row) => row.key)]));
}

export function keySuggestions(): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const [module, value] of Object.entries(MODULES)) {
    for (const system of value.systems) {
      result[`${module}::${system}`] = signOptions(system);
    }
  }
  return result;
}

export function importKnowledge(csvText: string): number {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.replace(/^\uFEFF/, "").trim(),
  });
  const required = ["module", "system_name", "key_text", "title", "meaning", "source", "status"];
  const fields = parsed.meta.fields ?? [];
  if (!required.every((field) => fields.includes(field))) {
    throw new Error("Colonnes requises : " + required.join(", "));
  }
  let count = 0;
  const insert = db.prepare(
    `INSERT INTO knowledge(module, system, key, title, meaning, source, status, created_at)
     VALUES(?,?,?,?,?,?,?,?)
     ON CONFLICT(module, system, key)
     DO UPDATE SET title=excluded.title, meaning=excluded.meaning, source=excluded.source, status=excluded.status`,
  );
  const tx = db.transaction(() => {
    for (const row of parsed.data) {
      const module = (row.module || "").trim();
      const system = (row.system_name || "").trim();
      const key = (row.key_text || "").trim();
      const title = (row.title || "").trim();
      const meaning = (row.meaning || "").trim();
      const source = (row.source || "").trim();
      const status = (row.status || "").trim();
      if (!module || !system || !key || !title || !meaning || !source || !status) {
        throw new Error("Chaque ligne doit renseigner toutes les colonnes, y compris la source.");
      }
      const known = Object.entries(MODULES).some(
        ([key, value]) => key === module && (value.systems as readonly string[]).includes(system),
      );
      if (!known) {
        throw new Error(`Famille ou système non reconnu : ${module} / ${system}`);
      }
      if (!STATUSES.includes(status)) throw new Error(`Statut non reconnu : ${status}`);
      insert.run(module, system, key, title, meaning, source, status, nowIso());
      count += 1;
    }
  });
  tx();
  return count;
}

export function templateCsv(): string {
  const lines = ["module,system_name,key_text,title,meaning,source,status"];
  for (const [module, value] of Object.entries(MODULES)) {
    for (const system of value.systems) {
      lines.push(
        `${module},${system},EXEMPLE,Exemple à remplacer,Contenu documentaire à renseigner.,Source bibliographique à renseigner,à vérifier`,
      );
    }
  }
  return lines.join("\n") + "\n";
}
