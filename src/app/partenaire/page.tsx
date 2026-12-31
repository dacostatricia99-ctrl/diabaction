import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { Icon } from "@/components/ui/Icon";
import { parsePeriod } from "@/data/impact";
import { ImpactDashboard } from "@/components/impact/ImpactDashboard";

export default async function PartenaireHome({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  await requirePermission(PERMISSIONS.DASHBOARD_VIEW_AGGREGATED, "/partenaire");

  const period = parsePeriod((await searchParams).periode);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink">Tableau de bord d'impact</h2>
          <p className="mt-1 text-sm text-ink/70">
            Données agrégées de l'action contre le diabète au Congo.
          </p>
        </div>
        <Link href="/partenaire/exports" className="btn-outline">
          <Icon name="book" width={18} height={18} /> Exporter
        </Link>
      </div>

      <ImpactDashboard basePath="/partenaire" period={period} />

      <p className="mt-6 rounded-card border border-line bg-primary-soft px-4 py-3 text-xs text-ink/80">
        Centres et événements : contenus publiés sur le site. Autres indicateurs : totaux nationaux
        validés par l'équipe Diabaction. Aucune donnée nominative ou médicale individuelle.
      </p>
    </div>
  );
}
