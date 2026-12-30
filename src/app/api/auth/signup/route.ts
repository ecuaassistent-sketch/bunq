import { NextResponse } from "next/server";
import { signUp, startSession } from "@/lib/auth-server";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const identifier = String(body.identifier ?? body.email ?? "");
  const result = await signUp({
    name: String(body.name ?? ""),
    identifier,
    password: String(body.password ?? ""),
    plan: String(body.plan ?? "bunq Core"),
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  await startSession(result.user.id);
  return NextResponse.json({ ok: true });
}
