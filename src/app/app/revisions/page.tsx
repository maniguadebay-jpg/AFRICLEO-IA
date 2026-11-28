import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import RevisionsClient from "@/components/revisions-client";

export const metadata: Metadata = { title: "Révisions" };

export default async function RevisionsPage() {
  await requireUser();
  return (
    <div>
      <PageHead
        icon="🧠"
        title="Révisions intelligentes"
        desc="Répétition espacée (SM-2) : chaque fiche revient juste avant que tu ne l'oublies. Mode vocal et hors-ligne inclus."
      />
      <RevisionsClient />
    </div>
  );
}