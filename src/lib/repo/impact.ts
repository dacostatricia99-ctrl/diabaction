import { periods, type PeriodKey } from "@/data/impact";
import { monthKey, monthLabel } from "@/lib/format";
import { listCenters } from "@/lib/repo/centers";
import { listAllEvents } from "@/lib/repo/events";
import { listMetrics } from "@/lib/repo/metrics";

// Agrégats du tableau de bord d'impact : centres et événements publiés, plus les
// totaux saisis par l'équipe. Jamais de donnée nominative ni médicale individuelle.

export type ImpactKpi = {
  key: string;
  label: string;
  value: number | null; // null = non renseigné
  asOf?: string | null;
};

export type DepartmentRow = { department: string; centers: number; childrenCenters: number };

export type Impact = {
  kpis: ImpactKpi[];
  eventsByMonth: { label: string; value: number }[];
  departments: DepartmentRow[];
};

/** Mois de la période, du plus ancien au mois en cours ("YYYY-MM", heure du Congo). */
function monthsOf(period: PeriodKey, now: Date): string[] {
  const [year, month] = monthKey(now.toISOString()).split("-").map(Number);
  const count = periods.find((p) => p.key === period)!.months;
  return Array.from({ length: count }, (_, i) =>
    new Date(Date.UTC(year, month - count + i, 1)).toISOString().slice(0, 7)
  );
}

export async function getImpact(period: PeriodKey): Promise<Impact> {
  const [allCenters, events, metrics] = await Promise.all([
    listCenters(),
    listAllEvents(),
    listMetrics(),
  ]);
  const now = new Date();

  // Événements ayant déjà eu lieu, hors brouillons et annulations.
  const eventsByMonth = new Map(monthsOf(period, now).map((m) => [m, 0]));
  for (const e of events) {
    const held = (e.status === "publie" || e.status === "termine") && new Date(e.startsAt) <= now;
    const month = monthKey(e.startsAt);
    if (held && eventsByMonth.has(month)) eventsByMonth.set(month, eventsByMonth.get(month)! + 1);
  }

  const centers = allCenters.filter((c) => c.isOpen);
  const departments = new Map<string, DepartmentRow>();
  for (const c of centers) {
    const department = c.department || "Non renseigné";
    const row = departments.get(department) ?? { department, centers: 0, childrenCenters: 0 };
    row.centers += 1;
    if (c.handlesChildren) row.childrenCenters += 1;
    departments.set(department, row);
  }

  return {
    kpis: [
      { key: "active_centers", label: "Centres actifs", value: centers.length },
      {
        key: "geo_coverage",
        label: "Départements couverts",
        value: new Set(centers.map((c) => c.department).filter(Boolean)).size,
      },
      {
        key: "events_count",
        label: "Événements organisés (période)",
        value: [...eventsByMonth.values()].reduce((sum, n) => sum + n, 0),
      },
      ...metrics,
    ],
    eventsByMonth: [...eventsByMonth].map(([month, value]) => ({ label: monthLabel(month), value })),
    departments: [...departments.values()].sort(
      (a, b) => b.centers - a.centers || a.department.localeCompare(b.department, "fr")
    ),
  };
}
