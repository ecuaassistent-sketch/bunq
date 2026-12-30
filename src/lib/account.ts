import "server-only";
import { pool } from "./db";
import { generateCard } from "./card-gen";
import { DEPOSIT_ACCOUNT } from "../components/sites/bunq/bankDetails";

export const MIN_TOPUP = 270;

export type Deposit = {
  beneficiary: string;
  bank: string;
  iban: string;
  bic: string;
  country: string;
};

export async function getCryptoWalletUrl(userId: string): Promise<string | null> {
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS crypto_wallet_url text");
  const r = await pool.query("SELECT crypto_wallet_url FROM users WHERE id = $1", [userId]);
  if (!r.rowCount) return null;
  const value = r.rows[0].crypto_wallet_url;
  return value == null ? null : String(value).trim() || null;
}

/** Per-client deposit details, falling back to the code default when none is set. */
export async function getDepositAccount(userId: string): Promise<Deposit> {
  const r = await pool.query(
    "SELECT beneficiary, bank, iban, bic, country FROM deposit_accounts WHERE user_id = $1",
    [userId],
  );
  if (r.rowCount) {
    const x = r.rows[0];
    return {
      beneficiary: String(x.beneficiary),
      bank: String(x.bank),
      iban: String(x.iban),
      bic: String(x.bic),
      country: String(x.country),
    };
  }
  return { ...DEPOSIT_ACCOUNT };
}

export type Card = {
  id: string;
  brand: string;
  number: string;
  holder: string;
  expiry: string;
  cvv: string;
  label: string;
  frozen: boolean;
};

export type OpResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

function rowToCard(r: Record<string, unknown>): Card {
  return {
    id: String(r.id),
    brand: String(r.brand),
    number: String(r.number),
    holder: String(r.holder),
    expiry: String(r.expiry),
    cvv: String(r.cvv),
    label: String(r.label ?? "Tarjeta"),
    frozen: Boolean(r.frozen),
  };
}

/** All of a user's cards, oldest first. No auto-creation: cards only exist once enabled. */
export async function getCards(userId: string): Promise<Card[]> {
  const res = await pool.query(
    "SELECT id, brand, number, holder, expiry, cvv, label, frozen FROM cards WHERE user_id = $1 ORDER BY created_at ASC",
    [userId],
  );
  return res.rows.map(rowToCard);
}

/** True when the admin has enabled cards for this client (e.g. after the plan is paid). */
export async function areCardsEnabled(userId: string): Promise<boolean> {
  const res = await pool.query("SELECT cards_enabled FROM users WHERE id = $1", [userId]);
  return res.rowCount ? Boolean(res.rows[0].cards_enabled) : false;
}

/**
 * Ensures an enabled client has at least one card: when cards are enabled and the client
 * has none, auto-creates one bunq card (used when the client first logs in with a plan).
 */
export async function ensureStarterCard(userId: string, holder: string): Promise<Card[]> {
  const cards = await getCards(userId);
  if (cards.length > 0) return cards;
  if (!(await areCardsEnabled(userId))) return cards;
  const created = await addCard(userId, holder, "Principal");
  return created.ok && created.data ? [created.data] : cards;
}

export async function addCard(userId: string, holder: string, label?: string): Promise<OpResult<Card>> {
  if (!(await areCardsEnabled(userId))) {
    return { ok: false, error: "Las tarjetas aún no están activadas para esta cuenta." };
  }
  const count = await pool.query("SELECT count(*)::int AS n FROM cards WHERE user_id = $1", [userId]);
  if (Number(count.rows[0].n) >= 8) return { ok: false, error: "Has alcanzado el máximo de 8 tarjetas." };
  const gen = generateCard(holder);
  const res = await pool.query(
    `INSERT INTO cards (user_id, brand, number, holder, expiry, cvv, label)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, brand, number, holder, expiry, cvv, label, frozen`,
    [userId, gen.brand, gen.number, gen.holder, gen.expiry, gen.cvv, (label ?? "Tarjeta").trim() || "Tarjeta"],
  );
  return { ok: true, data: rowToCard(res.rows[0]) };
}

