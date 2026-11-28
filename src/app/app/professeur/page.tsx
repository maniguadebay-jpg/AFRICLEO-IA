import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import ChatClient from "@/components/chat-client";

export const metadata: Metadata = { title: "Professeur IA" };

export default async function ProfesseurPage() {
  const user = await requireUser();
  return (
    <div>
      <PageHead
        icon="🎓"
        title="Mon professeur IA"
        desc="8 assistants spécialisés : professeur vocal, examinateur, coach mémoire, traducteur africain, orientation, business, agent et créateur de cours."
      />
      <ChatClient plan={user.plan} />
    </div>
  );
}