import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import BillingClient from "@/components/billing-client";

export const metadata: Metadata = { title: "Abonnement & facturation" };

export default async function AbonnementPage() {
  const user = await requireUser();
  return (
    <div>
      <PageHead
        icon="💳"
        title="Abonnement & facturation"
        desc="Des offres simples en FCFA, payables par Orange Money, MTN MoMo, Wave ou carte. Sans engagement, annulable à tout moment."
      />
      <BillingClient currentPlan={user.plan} />
    </div>
  );
}