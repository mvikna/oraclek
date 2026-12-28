import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "./db";

export const SESSION_COOKIE = "oraclek_session";
export const isPublicDemo = () => process.env.ORACLEK_PUBLIC_DEMO === "1";

export type SessionUser = { id: number; username: string };
export const DEMO_USER: SessionUser = { id: 0, username: "démo" };

function getSecret(): string {
  const row = db.prepare("SELECT value FROM settings WHERE key='session_secret'").get() as
    | { value: string }
    | undefined;
  if (row?.value) return row.value;
  const secret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex");
  db.prepare("INSERT OR IGNORE INTO settings(key, value) VALUES('session_secret', ?)").run(secret);
  return secret;
}

export async function createSession(userId: number, username: string): Promise<void> {
  const token = await new SignJWT({ sub: String(userId), username })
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
    const user = db.prepare("SELECT id, username FROM users WHERE id=?").get(id) as
      | { id: number; username: string }
      | undefined;
    return user ? { id: user.id, username: user.username } : null;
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

export async function getApiUser(): Promise<SessionUser | null> {
  if (isPublicDemo()) return DEMO_USER;
  return getSessionUser();
}

export async function login(username: string, password: string): Promise<SessionUser | null> {
  const user = db.prepare("SELECT id, username, password_hash FROM users WHERE username=?").get(
    username,
  ) as { id: number; username: string; password_hash: string } | undefined;
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return null;
  await createSession(user.id, user.username);
  return { id: user.id, username: user.username };
}

export async function setupAccount(username: string, password: string): Promise<SessionUser | null> {
  const count = (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  if (count > 0) return null;
  const hash = await bcrypt.hash(password, 12);
  const now = new Date().toISOString();
  const result = db
    .prepare("INSERT INTO users(username, password_hash, created_at) VALUES(?, ?, ?)")
    .run(username, hash, now);
  const id = Number(result.lastInsertRowid);
  await createSession(id, username);
  return { id, username };
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
