import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { sendMoney } from "@/lib/account";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const result = await sendMoney(user.id, {
    description: String(body.description ?? "Pago"),
    icon: String(body.icon ?? "pagos"),
    amount: Number(body.amount ?? 0),
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true, balance: result.data?.balance });
}
