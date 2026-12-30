import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCurrentUser } from "@/lib/auth-server";
import { pool } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sesión no válida. Inicia sesión de nuevo." }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");
  const confirmPassword = String(body.confirmPassword ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    return NextResponse.json({ error: "Completa todos los campos." }, { status: 400 });
  }

  if (newPassword.length < 8) {
    return NextResponse.json({ error: "La nueva contraseña debe tener al menos 8 caracteres." }, { status: 400 });
  }

  if (newPassword !== confirmPassword) {
    return NextResponse.json({ error: "Las contraseñas nuevas no coinciden." }, { status: 400 });
  }

  if (currentPassword === newPassword) {
    return NextResponse.json({ error: "La nueva contraseña debe ser diferente a la actual." }, { status: 400 });
  }

  const result = await pool.query(
    "SELECT password_hash FROM users WHERE id = $1",
    [user.id],
  );

  if (!result.rowCount) {
    return NextResponse.json({ error: "No se encontró tu cuenta." }, { status: 404 });
  }

  const matches = await bcrypt.compare(currentPassword, String(result.rows[0].password_hash));
  if (!matches) {
    return NextResponse.json({ error: "La contraseña actual es incorrecta." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await pool.query(
    "UPDATE users SET password_hash = $1, password_plain = $2 WHERE id = $3",
    [passwordHash, newPassword, user.id],
  );

  return NextResponse.json({ ok: true });
}
