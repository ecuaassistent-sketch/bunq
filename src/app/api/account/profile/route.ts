import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { pool } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sesión no válida. Inicia sesión de nuevo." }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim();

  if (name.length < 2 || name.length > 60) {
    return NextResponse.json({ error: "El nombre debe tener entre 2 y 60 caracteres." }, { status: 400 });
  }

  const result = await pool.query(
    "UPDATE users SET name = $1 WHERE id = $2 RETURNING name",
    [name, user.id],
  );

  if (!result.rowCount) {
    return NextResponse.json({ error: "No se encontró tu cuenta." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, name: String(result.rows[0].name) });
}
