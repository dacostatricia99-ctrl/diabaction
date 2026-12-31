import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { AdminPageHeader } from "@/components/admin/AdminPage";
import { parsePeriod } from "@/data/impact";
import { ImpactDashboard } from "@/components/impact/ImpactDashboard";
import { listMetrics } from "@/lib/repo/metrics";
import { MetricsEditor } from "./MetricsEditor";

export const metadata = { title: "Indicateurs" };

export default async function AdminIndicateursPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  await requirePermission(PERMISSIONS.METRICS_MANAGE);
  const metrics = await listMetrics();

  const period = parsePeriod((await searchParams).periode);

  return (
    <div>
      <AdminPageHeader
        title="Indicateurs d'impact"
        description="Données agrégées (jamais nominatives) alimentant le tableau de bord et les exports partenaires."
      />

      <ImpactDashboard basePath="/admin/indicateurs" period={period} />

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink/70">
          Saisie & validation des indicateurs
        </h2>
        <p className="mb-3 text-sm text-ink/70">
          Saisissez le total national cumulé à ce jour. Les partenaires le voient dès la validation ;
          laissez vide pour afficher « Non renseigné ». Les centres, départements et événements sont
          comptés automatiquement.
        </p>
        <MetricsEditor initial={metrics} />
      </section>
    </div>
  );
}
