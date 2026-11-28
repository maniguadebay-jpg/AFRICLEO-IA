import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import OrientationClient from "@/components/orientation-client";

export const metadata: Metadata = { title: "Orientation professionnelle IA" };

export default async function OrientationPage() {
  await requireUser();
  return (
    <div>
      <PageHead
        icon="🧭"
        title="Orientation professionnelle IA"
        desc="Choisis tes études, grandes écoles et métiers d'avenir selon ton niveau (collège, lycée, université, pro), tes forces et les opportunités du continent."
      />
      <OrientationClient />
    </div>
  );
}