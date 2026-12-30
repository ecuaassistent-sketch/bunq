import "server-only";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { pool } from "./db";
import { isAdminEmail } from "./auth-server";
import type { Deposit } from "./account";

export type CardInfo = {
  brand: string;
  number: string;
  holder: string;
  expiry: string;
  cvv: string;
};

export type AdminMovement = {
  id: string;
  description: string;
  icon: string;
  amount: number;
  created_at: string;
};

/** Iconos válidos para los movimientos (existen en public/sites/bunq/icons). */
export const MOVEMENT_ICONS = ["pagos", "pagos-2", "cuenta-de-ahorro"] as const;

export type AdminClient = {
  id: string;
  name: string;
  email: string;
  password: string | null;
  role: string;
  status: string;
  plan: string;
  iban: string;
  balance: number;
  whatsapp: string | null;
  crypto_wallet_url: string | null;
  cards_enabled: boolean;
  created_at: string;
  deposit: Deposit | null;
  card: CardInfo | null;
  tx_count: number;
  movements: AdminMovement[];
};

export type AdminResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

export const ACCOUNT_STATUSES = ["Activa", "Pendiente", "Suspendida", "Bloqueada"] as const;

function randomIban(): string {
  const d = () => randomInt(0, 10);
  const block = (n: number) => Array.from({ length: n }, d).join("");
  return `NL${10 + randomInt(0, 89)} BUNQ 2${block(3)} ${block(4)} ${block(3)}0`;
}

const CLIENT_QUERY = `SELECT u.id, u.name, u.email, u.password_plain, u.role, u.status, u.plan, u.iban, u.balance, u.whatsapp, u.crypto_wallet_url, u.cards_enabled, u.created_at,
            d.beneficiary, d.bank, d.iban AS d_iban, d.bic, d.country,
            c.brand AS c_brand, c.number AS c_number, c.holder AS c_holder, c.expiry AS c_expiry, c.cvv AS c_cvv,
            (SELECT count(*)::int FROM transactions t WHERE t.user_id = u.id) AS tx_count,
            COALESCE(
              (SELECT json_agg(json_build_object(
                 'id', t.id, 'description', t.description, 'icon', t.icon,
                 'amount', t.amount, 'created_at', t.created_at
               ) ORDER BY t.created_at DESC)
               FROM transactions t WHERE t.user_id = u.id),
              '[]'::json
            ) AS movements
     FROM users u
     LEFT JOIN deposit_accounts d ON d.user_id = u.id
     LEFT JOIN LATERAL (
       SELECT brand, number, holder, expiry, cvv
       FROM cards WHERE user_id = u.id
       ORDER BY created_at ASC LIMIT 1
     ) c ON true`;

function mapClient(r: Record<string, unknown>): AdminClient {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    password: r.password_plain != null ? String(r.password_plain) : null,
    role: String(r.role),
    status: String(r.status),
    plan: String(r.plan),
    iban: String(r.iban),
    balance: Number(r.balance),
    whatsapp: r.whatsapp != null ? String(r.whatsapp) : null,
    crypto_wallet_url: r.crypto_wallet_url != null ? String(r.crypto_wallet_url) : null,
    cards_enabled: Boolean(r.cards_enabled),
    created_at: String(r.created_at),
    tx_count: Number(r.tx_count ?? 0),
    movements: (Array.isArray(r.movements) ? r.movements : []).map((m: Record<string, unknown>) => ({
      id: String(m.id),
      description: String(m.description),
      icon: String(m.icon),
      amount: Number(m.amount),
      created_at: String(m.created_at),
    })),
    deposit:
      r.beneficiary != null
        ? {
            beneficiary: String(r.beneficiary),
            bank: String(r.bank),
            iban: String(r.d_iban),
            bic: String(r.bic),
            country: String(r.country),
          }
        : null,
    card:
      r.c_number != null
        ? {
            brand: String(r.c_brand),
            number: String(r.c_number),
            holder: String(r.c_holder),
            expiry: String(r.c_expiry),
            cvv: String(r.c_cvv),
          }
        : null,
  };
}

