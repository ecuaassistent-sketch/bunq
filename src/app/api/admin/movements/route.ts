import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth-server";
import { addMovement, updateMovement, deleteMovement } from "@/lib/admin";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const op = String(body.op ?? "add");

  if (op === "delete") {
    const result = await deleteMovement(String(body.id ?? ""));
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const movement = {
    type: String(body.type ?? "ingreso"),
    amount: Number(body.amount ?? 0),
    description: String(body.description ?? ""),
    date: body.date ? String(body.date) : undefined,
    icon: body.icon ? String(body.icon) : undefined,
  };

  if (op === "update") {
    const result = await updateMovement(String(body.id ?? ""), movement);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const result = await addMovement(String(body.userId ?? ""), movement);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true, id: result.data?.id });
}
