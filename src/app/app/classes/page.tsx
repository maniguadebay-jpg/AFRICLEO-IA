import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import ClassesClient from "@/components/classes-client";

export const metadata: Metadata = { title: "Mes classes" };

export default async function ClassesPage() {
  await requireUser();
  return (
    <div>
      <PageHead
        icon="🏫"
        title="Classes virtuelles"
        desc="Enseignants : créez une classe, partagez vos cours et suivez la progression de chaque élève. Élèves : rejoignez avec un code et importez les cours de votre prof."
      />
      <ClassesClient />
    </div>
  );
}