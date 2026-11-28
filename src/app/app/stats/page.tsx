import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import StatsClient from "@/components/stats-client";

export const metadata: Metadata = { title: "Statistiques" };

export default async function StatsPage() {
  const user = await requireUser();
  return (
    <div>
      <PageHead
        icon="📊"
        title="Mes statistiques"
        desc="Activité, maîtrise par matière, badges et série — tout ce qui prouve que tu progresses, jour après jour."
      />
      <StatsClient role={user.role} />
    </div>
  );
}