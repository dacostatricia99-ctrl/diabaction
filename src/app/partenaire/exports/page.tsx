import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { Icon } from "@/components/ui/Icon";
import { parsePeriod, periodLabel } from "@/data/impact";
import { ImpactFilters } from "@/components/impact/ImpactFilters";

export const metadata: Metadata = { title: "Exports" };

export default async function PartenaireExportsPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  await requirePermission(PERMISSIONS.REPORTS_EXPORT, "/partenaire");

  const period = parsePeriod((await searchParams).periode);

  const qs = `periode=${period}`;

  return (
    <div className="max-w-2xl">
      <h2 className="text-lg font-bold text-ink">Exporter un rapport d'impact</h2>
      <p className="mt-1 text-sm text-ink/70">
        Choisissez la période, puis exportez les données agrégées. Chaque export est
        enregistré dans le journal d'audit.
      </p>

      <div className="mt-4">
        <ImpactFilters basePath="/partenaire/exports" period={period} />
      </div>

      <p className="mt-4 text-sm text-ink/70">
        Sélection : <span className="font-semibold text-ink">{periodLabel(period)}</span>
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <a
          href={`/api/v1/partner/export?format=csv&${qs}`}
          className="card flex items-center gap-3 p-5 transition-shadow hover:shadow-float"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Icon name="book" width={20} height={20} />
          </span>
          <span>
            <span className="block font-bold text-ink">Excel / CSV</span>
            <span className="block text-sm text-ink/70">Tableur des indicateurs agrégés</span>
          </span>
        </a>

        <Link
          href={`/partenaire/rapport?${qs}`}
          className="card flex items-center gap-3 p-5 transition-shadow hover:shadow-float"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Icon name="share" width={20} height={20} />
          </span>
          <span>
            <span className="block font-bold text-ink">PDF imprimable</span>
            <span className="block text-sm text-ink/70">Rapport mis en page à enregistrer en PDF</span>
          </span>
        </Link>
      </div>
    </div>
  );
}
