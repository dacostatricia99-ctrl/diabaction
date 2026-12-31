import type { ImpactKpi } from "@/lib/repo/impact";
import { shortDate } from "@/lib/format";

/** Grille de KPIs agrégés. Données jamais nominatives. */
export function KpiGrid({ kpis }: { kpis: ImpactKpi[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {kpis.map((k) => (
        <div key={k.key} className="card p-4">
          {k.value === null ? (
            <p className="text-base font-semibold leading-8 text-ink/70">Non renseigné</p>
          ) : (
            <p className="text-2xl font-extrabold text-primary">{k.value.toLocaleString("fr-FR")}</p>
          )}
          <p className="text-sm text-ink/70">{k.label}</p>
          {k.asOf && <p className="mt-1 text-xs text-ink/70">Total au {shortDate(k.asOf)}</p>}
        </div>
      ))}
    </div>
  );
}
