import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-server";
import { getCryptoWalletUrl } from "@/lib/account";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });
  }

  const walletUrl = await getCryptoWalletUrl(user.id);
  return NextResponse.json({ walletUrl });
}
