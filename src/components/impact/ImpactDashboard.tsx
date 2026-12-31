import { periodLabel, type PeriodKey } from "@/data/impact";
import { getImpact } from "@/lib/repo/impact";
import { KpiGrid } from "@/components/impact/KpiGrid";
import { BarChart } from "@/components/impact/BarChart";
import { DepartmentTable } from "@/components/impact/DepartmentTable";
import { ImpactFilters } from "@/components/impact/ImpactFilters";

/** Tableau de bord d'impact agrégé, réutilisé par l'espace partenaire et l'admin. */
export async function ImpactDashboard({ basePath, period }: { basePath: string; period: PeriodKey }) {
  const { kpis, eventsByMonth, departments } = await getImpact(period);

  return (
    <div className="space-y-6">
      <ImpactFilters basePath={basePath} period={period} />

      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink/50">
          Synthèse · {periodLabel(period)}
        </h2>
        <KpiGrid kpis={kpis} />
      </section>

      {eventsByMonth.some((m) => m.value > 0) ? (
        <BarChart title="Événements organisés par mois" unit="événement(s)" data={eventsByMonth} />
      ) : (
        <p className="card p-5 text-sm text-ink/60">Aucun événement organisé sur cette période.</p>
      )}

      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink/50">
          Centres par département
        </h2>
        <DepartmentTable rows={departments} />
      </section>
    </div>
  );
}
