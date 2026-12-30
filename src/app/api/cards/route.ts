import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { addCard, updateCard, deleteCard } from "@/lib/account";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const op = String(body.op ?? "add");

  if (op === "add") {
    const result = await addCard(user.id, user.name, body.label != null ? String(body.label) : undefined);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true, card: result.data });
  }

  if (op === "update") {
    const result = await updateCard(user.id, String(body.id ?? ""), {
      label: body.label != null ? String(body.label) : undefined,
      holder: body.holder != null ? String(body.holder) : undefined,
      frozen: body.frozen != null ? Boolean(body.frozen) : undefined,
    });
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (op === "delete") {
    const result = await deleteCard(user.id, String(body.id ?? ""));
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Operación no válida." }, { status: 400 });
}
