import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { pool } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS theme text NOT NULL DEFAULT 'dark'");
  const result = await pool.query("SELECT theme FROM users WHERE id = $1", [user.id]);
  const theme = result.rows[0]?.theme === "light" ? "light" : "dark";
  return NextResponse.json({ theme });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const theme = body.theme === "light" ? "light" : body.theme === "dark" ? "dark" : null;
  if (!theme) return NextResponse.json({ error: "Tema no válido." }, { status: 400 });
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS theme text NOT NULL DEFAULT 'dark'");
  await pool.query("UPDATE users SET theme = $1 WHERE id = $2", [theme, user.id]);
  return NextResponse.json({ theme });
}
