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
  await pool.query(`CREATE TABLE IF NOT EXISTS support_read_state (
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('client', 'admin')),
    last_read_at timestamptz NOT NULL DEFAULT '1970-01-01',
    PRIMARY KEY (user_id, role)
  )`);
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
  const read = await pool.query(
    "SELECT last_read_at FROM support_read_state WHERE user_id = $1 AND role = $2",
    [userId, admin ? "admin" : "client"],
  );
  const lastRead = read.rowCount ? read.rows[0].last_read_at : "1970-01-01";
  const unread = await pool.query(
    `SELECT count(*)::int AS count FROM support_messages
     WHERE user_id = $1
       AND sender_role = $2
       AND created_at > $3::timestamptz`,
    [userId, admin ? "client" : "admin", lastRead],
  );
  return NextResponse.json({
    unreadCount: Number(unread.rows[0]?.count ?? 0),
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

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });

  await ensureTable();
  const admin = await isAdmin();
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const userId = admin ? String(body.userId ?? "") : user.id;
  if (!userId) return NextResponse.json({ error: "Falta el usuario." }, { status: 400 });
  if (admin) {
    const owner = await pool.query("SELECT 1 FROM users WHERE id = $1", [userId]);
    if (!owner.rowCount) return NextResponse.json({ error: "Cliente no encontrado." }, { status: 404 });
  }

  await pool.query(
    `INSERT INTO support_read_state (user_id, role, last_read_at)
     VALUES ($1, $2, now())
     ON CONFLICT (user_id, role)
     DO UPDATE SET last_read_at = now()`,
    [userId, admin ? "admin" : "client"],
  );
  return NextResponse.json({ ok: true });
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
