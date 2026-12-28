import { createHash, randomBytes, scryptSync } from "node:crypto";
import { db, type AppointmentRow } from "./db";
import { systemModule } from "./constants";
import { appointmentCode, nowIso } from "./utils";

export type AppointmentWithClient = AppointmentRow & {
  client_name: string | null;
  client_code: string | null;
  client_contact: string | null;
  active_participants: number;
};

export type AppointmentInput = {
  clientId: number;
  scheduledAt: string;
  system: string;
  oracleName: string;
  modality: "video" | "audio";
  durationMinutes: number;
  maxParticipants: number;
  notes: string;
  consent: boolean;
};

export type Invitation = {
  token: string;
  password: string;
  salt: string;
  hash: string;
  meetingUrl: string;
};

export function makeInvitation(baseUrl: string): Invitation {
  const token = randomBytes(32).toString("base64url");
  const password = Array.from(randomBytes(10))
    .map((byte) => "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"[byte % 56])
    .join("");
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64).toString("hex");
  return {
    token,
    password,
    salt: salt.toString("hex"),
    hash,
    meetingUrl: `${baseUrl}/invite/${token}`,
  };
}

function history(
  appointmentId: number,
  action: string,
  oldValues?: Record<string, unknown> | null,
  newValues?: Record<string, unknown> | null,
  reason = "",
): void {
  db.prepare(
    `INSERT INTO appointment_history(appointment_id, action, old_values, new_values, reason, created_at)
     VALUES(?,?,?,?,?,?)`,
  ).run(
    appointmentId,
    action,
    oldValues ? JSON.stringify(oldValues) : null,
    newValues ? JSON.stringify(newValues) : null,
    reason,
    nowIso(),
  );
}

