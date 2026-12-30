import { notFound, redirect } from "next/navigation";
import "@/components/sites/bunq/bunq.css";
import { getCurrentUser, isAdminEmail } from "@/lib/auth-server";
import { ACCOUNT_STATUSES, getClient, getClientCards } from "@/lib/admin";
import { LINKS } from "@/components/sites/bunq/data";
import { DEPOSIT_ACCOUNT } from "@/components/sites/bunq/bankDetails";
import { ALL_PLANS } from "@/components/sites/bunq/planTheme";
import { ClientDetailView } from "@/components/sites/bunq/admin/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminClientPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect(LINKS.login);
  if (!isAdminEmail(user.email)) redirect(LINKS.dashboard);

  const { id } = await params;
  const client = await getClient(id);
  if (!client) notFound();

  const cards = await getClientCards(id);

  return (
    <ClientDetailView
      client={client}
      cards={cards}
      statuses={[...ACCOUNT_STATUSES]}
      planNames={ALL_PLANS.map((p) => p.name)}
      defaultDeposit={DEPOSIT_ACCOUNT}
    />
  );
}
