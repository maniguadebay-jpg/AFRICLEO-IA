import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import CommunityClient from "@/components/community-client";

export const metadata: Metadata = { title: "Communauté" };

export default async function CommunautePage() {
  await requireUser();
  return (
    <div>
      <PageHead
        icon="👥"
        title="Communauté des apprenants"
        desc="Défis hebdomadaires, classement XP et entraide : révise avec des milliers d'ambitions, pas seul dans ton coin."
      />
      <CommunityClient />
    </div>
  );
}