export function createAppointment(
  input: AppointmentInput,
  baseUrl: string,
): { row: AppointmentRow; invitation: Invitation } {
  if (!systemModule(input.system)) throw new Error("Système oraculaire non reconnu.");
  if (!Number.isInteger(input.durationMinutes) || ![15, 30, 45, 60, 90, 120].includes(input.durationMinutes)) {
    throw new Error("Durée non autorisée.");
  }
  if (!Number.isInteger(input.maxParticipants) || input.maxParticipants < 1 || input.maxParticipants > 50) {
    throw new Error("Le nombre de participants doit être compris entre 1 et 50.");
  }
  const scheduled = new Date(input.scheduledAt);
  if (Number.isNaN(scheduled.getTime()) || scheduled.getTime() <= Date.now()) {
    throw new Error("La date du rendez-vous doit être future.");
  }
  const client = db.prepare("SELECT id FROM clients WHERE id=?").get(input.clientId);
  if (!client) throw new Error("Le client doit être enregistré avant de planifier un rendez-vous.");
  const invitation = makeInvitation(baseUrl);
  const code = appointmentCode();
  const result = db
    .prepare(
      `INSERT INTO appointments(
        code, client_id, scheduled_at, system, oracle_name, modality, meeting_url, consent,
        notes, status, duration_minutes, timezone, invite_token_hash, password_salt,
        password_hash, max_participants, created_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      code,
      input.clientId,
      scheduled.toISOString(),
      input.system,
      input.oracleName,
      input.modality,
      invitation.meetingUrl,
      input.consent ? 1 : 0,
      input.notes,
      "planifié",
      input.durationMinutes,
      "Africa/Abidjan",
      createHash("sha256").update(invitation.token).digest("hex"),
      invitation.salt,
      invitation.hash,
      input.maxParticipants,
      nowIso(),
    );
  const id = Number(result.lastInsertRowid);
  history(id, "création", null, {
    client_id: input.clientId,
    scheduled_at: scheduled.toISOString(),
    system: input.system,
  });
  const row = db.prepare("SELECT * FROM appointments WHERE id=?").get(id) as AppointmentRow;
  return { row, invitation };
}

export function listAppointments(): AppointmentWithClient[] {
  return db
    .prepare(
      `SELECT a.*, cl.name AS client_name, cl.code AS client_code, cl.contact AS client_contact,
        (SELECT COUNT(*) FROM participants p
         WHERE p.appointment_id=a.id AND p.left_at IS NULL
           AND p.last_seen_at>=datetime('now','-120 seconds')) AS active_participants
       FROM appointments a LEFT JOIN clients cl ON cl.id=a.client_id
       ORDER BY a.scheduled_at ASC LIMIT 100`,
    )
    .all() as AppointmentWithClient[];
}

export function upcomingAppointments(limit = 5): AppointmentWithClient[] {
  return db
    .prepare(
      `SELECT a.*, cl.name AS client_name, cl.code AS client_code, cl.contact AS client_contact,
        (SELECT COUNT(*) FROM participants p
         WHERE p.appointment_id=a.id AND p.left_at IS NULL
           AND p.last_seen_at>=datetime('now','-120 seconds')) AS active_participants
       FROM appointments a LEFT JOIN clients cl ON cl.id=a.client_id
       WHERE a.scheduled_at >= ? AND a.status NOT IN ('annulé','terminé')
       ORDER BY a.scheduled_at ASC LIMIT ?`,
    )
    .all(new Date().toISOString(), limit) as AppointmentWithClient[];
}

export function getAppointment(id: number): AppointmentWithClient | null {
  return db
    .prepare(
      `SELECT a.*, cl.name AS client_name, cl.code AS client_code, cl.contact AS client_contact,
        (SELECT COUNT(*) FROM participants p
         WHERE p.appointment_id=a.id AND p.left_at IS NULL
           AND p.last_seen_at>=datetime('now','-120 seconds')) AS active_participants
       FROM appointments a LEFT JOIN clients cl ON cl.id=a.client_id
       WHERE a.id=?`,
    )
    .get(id) as AppointmentWithClient | undefined ?? null;
}

export function getAppointmentEvents(id: number) {
  return db
    .prepare("SELECT * FROM appointment_history WHERE appointment_id=? ORDER BY id DESC")
    .all(id) as {
    id: number;
    action: string;
    old_values: string | null;
    new_values: string | null;
    reason: string;
    created_at: string;
  }[];
}

export function confirmAppointment(id: number): void {
  const row = db.prepare("SELECT * FROM appointments WHERE id=?").get(id) as AppointmentRow | undefined;
  if (!row || row.status !== "planifié") return;
  db.prepare("UPDATE appointments SET status='confirmé', confirmed_at=?, updated_at=? WHERE id=?").run(
    nowIso(),
    nowIso(),
    id,
  );
  history(id, "confirmation", { status: "planifié" }, { status: "confirmé" });
}

export function endAppointment(id: number): void {
  const row = db.prepare("SELECT * FROM appointments WHERE id=?").get(id) as AppointmentRow | undefined;
  if (!row || ["terminé", "annulé"].includes(row.status)) return;
  db.prepare(
    "UPDATE appointments SET status='terminé', invite_token_hash=NULL, password_hash=NULL, password_salt=NULL, updated_at=? WHERE id=?",
  ).run(nowIso(), id);
  history(id, "clôture", { status: row.status }, { status: "terminé" }, "Invitation révoquée à la clôture.");
}

export function cancelAppointment(id: number, reason: string): void {
  const row = db.prepare("SELECT * FROM appointments WHERE id=?").get(id) as AppointmentRow | undefined;
  if (!row || ["terminé", "annulé"].includes(row.status)) return;
  db.prepare(
    "UPDATE appointments SET status='annulé', cancelled_reason=?, invite_token_hash=NULL, password_hash=NULL, password_salt=NULL, updated_at=? WHERE id=?",
  ).run(reason, nowIso(), id);
  history(id, "annulation", { status: row.status }, { status: "annulé" }, reason);
}

export function setCapacity(id: number, maximum: number): void {
  if (!Number.isInteger(maximum) || maximum < 1 || maximum > 50) {
    throw new Error("La capacité doit être comprise entre 1 et 50.");
  }
  const row = db.prepare("SELECT * FROM appointments WHERE id=?").get(id) as AppointmentRow | undefined;
  if (!row || ["terminé", "annulé"].includes(row.status)) {
    throw new Error("Consultation introuvable ou déjà clôturée.");
  }
  db.prepare("UPDATE appointments SET max_participants=?, updated_at=? WHERE id=?").run(
    maximum,
    nowIso(),
    id,
  );
  history(id, "modification de capacité", { max_participants: row.max_participants }, { max_participants: maximum });
}

export function updateAppointment(
  id: number,
  input: AppointmentInput,
  baseUrl: string,
): { row: AppointmentRow; invitation: Invitation } {
  const row = db.prepare("SELECT * FROM appointments WHERE id=?").get(id) as AppointmentRow | undefined;
  if (!row || ["terminé", "annulé"].includes(row.status)) {
    throw new Error("Rendez-vous introuvable ou déjà clôturé.");
  }
  if (!systemModule(input.system)) throw new Error("Système oraculaire non reconnu.");
  const scheduled = new Date(input.scheduledAt);
  if (Number.isNaN(scheduled.getTime()) || scheduled.getTime() <= Date.now()) {
    throw new Error("La date du rendez-vous doit être future.");
  }
  if (![15, 30, 45, 60, 90, 120].includes(input.durationMinutes)) throw new Error("Durée non autorisée.");
  if (!Number.isInteger(input.maxParticipants) || input.maxParticipants < 1 || input.maxParticipants > 50) {
    throw new Error("Capacité invalide.");
  }
  const invitation = makeInvitation(baseUrl);
  const old = {
    client_id: row.client_id,
    scheduled_at: row.scheduled_at,
    system: row.system,
    oracle_name: row.oracle_name,
    modality: row.modality,
    duration_minutes: row.duration_minutes,
    max_participants: row.max_participants,
  };
  db.prepare(
    `UPDATE appointments SET client_id=?, scheduled_at=?, system=?, oracle_name=?, modality=?,
      duration_minutes=?, max_participants=?, notes=?, meeting_url=?, invite_token_hash=?,
      password_salt=?, password_hash=?, status='planifié', updated_at=? WHERE id=?`,
  ).run(
    input.clientId,
    scheduled.toISOString(),
    input.system,
    input.oracleName,
    input.modality,
    input.durationMinutes,
    input.maxParticipants,
    input.notes,
    invitation.meetingUrl,
    createHash("sha256").update(invitation.token).digest("hex"),
    invitation.salt,
    invitation.hash,
    nowIso(),
    id,
  );
  history(id, "modification / nouvelle invitation", old, {
    client_id: input.clientId,
    scheduled_at: scheduled.toISOString(),
    system: input.system,
    oracle_name: input.oracleName,
    modality: input.modality,
    duration_minutes: input.durationMinutes,
    max_participants: input.maxParticipants,
  }, "Ancien lien et ancien mot de passe révoqués.");
  const updated = db.prepare("SELECT * FROM appointments WHERE id=?").get(id) as AppointmentRow;
  return { row: updated, invitation };
}

export type InvitationCheck = {
  ok: boolean;
  error?: string;
  appointment?: AppointmentRow;
  participantKey?: string;
  full?: boolean;
};

export function checkInvitation(token: string, password: string): InvitationCheck {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = db.prepare("SELECT * FROM appointments WHERE invite_token_hash=?").get(tokenHash) as
    | AppointmentRow
    | undefined;
  if (!row || ["annulé", "terminé"].includes(row.status) || !row.password_hash || !row.password_salt) {
    return { ok: false, error: "Lien d'invitation invalide ou révoqué." };
  }
  const digest = scryptSync(password, Buffer.from(row.password_salt, "hex"), 64).toString("hex");
  if (digest !== row.password_hash) return { ok: false, error: "Mot de passe incorrect." };
  const active = db
    .prepare(
      `SELECT COUNT(*) AS n FROM participants
       WHERE appointment_id=? AND left_at IS NULL AND last_seen_at>=datetime('now','-120 seconds')`,
    )
    .get(row.id) as { n: number };
  if (active.n >= row.max_participants) {
    return { ok: false, error: "La capacité maximale de cette consultation est atteinte.", full: true, appointment: row };
  }
  const participantKey = randomBytes(24).toString("base64url");
  const now = nowIso().replace("T", " ").slice(0, 19);
  db.prepare(
    `INSERT INTO participants(appointment_id, participant_key, joined_at, last_seen_at, left_at)
     VALUES(?,?,?,?,NULL)
     ON CONFLICT(appointment_id, participant_key)
     DO UPDATE SET last_seen_at=excluded.last_seen_at, left_at=NULL`,
  ).run(row.id, participantKey, now, now);
  return { ok: true, appointment: row, participantKey };
}

export function heartbeat(appointmentId: number, participantKey: string): boolean {
  if (!participantKey) return false;
  const now = nowIso().replace("T", " ").slice(0, 19);
  const result = db
    .prepare(
      `UPDATE participants SET last_seen_at=?
       WHERE appointment_id=? AND participant_key=? AND left_at IS NULL`,
    )
    .run(now, appointmentId, participantKey);
  return result.changes === 1;
}

export function leave(appointmentId: number, participantKey: string): void {
  if (!participantKey) return;
  const now = nowIso().replace("T", " ").slice(0, 19);
  db.prepare(
    `UPDATE participants SET left_at=?
     WHERE appointment_id=? AND participant_key=? AND left_at IS NULL`,
  ).run(now, appointmentId, participantKey);
}
