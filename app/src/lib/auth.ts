import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "./db";

export const SESSION_COOKIE = "oraclek_session";
export const isPublicDemo = () => process.env.ORACLEK_PUBLIC_DEMO === "1";

export type UserRole = "administrateur" | "oracle";
export const ROLE_LABELS: Record<UserRole, string> = {
  administrateur: "Administrateur",
  oracle: "Oracle",
};
export const USER_ROLES: UserRole[] = ["administrateur", "oracle"];
export function isUserRole(value: unknown): value is UserRole {
  return value === "administrateur" || value === "oracle";
}

export type SessionUser = { id: number; username: string; role: UserRole };
export type UserAccount = {
  id: number;
  username: string;
  role: UserRole;
  createdAt: string;
};
export const DEMO_USER: SessionUser = { id: 0, username: "démo", role: "administrateur" };

function getSecret(): string {
  const row = db.prepare("SELECT value FROM settings WHERE key='session_secret'").get() as
    | { value: string }
    | undefined;
  if (row?.value) return row.value;
  const secret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex");
  db.prepare("INSERT OR IGNORE INTO settings(key, value) VALUES('session_secret', ?)").run(secret);
  return secret;
}

export async function createSession(
  userId: number,
  username: string,
  role: UserRole,
): Promise<void> {
  const token = await new SignJWT({ sub: String(userId), username, role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(new TextEncoder().encode(getSecret()));
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.ORACLEK_COOKIE_SECURE === "true",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(getSecret()));
    const id = Number(payload.sub);
    if (!Number.isFinite(id)) return null;
    const user = db.prepare("SELECT id, username, role FROM users WHERE id=?").get(id) as
      | { id: number; username: string; role: string }
      | undefined;
    if (!user) return null;
    return {
      id: user.id,
      username: user.username,
      role: isUserRole(user.role) ? user.role : "oracle",
    };
  } catch {
    return null;
  }
}

export async function getPageUser(): Promise<SessionUser> {
  if (isPublicDemo()) return DEMO_USER;
  const user = await getSessionUser();
  if (user) return user;
  const count = (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  redirect(count === 0 ? "/setup" : "/login");
}

/* Réservé aux administrateurs : un compte « oracle » n'accède ni aux pages
   d'administration ni à leurs actions. */
export async function getAdminPageUser(): Promise<SessionUser> {
  const user = await getPageUser();
  if (user.role !== "administrateur") redirect("/");
  return user;
}

export async function getApiUser(): Promise<SessionUser | null> {
  if (isPublicDemo()) return DEMO_USER;
  return getSessionUser();
}

export async function getAdminApiUser(): Promise<SessionUser | null> {
  const user = await getApiUser();
  return user?.role === "administrateur" ? user : null;
}

export async function login(
  username: string,
  password: string,
  role?: UserRole,
): Promise<SessionUser | null> {
  const user = db
    .prepare("SELECT id, username, password_hash, role FROM users WHERE username=?")
    .get(username) as
    | { id: number; username: string; password_hash: string; role: string }
    | undefined;
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return null;
  const resolvedRole: UserRole = isUserRole(user.role) ? user.role : "oracle";
  if (role && resolvedRole !== role) return null;
  await createSession(user.id, user.username, resolvedRole);
  return { id: user.id, username: user.username, role: resolvedRole };
}

export async function setupAccount(username: string, password: string): Promise<SessionUser | null> {
  const count = (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  if (count > 0) return null;
  const hash = await bcrypt.hash(password, 12);
  const now = new Date().toISOString();
  const result = db
    .prepare("INSERT INTO users(username, password_hash, role, created_at) VALUES(?, ?, ?, ?)")
    .run(username, hash, "administrateur", now);
  const id = Number(result.lastInsertRowid);
  await createSession(id, username, "administrateur");
  return { id, username, role: "administrateur" };
}

export function listUsers(): UserAccount[] {
  const rows = db
    .prepare("SELECT id, username, role, created_at FROM users ORDER BY created_at ASC, id ASC")
    .all() as { id: number; username: string; role: string; created_at: string }[];
  return rows.map((row) => ({
    id: row.id,
    username: row.username,
    role: isUserRole(row.role) ? row.role : "oracle",
    createdAt: row.created_at,
  }));
}

function countAdmins(): number {
  return (
    db.prepare("SELECT COUNT(*) AS n FROM users WHERE role='administrateur'").get() as {
      n: number;
    }
  ).n;
}

export async function createUserAccount(
  username: string,
  password: string,
  role: UserRole,
): Promise<{ ok: true; id: number } | { ok: false; error: string }> {
  const existing = db.prepare("SELECT id FROM users WHERE username=?").get(username);
  if (existing) return { ok: false, error: "Cet identifiant existe déjà." };
  const hash = await bcrypt.hash(password, 12);
  const result = db
    .prepare("INSERT INTO users(username, password_hash, role, created_at) VALUES(?, ?, ?, ?)")
    .run(username, hash, role, new Date().toISOString());
  return { ok: true, id: Number(result.lastInsertRowid) };
}

export function updateUserRole(
  userId: number,
  role: UserRole,
): { ok: true } | { ok: false; error: string } {
  const user = db.prepare("SELECT id, role FROM users WHERE id=?").get(userId) as
    | { id: number; role: string }
    | undefined;
  if (!user) return { ok: false, error: "Compte introuvable." };
  if (user.role === "administrateur" && role !== "administrateur" && countAdmins() <= 1) {
    return { ok: false, error: "Il doit rester au moins un compte administrateur." };
  }
  db.prepare("UPDATE users SET role=? WHERE id=?").run(role, userId);
  return { ok: true };
}

export async function resetUserPassword(
  userId: number,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = db.prepare("SELECT id FROM users WHERE id=?").get(userId);
  if (!user) return { ok: false, error: "Compte introuvable." };
  const hash = await bcrypt.hash(password, 12);
  db.prepare("UPDATE users SET password_hash=? WHERE id=?").run(hash, userId);
  return { ok: true };
}

export function deleteUserAccount(
  userId: number,
  actorId: number,
): { ok: true } | { ok: false; error: string } {
  if (userId === actorId) {
    return { ok: false, error: "Vous ne pouvez pas supprimer votre propre compte." };
  }
  const user = db.prepare("SELECT id, role FROM users WHERE id=?").get(userId) as
    | { id: number; role: string }
    | undefined;
  if (!user) return { ok: false, error: "Compte introuvable." };
  if (user.role === "administrateur" && countAdmins() <= 1) {
    return { ok: false, error: "Il doit rester au moins un compte administrateur." };
  }
  db.prepare("DELETE FROM users WHERE id=?").run(userId);
  return { ok: true };
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
