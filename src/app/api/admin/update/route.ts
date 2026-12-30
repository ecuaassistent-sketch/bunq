import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth-server";
import { updateClient } from "@/lib/admin";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const userId = String(body.userId ?? "");
  if (!userId) return NextResponse.json({ error: "Falta el usuario." }, { status: 400 });

  const result = await updateClient(userId, {
    name: body.name != null ? String(body.name) : undefined,
    email: body.email != null ? String(body.email) : undefined,
    plan: body.plan != null ? String(body.plan) : undefined,
    status: body.status != null ? String(body.status) : undefined,
    role: body.role != null ? String(body.role) : undefined,
    balance: body.balance != null ? Number(body.balance) : undefined,
    iban: body.iban != null ? String(body.iban) : undefined,
    whatsapp: body.whatsapp != null ? String(body.whatsapp) : undefined,
    cards_enabled: body.cardsEnabled != null ? Boolean(body.cardsEnabled) : undefined,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
