import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { RiskTestBanner } from "@/components/resources/RiskTestBanner";
import { ExternalLinks } from "@/components/resources/ExternalLinks";
import { listResources } from "@/lib/repo/resources";
import { ResourcesExplorer } from "./ResourcesExplorer";

// Rafraîchi à chaque écriture admin (publishChange) ; délai de secours sinon.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Ressources éducatives",
  description:
    "Articles, vidéos, infographies et PDF pour mieux vivre avec le diabète : nutrition, activité physique, prévention et plus.",
};

export default async function RessourcesPage() {
  const resources = await listResources();
  return (
    <>
      <PageHeader
        title="Ressources & conseils"
        subtitle="S'informer pour mieux vivre avec le diabète. Certaines ressources sont disponibles hors ligne."
      />
      <div className="container-page space-y-8 py-8">
        <RiskTestBanner />
        <ResourcesExplorer resources={resources} />
        <ExternalLinks />
      </div>
    </>
  );
}