/** Updates a card the user owns (label / holder / frozen). */
export async function updateCard(
  userId: string,
  cardId: string,
  input: Partial<{ label: string; holder: string; frozen: boolean }>,
): Promise<OpResult> {
  const sets: string[] = [];
  const vals: unknown[] = [];
  let i = 1;
  if (input.label !== undefined) {
    const label = input.label.trim();
    if (!label) return { ok: false, error: "El nombre de la tarjeta no puede estar vacío." };
    sets.push(`label = $${i++}`);
    vals.push(label);
  }
  if (input.holder !== undefined) {
    const holder = input.holder.trim();
    if (!holder) return { ok: false, error: "El titular no puede estar vacío." };
    sets.push(`holder = $${i++}`);
    vals.push(holder.toUpperCase());
  }
  if (input.frozen !== undefined) {
    sets.push(`frozen = $${i++}`);
    vals.push(Boolean(input.frozen));
  }
  if (!sets.length) return { ok: true };
  vals.push(userId, cardId);
  const res = await pool.query(`UPDATE cards SET ${sets.join(", ")} WHERE user_id = $${i++} AND id = $${i}`, vals);
  if (!res.rowCount) return { ok: false, error: "Tarjeta no encontrada." };
  return { ok: true };
}

/** Deletes a card the user owns. Keeps at least one card. */
export async function deleteCard(userId: string, cardId: string): Promise<OpResult> {
  const count = await pool.query("SELECT count(*)::int AS n FROM cards WHERE user_id = $1", [userId]);
  if (Number(count.rows[0].n) <= 1) return { ok: false, error: "Debes conservar al menos una tarjeta." };
  const res = await pool.query("DELETE FROM cards WHERE user_id = $1 AND id = $2", [userId, cardId]);
  if (!res.rowCount) return { ok: false, error: "Tarjeta no encontrada." };
  return { ok: true };
}

async function getBalance(userId: string): Promise<number> {
  const res = await pool.query("SELECT balance FROM users WHERE id = $1", [userId]);
  return res.rowCount ? Number(res.rows[0].balance) : 0;
}

/** Outgoing payment: records a negative transaction and lowers the balance. */
export async function sendMoney(
  userId: string,
  input: { description: string; icon: string; amount: number },
): Promise<OpResult<{ balance: number }>> {
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: "Introduce un importe válido." };
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query("SELECT balance FROM users WHERE id = $1 FOR UPDATE", [userId]);
    if (!res.rowCount) {
      await client.query("ROLLBACK");
      return { ok: false, error: "Cuenta no encontrada." };
    }
    const balance = Number(res.rows[0].balance);
    if (amount > balance) {
      await client.query("ROLLBACK");
      return { ok: false, error: "Saldo insuficiente para esta operación." };
    }
    await client.query(
      "INSERT INTO transactions (user_id, description, icon, amount) VALUES ($1, $2, $3, $4)",
      [userId, input.description, input.icon, -amount],
    );
    const upd = await client.query(
      "UPDATE users SET balance = balance - $2 WHERE id = $1 RETURNING balance",
      [userId, amount],
    );
    await client.query("COMMIT");
    return { ok: true, data: { balance: Number(upd.rows[0].balance) } };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Incoming top-up by bank transfer (demo): records a positive transaction and raises the balance. */
export async function topUp(userId: string, amount: number): Promise<OpResult<{ balance: number }>> {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return { ok: false, error: "Introduce un importe válido." };
  if (value < MIN_TOPUP) return { ok: false, error: `El importe mínimo es ${MIN_TOPUP} €.` };
  const res = await pool.query(
    `WITH tx AS (
       INSERT INTO transactions (user_id, description, icon, amount)
       VALUES ($1, 'Recarga por transferencia', 'cuenta-de-ahorro', $2)
     )
     UPDATE users SET balance = balance + $2 WHERE id = $1 RETURNING balance`,
    [userId, value],
  );
  return { ok: true, data: { balance: Number(res.rows[0].balance) } };
}

export async function setPlan(userId: string, plan: string): Promise<OpResult> {
  const res = await pool.query("UPDATE users SET plan = $2 WHERE id = $1", [userId, plan]);
  if (!res.rowCount) return { ok: false, error: "Cuenta no encontrada." };
  return { ok: true };
}

export { getBalance };
