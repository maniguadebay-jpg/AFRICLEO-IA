import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import MarketplaceClient from "@/components/marketplace-client";

export const metadata: Metadata = { title: "AI Marketplace" };

export default async function MarketplacePage() {
  await requireUser();
  return (
    <div>
      <PageHead
        icon="🛒"
        title="AI Marketplace"
        desc="Achète et vends des créations professionnelles : affiches, logos, sites, jingles, campagnes. Portefeuille en crédits FCFA, revenus à chaque vente."
      />
      <MarketplaceClient />
    </div>
  );
}