import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth-server";
import { updateDeposit } from "@/lib/admin";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const result = await updateDeposit(String(body.userId ?? ""), {
    beneficiary: String(body.beneficiary ?? ""),
    bank: String(body.bank ?? ""),
    iban: String(body.iban ?? ""),
    bic: String(body.bic ?? ""),
    country: String(body.country ?? ""),
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
