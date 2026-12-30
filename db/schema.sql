-- bunq demo — esquema de base de datos (PostgreSQL)
-- Entorno de aprendizaje/local. Las contraseñas se guardan hasheadas (bcrypt).

CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role          text NOT NULL DEFAULT 'client',
  status        text NOT NULL DEFAULT 'Pendiente',
  plan          text NOT NULL DEFAULT 'bunq Core',
  iban          text NOT NULL,
  balance       numeric(12,2) NOT NULL DEFAULT 1250,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Columnas añadidas después (idempotente para bases ya creadas).
-- Esta demo conserva también una copia en texto plano para mostrarla al administrador.
-- No usar este esquema con credenciales reales.
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_plain text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'client';
ALTER TABLE users ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'Pendiente';
-- Número de WhatsApp de contacto POR usuario, que el admin configura.
-- Es el enlace al que llega el cliente al mejorar de plan o confirmar una recarga.
ALTER TABLE users ADD COLUMN IF NOT EXISTS whatsapp text;
-- Las cuentas nuevas no tienen tarjetas: el admin las activa tras el pago del plan.
-- Al activarlas, el cliente obtiene una tarjeta bunq automática y puede añadir más.
ALTER TABLE users ADD COLUMN IF NOT EXISTS cards_enabled boolean NOT NULL DEFAULT false;
-- URL de depósito crypto asignada individualmente por el administrador.
ALTER TABLE users ADD COLUMN IF NOT EXISTS crypto_wallet_url text;

-- Movimientos (para el saldo y el historial del dashboard).
CREATE TABLE IF NOT EXISTS transactions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  description text NOT NULL,
  icon        text NOT NULL DEFAULT 'pagos',
  amount      numeric(12,2) NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS transactions_user_idx ON transactions (user_id, created_at DESC);

-- Tarjetas virtuales bunq: no se crean al registrarse. Aparecen cuando el admin
-- activa las tarjetas (cards_enabled) tras el pago del plan; el cliente puede añadir más.
CREATE TABLE IF NOT EXISTS cards (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  brand      text NOT NULL DEFAULT 'bunq',
  number     text NOT NULL,
  holder     text NOT NULL,
  expiry     text NOT NULL,
  cvv        text NOT NULL,
  label      text NOT NULL DEFAULT 'Tarjeta',
  frozen     boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Bases creadas antes permitían una sola tarjeta por usuario: quitamos esa restricción.
ALTER TABLE cards DROP CONSTRAINT IF EXISTS cards_user_id_key;
ALTER TABLE cards ADD COLUMN IF NOT EXISTS label text NOT NULL DEFAULT 'Tarjeta';
ALTER TABLE cards ADD COLUMN IF NOT EXISTS frozen boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS cards_user_idx ON cards (user_id, created_at);

-- Datos de depósito por cliente (los que ve en "Ahorrar"). El admin los edita por cliente.
-- Si un cliente no tiene fila, se usan los datos por defecto del código.
CREATE TABLE IF NOT EXISTS deposit_accounts (
  user_id     uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  beneficiary text NOT NULL,
  bank        text NOT NULL,
  iban        text NOT NULL,
  bic         text NOT NULL,
  country     text NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS dni text;
CREATE UNIQUE INDEX IF NOT EXISTS users_dni_unique_idx ON users (dni) WHERE dni IS NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS theme text NOT NULL DEFAULT 'dark';

-- Conversaciones de soporte entre cada usuario y el administrador.
CREATE TABLE IF NOT EXISTS support_messages (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender_role  text NOT NULL CHECK (sender_role IN ('client', 'admin')),
  text         text NOT NULL DEFAULT '',
  attachment_name text,
  attachment_type text,
  attachment_size integer,
  attachment_data text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS support_messages_user_idx
  ON support_messages (user_id, created_at ASC);

CREATE TABLE IF NOT EXISTS support_read_state (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('client', 'admin')),
  last_read_at timestamptz NOT NULL DEFAULT '1970-01-01',
  PRIMARY KEY (user_id, role)
);

CREATE TABLE IF NOT EXISTS support_presence (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