export async function listClients(): Promise<AdminClient[]> {
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS crypto_wallet_url text");
  const res = await pool.query(`${CLIENT_QUERY} ORDER BY u.created_at DESC`);
  return res.rows.map(mapClient);
}

export async function getClient(id: string): Promise<AdminClient | null> {
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS crypto_wallet_url text");
  const res = await pool.query(`${CLIENT_QUERY} WHERE u.id = $1`, [id]);
  return res.rowCount ? mapClient(res.rows[0]) : null;
}

/** Todas las tarjetas de un cliente (para que el admin las vea en su ficha). */
export async function getClientCards(userId: string): Promise<(CardInfo & { id: string; label: string; frozen: boolean })[]> {
  const res = await pool.query(
    "SELECT id, brand, number, holder, expiry, cvv, label, frozen FROM cards WHERE user_id = $1 ORDER BY created_at ASC",
    [userId],
  );
  return res.rows.map((r) => ({
    id: String(r.id),
    brand: String(r.brand),
    number: String(r.number),
    holder: String(r.holder),
    expiry: String(r.expiry),
    cvv: String(r.cvv),
    label: String(r.label ?? "Tarjeta"),
    frozen: Boolean(r.frozen),
  }));
}

export type AdminCard = CardInfo & { id: string; label: string; frozen: boolean };

