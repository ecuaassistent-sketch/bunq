import { redirect } from "next/navigation";
import "@/components/sites/bunq/bunq.css";
import { getCurrentUser, getTransactions, isAdminEmail } from "@/lib/auth-server";
import { getDepositAccount, ensureStarterCard, getCryptoWalletUrl } from "@/lib/account";
import { LINKS } from "@/components/sites/bunq/data";
import { DashboardClient } from "@/components/sites/bunq/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect(LINKS.login);

  const [movements, cards, deposit, cryptoWalletUrl] = await Promise.all([
    getTransactions(user.id),
    // Si el admin ya activó las tarjetas y el cliente aún no tiene ninguna,
    // se le autogenera una tarjeta bunq al entrar.
    ensureStarterCard(user.id, user.name),
    getDepositAccount(user.id),
    getCryptoWalletUrl(user.id),
  ]);

  return (
    <DashboardClient
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        iban: user.iban,
        balance: user.balance,
        status: user.status,
        whatsapp: user.whatsapp,
        cardsEnabled: user.cards_enabled,
        cryptoWalletUrl,
      }}
      movements={movements}
      cards={cards}
      deposit={deposit}
      isAdmin={isAdminEmail(user.email)}
    />
  );
}
