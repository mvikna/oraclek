import AdmZip from "adm-zip";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { dataDir, db, reportsDir, uploadsDir } from "./db";

export function createBackup(): Buffer {
  db.pragma("wal_checkpoint(TRUNCATE)");
  const zip = new AdmZip();
  const dbPath = path.join(dataDir, "oraclek.db");
  if (fs.existsSync(dbPath)) zip.addLocalFile(dbPath, "database");
  for (const [folder, prefix] of [
    [uploadsDir, "uploads"],
    [reportsDir, "reports"],
  ] as const) {
    if (!fs.existsSync(folder)) continue;
    for (const file of fs.readdirSync(folder)) {
      const full = path.join(folder, file);
      if (fs.statSync(full).isFile()) zip.addLocalFile(full, prefix);
    }
  }
  zip.addFile(
    "manifest.json",
    Buffer.from(
      JSON.stringify(
        {
          application: "ORACLEK",
          version: "4.0.0",
          created_at: new Date().toISOString(),
          includes: ["database", "uploads", "reports"],
        },
        null,
        2,
      ),
    ),
  );
  return zip.toBuffer();
}

export async function restoreBackup(buffer: Buffer): Promise<void> {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "oraclek-restore-"));
  try {
    const zip = new AdmZip(buffer);
    const entries = zip.getEntries();
    const names = new Set(entries.map((entry) => entry.entryName));
    if (!names.has("manifest.json") || !names.has("database/oraclek.db")) {
      throw new Error("Archive ORACLEK incomplète.");
    }
    for (const entry of entries) {
      if (path.isAbsolute(entry.entryName) || entry.entryName.split("/").includes("..")) {
        throw new Error("Chemin interdit dans l'archive.");
      }
    }
    zip.extractAllTo(temp, true);
    const candidatePath = path.join(temp, "database", "oraclek.db");
    const candidate = new Database(candidatePath, { readonly: true });
    const tables = new Set(
      (candidate.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[]).map(
        (row) => row.name,
      ),
    );
    candidate.close();
    for (const table of ["users", "clients", "consultations", "knowledge", "appointments"]) {
      if (!tables.has(table)) throw new Error("Base de données non reconnue.");
    }
    const backupPath = path.join(dataDir, `oraclek.before-restore-${Date.now()}.sqlite3`);
    fs.copyFileSync(path.join(dataDir, "oraclek.db"), backupPath);
    const source = new Database(candidatePath);
    await source.backup(path.join(dataDir, "oraclek.db"));
    source.close();
    for (const [folder, prefix] of [
      [uploadsDir, "uploads"],
      [reportsDir, "reports"],
    ] as const) {
      const src = path.join(temp, prefix);
      if (!fs.existsSync(src)) continue;
      fs.mkdirSync(folder, { recursive: true });
      for (const file of fs.readdirSync(src)) {
        const full = path.join(src, file);
        if (fs.statSync(full).isFile()) fs.copyFileSync(full, path.join(folder, file));
      }
    }
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
