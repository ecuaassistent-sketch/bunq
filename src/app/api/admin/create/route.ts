import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth-server";
import { createClient } from "@/lib/admin";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const result = await createClient({
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    password: String(body.password ?? ""),
    plan: body.plan ? String(body.plan) : undefined,
    balance: body.balance != null ? Number(body.balance) : undefined,
    status: body.status ? String(body.status) : undefined,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true, id: result.data?.id });
}
