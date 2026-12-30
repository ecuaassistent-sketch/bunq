import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth-server";
import { updateCryptoWallet } from "@/lib/admin";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const userId = String(body.userId ?? "");
  if (!userId) return NextResponse.json({ error: "Falta el usuario." }, { status: 400 });

  const result = await updateCryptoWallet(userId, String(body.walletUrl ?? ""));
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
