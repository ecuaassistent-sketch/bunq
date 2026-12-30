import { NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth-server";
import { pool } from "@/lib/db";

async function ensureTable() {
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
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });

  await ensureTable();
  const admin = await isAdmin();
  const url = new URL(req.url);
  const requestedUserId = url.searchParams.get("userId");
  const userId = admin ? requestedUserId : user.id;
  if (!userId) return NextResponse.json({ error: "Falta el usuario." }, { status: 400 });

  const result = await pool.query(
    `SELECT id, sender_role, text, attachment_name, attachment_type, attachment_size, attachment_data, created_at
     FROM support_messages WHERE user_id = $1 ORDER BY created_at ASC`,
    [userId],
  );
  return NextResponse.json({
    messages: result.rows.map((r) => ({
      id: String(r.id),
      senderRole: String(r.sender_role),
      text: String(r.text ?? ""),
      attachment: r.attachment_name
        ? {
            name: String(r.attachment_name),
            type: String(r.attachment_type ?? "application/octet-stream"),
            size: Number(r.attachment_size ?? 0),
            data: String(r.attachment_data ?? ""),
          }
        : null,
      createdAt: String(r.created_at),
    })),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });

  await ensureTable();
  const admin = await isAdmin();
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const userId = admin ? String(body.userId ?? "") : user.id;
  if (!userId) return NextResponse.json({ error: "Falta el usuario." }, { status: 400 });

  const text = String(body.text ?? "").trim();
  const attachment = body.attachment as
    | { name?: unknown; type?: unknown; size?: unknown; data?: unknown }
    | undefined;

  if (!text && !attachment) {
    return NextResponse.json({ error: "Escribe un mensaje o adjunta un archivo." }, { status: 400 });
  }

  let attachmentName: string | null = null;
  let attachmentType: string | null = null;
  let attachmentSize: number | null = null;
  let attachmentData: string | null = null;
  if (attachment) {
    attachmentName = String(attachment.name ?? "").trim().slice(0, 180);
    attachmentType = String(attachment.type ?? "").slice(0, 100);
    attachmentSize = Number(attachment.size ?? 0);
    attachmentData = String(attachment.data ?? "");
    if (!attachmentName || !attachmentData || !Number.isFinite(attachmentSize) || attachmentSize <= 0 || attachmentSize > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Archivo no válido. El máximo permitido es 5 MB." }, { status: 400 });
    }
    if (attachmentData.length > 7 * 1024 * 1024) {
      return NextResponse.json({ error: "El adjunto supera el límite permitido." }, { status: 400 });
    }
  }

  const result = await pool.query(
    `INSERT INTO support_messages
      (user_id, sender_role, text, attachment_name, attachment_type, attachment_size, attachment_data)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, sender_role, text, attachment_name, attachment_type, attachment_size, attachment_data, created_at`,
    [userId, admin ? "admin" : "client", text, attachmentName, attachmentType, attachmentSize, attachmentData],
  );
  const r = result.rows[0];
  return NextResponse.json({
    message: {
      id: String(r.id),
      senderRole: String(r.sender_role),
      text: String(r.text ?? ""),
      attachment: r.attachment_name
        ? {
            name: String(r.attachment_name),
            type: String(r.attachment_type),
            size: Number(r.attachment_size),
            data: String(r.attachment_data),
          }
        : null,
      createdAt: String(r.created_at),
    },
  });
}
