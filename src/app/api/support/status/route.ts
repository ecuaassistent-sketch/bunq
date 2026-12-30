import { NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth-server";
import { pool } from "@/lib/db";

async function ensureTables() {
  await pool.query(`CREATE TABLE IF NOT EXISTS support_presence (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    last_seen_at timestamptz NOT NULL DEFAULT now()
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
  await pool.query(`CREATE TABLE IF NOT EXISTS support_read_state (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('client', 'admin')),
    last_read_at timestamptz NOT NULL DEFAULT '1970-01-01',
    PRIMARY KEY (user_id, role)
  )`);
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  await ensureTables();
  const result = await pool.query(`
    SELECT u.id,
      (p.last_seen_at > now() - interval '45 seconds') AS online,
      COALESCE((
        SELECT count(*)::int
        FROM support_messages sm
        LEFT JOIN support_read_state rs
          ON rs.user_id = sm.user_id AND rs.role = 'admin'
        WHERE sm.user_id = u.id
          AND sm.sender_role = 'client'
          AND sm.created_at > COALESCE(rs.last_read_at, '1970-01-01')
      ), 0) AS unread
    FROM users u
    LEFT JOIN support_presence p ON p.user_id = u.id
  `);
  return NextResponse.json({
    users: result.rows.map((r) => ({
      id: String(r.id),
      online: Boolean(r.online),
      unreadCount: Number(r.unread ?? 0),
    })),
  });
}
