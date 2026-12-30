import { NextResponse } from "next/server";
import { logIn, startSession, isAdminEmail } from "@/lib/auth-server";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const result = await logIn({
    email: String(body.email ?? ""),
    password: String(body.password ?? ""),
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 401 });
  await startSession(result.user.id);
  return NextResponse.json({ ok: true, admin: isAdminEmail(result.user.email) });
}
