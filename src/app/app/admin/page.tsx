import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import AdminClient from "@/components/admin-client";

export const metadata: Metadata = { title: "Administration" };

export default async function AdminPage() {
  await requireAdmin();
  return (
    <div>
      <PageHead
        icon="🛡️"
        title="Administration générale"
        desc="Vue plateforme : utilisateurs, revenus récurrents estimés, usage des studios et paiements. Réservé au rôle administrateur."
      />
      <AdminClient />
    </div>
  );
}