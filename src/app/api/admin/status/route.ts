import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth-server";
import { updateStatus } from "@/lib/admin";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const result = await updateStatus(String(body.userId ?? ""), String(body.status ?? ""));
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
