import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    await pool.query("CREATE EXTENSION IF NOT EXISTS pgcrypto");
    await pool.query(`CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      email text NOT NULL UNIQUE,
      password_hash text NOT NULL,
      password_plain text,
      dni text,
      role text NOT NULL DEFAULT 'client',
      status text NOT NULL DEFAULT 'Pendiente',
      plan text NOT NULL DEFAULT 'bunq Core',
      iban text NOT NULL,
      balance numeric(12,2) NOT NULL DEFAULT 1250,
      whatsapp text,
      cards_enabled boolean NOT NULL DEFAULT false,
      crypto_wallet_url text,
      theme text NOT NULL DEFAULT 'dark',
      created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS password_plain text");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS dni text");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'client'");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'Pendiente'");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'bunq Core'");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS iban text");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS balance numeric(12,2) NOT NULL DEFAULT 1250");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS whatsapp text");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS cards_enabled boolean NOT NULL DEFAULT false");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS crypto_wallet_url text");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS theme text NOT NULL DEFAULT 'dark'");
    await pool.query("CREATE UNIQUE INDEX IF NOT EXISTS users_dni_unique_idx ON users (dni) WHERE dni IS NOT NULL");
    await pool.query(`CREATE TABLE IF NOT EXISTS transactions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      description text NOT NULL,
      icon text NOT NULL DEFAULT 'pagos',
      amount numeric(12,2) NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query("CREATE INDEX IF NOT EXISTS transactions_user_idx ON transactions (user_id, created_at DESC)");
    await pool.query(`CREATE TABLE IF NOT EXISTS cards (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      brand text NOT NULL DEFAULT 'bunq',
      number text NOT NULL,
      holder text NOT NULL,
      expiry text NOT NULL,
      cvv text NOT NULL,
      label text NOT NULL DEFAULT 'Tarjeta',
      frozen boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query("CREATE INDEX IF NOT EXISTS cards_user_idx ON cards (user_id, created_at)");
    await pool.query(`CREATE TABLE IF NOT EXISTS deposit_accounts (
      user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      beneficiary text NOT NULL,
      bank text NOT NULL,
      iban text NOT NULL,
      bic text NOT NULL,
      country text NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS support_messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      sender_role text NOT NULL CHECK (sender_role IN ('client', 'admin')),
      text text NOT NULL DEFAULT '',
      attachment_name text,
      attachment_type text,
      attachment_size integer,
      attachment_data text,
      created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query("CREATE INDEX IF NOT EXISTS support_messages_user_idx ON support_messages (user_id, created_at ASC)");
    await pool.query(`CREATE TABLE IF NOT EXISTS support_read_state (
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role text NOT NULL CHECK (role IN ('client', 'admin')),
      last_read_at timestamptz NOT NULL DEFAULT '1970-01-01',
      PRIMARY KEY (user_id, role)
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS support_presence (
      user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      last_seen_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query("SELECT 1");
    return NextResponse.json({ status: "ok", database: "ready" });
  } catch (error) {
    return NextResponse.json(
      { status: "error", error: error instanceof Error ? error.message : "Database unavailable" },
      { status: 503 },
    );
  }
}
