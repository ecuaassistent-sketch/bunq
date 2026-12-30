import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { setPlan } from "@/lib/account";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const plan = String(body.plan ?? "").trim();
  if (!plan) return NextResponse.json({ error: "Plan no válido." }, { status: 400 });
  const result = await setPlan(user.id, plan);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
