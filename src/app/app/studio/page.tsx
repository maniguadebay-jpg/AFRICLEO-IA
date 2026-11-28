import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import StudioClient from "@/components/studio-client";

export const metadata: Metadata = { title: "Studio IA" };

export default async function StudioPage() {
  const user = await requireUser();
  return (
    <div>
      <PageHead
        icon="🎨"
        title="Studio IA"
        desc="Affiches, logos, publicités, réseaux sociaux, sites web, scripts vidéo, voix off, jingles et missions d'agent — production pro, spéciale Afrique."
      />
      <StudioClient plan={user.plan} />
    </div>
  );
}