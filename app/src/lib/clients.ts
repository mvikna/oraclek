import { db, type ClientRow } from "./db";
import { clientCode, nowIso } from "./utils";

export type ClientInput = {
  name: string;
  ageRange: string;
  sex: string;
  contact: string;
  location: string;
  notes: string;
  /** Naissance consignée : la date est obligatoire, l'heure facultative. */
  birthDate: string;
  birthTime: string;
};

export type ClientWithCounts = ClientRow & {
  consultations: number;
  appointments: number;
};

/* Fiche technique qui porte les consultations du parcours Auto-Consultation
   public : elle ne figure jamais dans la liste des clients du praticien. */
export const CODE_CLIENT_AUTO_CONSULTATION = "AUTO";

export function listClients(search = ""): ClientWithCounts[] {
  const q = search.trim();
  const base = `SELECT cl.*,
    (SELECT COUNT(*) FROM consultations co WHERE co.client_id=cl.id AND co.status='saved') AS consultations,
    (SELECT COUNT(*) FROM appointments a WHERE a.client_id=cl.id) AS appointments
    FROM clients cl WHERE cl.code <> '${CODE_CLIENT_AUTO_CONSULTATION}'`;
  if (!q) {
    return db.prepare(`${base} ORDER BY cl.name COLLATE NOCASE`).all() as ClientWithCounts[];
  }
  const like = `%${q}%`;
  return db
    .prepare(
      `${base} AND (cl.name LIKE ? OR cl.code LIKE ? OR cl.contact LIKE ? OR cl.location LIKE ?)
       ORDER BY cl.name COLLATE NOCASE`,
    )
    .all(like, like, like, like) as ClientWithCounts[];
}

/** Crée (une seule fois) et retourne la fiche technique du parcours Auto-Consultation. */
export function ensureAutoConsultationClient(): number {
  const existing = db
    .prepare("SELECT id FROM clients WHERE code=?")
    .get(CODE_CLIENT_AUTO_CONSULTATION) as { id: number } | undefined;
  if (existing) return existing.id;
  const result = db
    .prepare(
      `INSERT INTO clients(code, name, age_range, sex, contact, location, notes, birth_date, birth_time, created_at)
       VALUES(?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      CODE_CLIENT_AUTO_CONSULTATION,
      "Auto-Consultation",
      null,
      null,
      null,
      null,
      "Fiche technique — consultations du parcours Auto-Consultation public.",
      null,
      null,
      nowIso(),
    );
  return Number(result.lastInsertRowid);
}

export function getClient(id: number): ClientRow | null {
  return db.prepare("SELECT * FROM clients WHERE id=?").get(id) as ClientRow | undefined ?? null;
}

export function createClient(input: ClientInput): ClientRow {
  const code = clientCode();
  const result = db
    .prepare(
      `INSERT INTO clients(code, name, age_range, sex, contact, location, notes, birth_date, birth_time, created_at)
       VALUES(?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      code,
      input.name,
      input.ageRange,
      input.sex,
      input.contact,
      input.location,
      input.notes,
      input.birthDate,
      input.birthTime,
      nowIso(),
    );
  return db.prepare("SELECT * FROM clients WHERE id=?").get(Number(result.lastInsertRowid)) as ClientRow;
}

export function updateClient(id: number, input: ClientInput): ClientRow | null {
  db.prepare(
    `UPDATE clients SET name=?, age_range=?, sex=?, contact=?, location=?, notes=?, birth_date=?, birth_time=? WHERE id=?`,
  ).run(input.name, input.ageRange, input.sex, input.contact, input.location, input.notes, input.birthDate, input.birthTime, id);
  return getClient(id);
}

export function countClients(): number {
  return (
    db
      .prepare("SELECT COUNT(*) AS n FROM clients WHERE code <> ?")
      .get(CODE_CLIENT_AUTO_CONSULTATION) as { n: number }
  ).n;
}

export function clientConsultations(clientId: number) {
  return db
    .prepare(
      `SELECT * FROM consultations WHERE client_id=? AND status='saved' ORDER BY id DESC`,
    )
    .all(clientId) as import("./db").ConsultationRow[];
}

export function clientAppointments(clientId: number) {
  return db
    .prepare(
      `SELECT a.*, (SELECT COUNT(*) FROM participants p
        WHERE p.appointment_id=a.id AND p.left_at IS NULL
          AND p.last_seen_at>=datetime('now','-120 seconds')) AS active_participants
       FROM appointments a WHERE a.client_id=? ORDER BY a.scheduled_at ASC`,
    )
    .all(clientId) as import("./appointments").AppointmentWithClient[];
}

export function countAppointments(): number {
  return (db.prepare("SELECT COUNT(*) AS n FROM appointments").get() as { n: number }).n;
}