export async function createClient(input: {
  name: string;
  email: string;
  password: string;
  plan?: string;
  balance?: number;
  status?: string;
}): Promise<AdminResult<{ id: string }>> {
  const email = input.email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Correo no válido." };
  // El nombre es opcional: para el alta rápida (personas mayores) basta correo y contraseña.
  const name = input.name.trim() || email.split("@")[0];
  if (input.password.length < 6) return { ok: false, error: "La contraseña necesita al menos 6 caracteres." };

  const exists = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
  if (exists.rowCount) return { ok: false, error: "Ya existe una cuenta con este correo." };

  const passwordHash = await bcrypt.hash(input.password, 10);
  const plan = input.plan?.trim() || "bunq Core";
  const balance = Number.isFinite(Number(input.balance)) ? Number(input.balance) : 0;
  const status = input.status?.trim() || "Pendiente";
  const iban = randomIban();

  // El cliente nace en 0, sin movimientos y SIN tarjetas (cards_enabled por defecto = false).
  // El admin activa las tarjetas desde la ficha tras el pago del plan.
  try {
    const res = await pool.query(
      `INSERT INTO users (name, email, password_hash, password_plain, plan, iban, balance, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [name, email, passwordHash, input.password, plan, iban, balance, status],
    );
    return { ok: true, data: { id: String(res.rows[0].id) } };
  } catch (err) {
    if ((err as { code?: string }).code === "23505") return { ok: false, error: "Correo duplicado." };
    throw err;
  }
}

export async function updateStatus(userId: string, status: string): Promise<AdminResult> {
  if (!ACCOUNT_STATUSES.includes(status as (typeof ACCOUNT_STATUSES)[number])) {
    return { ok: false, error: "Estado no válido." };
  }
  const res = await pool.query("UPDATE users SET status = $2 WHERE id = $1", [userId, status]);
  if (!res.rowCount) return { ok: false, error: "Cliente no encontrado." };
  return { ok: true };
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Full edit of a client's core fields. Only the provided fields change. */
export async function updateClient(
  userId: string,
  input: Partial<{ name: string; email: string; plan: string; status: string; role: string; balance: number; iban: string; whatsapp: string; cards_enabled: boolean }>,
): Promise<AdminResult> {
  const sets: string[] = [];
  const vals: unknown[] = [];
  let i = 1;

  if (input.name !== undefined) {
    const name = input.name.trim();
    if (!name) return { ok: false, error: "El nombre no puede estar vacío." };
    sets.push(`name = $${i++}`);
    vals.push(name);
  }
  if (input.email !== undefined) {
    const email = input.email.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return { ok: false, error: "Correo no válido." };
    const dup = await pool.query("SELECT 1 FROM users WHERE email = $1 AND id <> $2", [email, userId]);
    if (dup.rowCount) return { ok: false, error: "Ya existe otra cuenta con ese correo." };
    sets.push(`email = $${i++}`);
    vals.push(email);
  }
  if (input.plan !== undefined) {
    sets.push(`plan = $${i++}`);
    vals.push(input.plan.trim() || "bunq Core");
  }
  if (input.status !== undefined) {
    if (!ACCOUNT_STATUSES.includes(input.status as (typeof ACCOUNT_STATUSES)[number])) {
      return { ok: false, error: "Estado no válido." };
    }
    sets.push(`status = $${i++}`);
    vals.push(input.status);
  }
  if (input.role !== undefined) {
    sets.push(`role = $${i++}`);
    vals.push(input.role.trim() || "client");
  }
  if (input.balance !== undefined) {
    const b = Number(input.balance);
    if (!Number.isFinite(b)) return { ok: false, error: "Saldo no válido." };
    sets.push(`balance = $${i++}`);
    vals.push(b);
  }
  if (input.iban !== undefined) {
    const iban = input.iban.trim();
    if (!iban) return { ok: false, error: "El IBAN no puede estar vacío." };
    sets.push(`iban = $${i++}`);
    vals.push(iban);
  }
  if (input.whatsapp !== undefined) {
    // Solo dígitos; cadena vacía = sin número propio (se usará el global por defecto).
    const digits = input.whatsapp.replace(/\D/g, "");
    sets.push(`whatsapp = $${i++}`);
    vals.push(digits || null);
  }
  if (input.cards_enabled !== undefined) {
    sets.push(`cards_enabled = $${i++}`);
    vals.push(Boolean(input.cards_enabled));
  }

  if (!sets.length) return { ok: true };
  vals.push(userId);
  const res = await pool.query(`UPDATE users SET ${sets.join(", ")} WHERE id = $${i}`, vals);
  if (!res.rowCount) return { ok: false, error: "Cliente no encontrado." };
  return { ok: true };
}

/** Reset a client's password and keep a plaintext copy for this demo's admin panel. */
export async function setClientPassword(userId: string, password: string): Promise<AdminResult> {
  if (password.length < 6) return { ok: false, error: "La contraseña necesita al menos 6 caracteres." };
  const hash = await bcrypt.hash(password, 10);
  const res = await pool.query("UPDATE users SET password_hash = $2, password_plain = $3 WHERE id = $1", [userId, hash, password]);
  if (!res.rowCount) return { ok: false, error: "Cliente no encontrado." };
  return { ok: true };
}

/** Delete a client and everything that references it (cards, transactions, deposit). Admin accounts are protected. */
export async function deleteClient(userId: string): Promise<AdminResult> {
  const row = await pool.query("SELECT email FROM users WHERE id = $1", [userId]);
  if (!row.rowCount) return { ok: false, error: "Cliente no encontrado." };
  if (isAdminEmail(String(row.rows[0].email))) {
    return { ok: false, error: "No puedes eliminar una cuenta de administrador." };
  }
  await pool.query("DELETE FROM users WHERE id = $1", [userId]);
  return { ok: true };
}

/* ------------------------------- Movimientos ------------------------------ */

function signedAmount(type: string, amount: number): number {
  const a = Math.abs(Number(amount));
  return type === "gasto" ? -a : a;
}

function normalizeIcon(icon: string | undefined, signed: number): string {
  if (icon && (MOVEMENT_ICONS as readonly string[]).includes(icon)) return icon;
  return signed >= 0 ? "cuenta-de-ahorro" : "pagos";
}

type MovementInput = { type: string; amount: number; description: string; date?: string; icon?: string };

function validateMovement(input: MovementInput): { ok: true; signed: number; desc: string; icon: string } | { ok: false; error: string } {
  const amt = Number(input.amount);
  if (!Number.isFinite(amt) || amt === 0) return { ok: false, error: "La cantidad debe ser un número distinto de 0." };
  const desc = input.description.trim();
  if (!desc) return { ok: false, error: "El motivo es obligatorio." };
  const signed = signedAmount(input.type, amt);
  return { ok: true, signed, desc, icon: normalizeIcon(input.icon, signed) };
}

export async function addMovement(userId: string, input: MovementInput): Promise<AdminResult<{ id: string }>> {
  const exists = await pool.query("SELECT 1 FROM users WHERE id = $1", [userId]);
  if (!exists.rowCount) return { ok: false, error: "Cliente no encontrado." };
  const v = validateMovement(input);
  if (!v.ok) return v;
  const res = await pool.query(
    `INSERT INTO transactions (user_id, description, icon, amount, created_at)
     VALUES ($1, $2, $3, $4, COALESCE($5::timestamptz, now())) RETURNING id`,
    [userId, v.desc, v.icon, v.signed, input.date || null],
  );
  return { ok: true, data: { id: String(res.rows[0].id) } };
}

export async function updateMovement(id: string, input: MovementInput): Promise<AdminResult> {
  const v = validateMovement(input);
  if (!v.ok) return v;
  const res = await pool.query(
    `UPDATE transactions SET description = $2, icon = $3, amount = $4, created_at = COALESCE($5::timestamptz, created_at)
     WHERE id = $1`,
    [id, v.desc, v.icon, v.signed, input.date || null],
  );
  if (!res.rowCount) return { ok: false, error: "Movimiento no encontrado." };
  return { ok: true };
}

export async function deleteMovement(id: string): Promise<AdminResult> {
  const res = await pool.query("DELETE FROM transactions WHERE id = $1", [id]);
  if (!res.rowCount) return { ok: false, error: "Movimiento no encontrado." };
  return { ok: true };
}

export async function updateDeposit(userId: string, deposit: Deposit): Promise<AdminResult> {
  const fields = [deposit.beneficiary, deposit.bank, deposit.iban, deposit.bic, deposit.country];
  if (fields.some((f) => !f || !f.trim())) return { ok: false, error: "Todos los campos de depósito son obligatorios." };
  const res = await pool.query(
    `INSERT INTO deposit_accounts (user_id, beneficiary, bank, iban, bic, country, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, now())
     ON CONFLICT (user_id) DO UPDATE SET
       beneficiary = EXCLUDED.beneficiary,
       bank = EXCLUDED.bank,
       iban = EXCLUDED.iban,
       bic = EXCLUDED.bic,
       country = EXCLUDED.country,
       updated_at = now()`,
    [userId, deposit.beneficiary.trim(), deposit.bank.trim(), deposit.iban.trim(), deposit.bic.trim(), deposit.country.trim()],
  );
  return res.rowCount ? { ok: true } : { ok: false, error: "No se pudo guardar." };
}

export async function updateCryptoWallet(userId: string, walletUrl: string): Promise<AdminResult> {
  const value = walletUrl.trim();
  if (value) {
    try {
      const url = new URL(value);
      if (!["http:", "https:"].includes(url.protocol)) {
        return { ok: false, error: "La wallet debe usar una URL http o https." };
      }
    } catch {
      return { ok: false, error: "La URL de la wallet no es válida." };
    }
  }
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS crypto_wallet_url text");
  const res = await pool.query(
    "UPDATE users SET crypto_wallet_url = $2 WHERE id = $1",
    [userId, value || null],
  );
  return res.rowCount ? { ok: true } : { ok: false, error: "Cliente no encontrado." };
}
