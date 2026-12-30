import { redirect } from "next/navigation";
import "@/components/sites/bunq/bunq.css";
import { getCurrentUser, isAdminEmail } from "@/lib/auth-server";
import { ACCOUNT_STATUSES, listClients } from "@/lib/admin";
import { LINKS } from "@/components/sites/bunq/data";
import { ALL_PLANS } from "@/components/sites/bunq/planTheme";
import { AdminClient } from "@/components/sites/bunq/admin/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect(LINKS.login);
  if (!isAdminEmail(user.email)) redirect(LINKS.dashboard);

  const clients = await listClients();

  return (
    <AdminClient
      clients={clients}
      statuses={[...ACCOUNT_STATUSES]}
      planNames={ALL_PLANS.map((p) => p.name)}
    />
  );
}
