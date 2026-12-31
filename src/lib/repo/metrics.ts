import { dbEnabled, prisma } from "@/lib/db";
import { manualMetrics, type ManualMetricKey } from "@/data/impact";

// Repository Indicateurs saisis — table `metrics` si la persistance est active,
// sinon mémoire. Un indicateur jamais saisi vaut `null` : aucune valeur par défaut.

export type MetricRow = {
  key: ManualMetricKey;
  label: string;
  value: number | null;
  asOf: string | null; // ISO — date de validation
};

// Marque les totaux cumulés. Les lignes d'exemple insérées par d'anciens seeds
// portent une autre période : elles sont donc ignorées.
const CUMULATIVE_START = new Date("2000-01-01T00:00:00Z");
const current = { departmentId: null, periodStart: CUMULATIVE_START, deletedAt: null };

type Entry = { value: number; asOf: string };
const g = globalThis as { __diabMetrics?: Map<string, Entry> };
const store = () => (g.__diabMetrics ??= new Map());

export async function listMetrics(): Promise<MetricRow[]> {
  let entries: Map<string, Entry>;
  if (!dbEnabled()) {
    entries = store();
  } else {
    const rows = await prisma.metric.findMany({ where: current, orderBy: { updatedAt: "asc" } });
    entries = new Map(
      rows.map((r) => [r.key, { value: Number(r.value), asOf: r.updatedAt.toISOString() }])
    );
  }
  return manualMetrics.map((m) => ({
    ...m,
    value: entries.get(m.key)?.value ?? null,
    asOf: entries.get(m.key)?.asOf ?? null,
  }));
}

/** Enregistre un total national cumulé ; `null` le retire du tableau de bord. */
export async function setMetric(key: ManualMetricKey, value: number | null): Promise<void> {
  const now = new Date();
  if (!dbEnabled()) {
    if (value === null) store().delete(key);
    else store().set(key, { value, asOf: now.toISOString() });
    return;
  }
  const where = { ...current, key };
  if (value === null) {
    await prisma.metric.updateMany({ where, data: { deletedAt: now } });
    return;
  }
  const { count } = await prisma.metric.updateMany({ where, data: { value, periodEnd: now } });
  if (count === 0) {
    await prisma.metric.create({
      data: { key, value, periodStart: CUMULATIVE_START, periodEnd: now },
    });
  }
}
