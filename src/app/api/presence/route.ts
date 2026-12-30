import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { pool } from "@/lib/db";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });

  await pool.query(`CREATE TABLE IF NOT EXISTS support_presence (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    last_seen_at timestamptz NOT NULL DEFAULT now()
  )`);
  await pool.query(
    `INSERT INTO support_presence (user_id, last_seen_at)
     VALUES ($1, now())
     ON CONFLICT (user_id) DO UPDATE SET last_seen_at = now()`,
    [user.id],
  );
  return NextResponse.json({ ok: true });
}
