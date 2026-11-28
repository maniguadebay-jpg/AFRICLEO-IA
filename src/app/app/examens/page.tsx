import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import ExamsClient from "@/components/exams-client";

export const metadata: Metadata = { title: "Examens blancs" };

export default async function ExamensPage() {
  await requireUser();
  return (
    <div>
      <PageHead
        icon="📝"
        title="Examens blancs"
        desc="L'examinateur IA rédige des sujets depuis tes cours, chronomètre l'épreuve et corrige chaque question avec explication."
      />
      <ExamsClient />
    </div>
  );
}