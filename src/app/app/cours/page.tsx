import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import CoursesClient from "@/components/courses-client";

export const metadata: Metadata = { title: "Mes cours" };

export default async function CoursPage() {
  const user = await requireUser();
  return (
    <div>
      <PageHead
        icon="📚"
        title="Mes cours & documents"
        desc="Importe tes leçons en texte ou en photo : l'IA les transforme en cours interactifs, fiches de révision et examens blancs."
      />
      <CoursesClient plan={user.plan} defaultLevel={user.level} />
    </div>
  );
}