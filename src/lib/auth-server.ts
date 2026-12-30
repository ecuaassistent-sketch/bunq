import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { pool } from "./db";
import { parseEmailOrSpanishDni } from "./spanish-id";

export type DbUser = {
  id: string;
  name: string;
  email: string;
  plan: string;
  iban: string;
  balance: number;
  status: string;
  whatsapp: string | null;
  cards_enabled: boolean;
  created_at: string;
};

export type Transaction = {
  id: string;
  description: string;
  icon: string;
  amount: number;
  created_at: string;
};

export type AuthResult = { ok: true; user: DbUser } | { ok: false; error: string };

const COOKIE = "bunq_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 días

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("Falta AUTH_SECRET en el entorno.");
  return s;
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

function makeToken(userId: string): string {
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = `${userId}.${exp}`;
  return `${payload}.${sign(payload)}`;
}

function readToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, exp, mac] = parts;
  const expected = sign(`${userId}.${exp}`);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(exp) < Date.now()) return null;
  return userId;
}

function randomIban(): string {
  const d = () => randomInt(0, 10);
  const block = (n: number) => Array.from({ length: n }, d).join("");
  return `NL${10 + randomInt(0, 89)} BUNQ 2${block(3)} ${block(4)} ${block(3)}0`;
}

function rowToUser(r: Record<string, unknown>): DbUser {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    plan: String(r.plan),
    iban: String(r.iban),
    balance: Number(r.balance),
    status: String(r.status ?? "Activa"),
    whatsapp: r.whatsapp != null ? String(r.whatsapp) : null,
    cards_enabled: Boolean(r.cards_enabled),
    created_at: String(r.created_at),
  };
}

/** Sets the session cookie. Call only from a Route Handler or Server Action. */
export async function startSession(userId: string) {
  const store = await cookies();
  store.set(COOKIE, makeToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function signUp(input: {
  name: string;
  identifier?: string;
  email?: string;
  password: string;
  plan: string;
}): Promise<AuthResult> {
  const name = input.name.trim();
  const rawIdentifier = input.identifier ?? input.email ?? "";
  const parsed = parseEmailOrSpanishDni(rawIdentifier);
  if (!name) return { ok: false, error: "Escribe tu nombre." };
  if (parsed.kind === "invalid") return { ok: false, error: parsed.error };
  if (input.password.length < 6) return { ok: false, error: "La contraseña necesita al menos 6 caracteres." };

  const exists =
    parsed.kind === "dni"
      ? await pool.query("SELECT 1 FROM users WHERE dni = $1", [parsed.dni])
      : await pool.query("SELECT 1 FROM users WHERE email = $1", [parsed.email]);
  if (exists.rowCount) {
    return {
      ok: false,
      error:
        parsed.kind === "dni"
          ? "Ya existe una cuenta con este DNI. Inicia sesión."
          : "Ya existe una cuenta con este correo. Inicia sesión.",
    };
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const plan = input.plan || "bunq Core";
  const iban = randomIban();

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query(
      `INSERT INTO users (name, email, dni, password_hash, password_plain, plan, iban, balance)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 0)
       RETURNING id, name, email, dni, plan, iban, balance, status, cards_enabled, created_at`,
      [name, parsed.email, parsed.dni, passwordHash, input.password, plan, iban],
    );
    const user = rowToUser(res.rows[0]);

    await client.query("COMMIT");
    return { ok: true, user };
  } catch (err) {
    await client.query("ROLLBACK");
    if ((err as { code?: string }).code === "23505") {
      return {
        ok: false,
        error:
          parsed.kind === "dni"
            ? "Ya existe una cuenta con este DNI. Inicia sesión."
            : "Ya existe una cuenta con este correo. Inicia sesión.",
      };
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function logIn(input: { email: string; password: string }): Promise<AuthResult> {
  const parsed = parseEmailOrSpanishDni(input.email);
  if (parsed.kind === "invalid") {
    return { ok: false, error: "Correo, DNI o contraseña incorrectos." };
  }
  const res =
    parsed.kind === "dni"
      ? await pool.query(
          "SELECT id, name, email, password_hash, plan, iban, balance, status, cards_enabled, created_at FROM users WHERE dni = $1",
          [parsed.dni],
        )
      : await pool.query(
          "SELECT id, name, email, password_hash, plan, iban, balance, status, cards_enabled, created_at FROM users WHERE email = $1",
          [parsed.email],
        );
  if (!res.rowCount) return { ok: false, error: "Correo, DNI o contraseña incorrectos." };
  const row = res.rows[0];
  const match = await bcrypt.compare(input.password, String(row.password_hash));
  if (!match) return { ok: false, error: "Correo, DNI o contraseña incorrectos." };
  return { ok: true, user: rowToUser(row) };
}

/** Reads the current user from the session cookie. Safe in Server Components. */
export async function getCurrentUser(): Promise<DbUser | null> {
  const store = await cookies();
  const userId = readToken(store.get(COOKIE)?.value);
  if (!userId) return null;
  const res = await pool.query(
    "SELECT id, name, email, plan, iban, balance, status, whatsapp, cards_enabled, created_at FROM users WHERE id = $1",
    [userId],
  );
  return res.rowCount ? rowToUser(res.rows[0]) : null;
}

/** True when the signed-in user's email is listed in ADMIN_EMAILS. */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user ? isAdminEmail(user.email) : false;
}

export function isAdminEmail(email: string): boolean {
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

export async function getTransactions(userId: string): Promise<Transaction[]> {
  const res = await pool.query(
    "SELECT id, description, icon, amount, created_at FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10",
    [userId],
  );
  return res.rows.map((r) => ({
    id: String(r.id),
    description: String(r.description),
    icon: String(r.icon),
    amount: Number(r.amount),
    created_at: String(r.created_at),
  }));
}
