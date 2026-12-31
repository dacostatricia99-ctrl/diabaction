import type { DepartmentRow } from "@/lib/repo/impact";

/** Répartition des centres actifs par département. */
export function DepartmentTable({ rows }: { rows: DepartmentRow[] }) {
  if (rows.length === 0) {
    return <p className="card p-5 text-sm text-ink/70">Aucun centre actif pour le moment.</p>;
  }
  const total = (k: "centers" | "childrenCenters") => rows.reduce((sum, r) => sum + r[k], 0);

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-ink/70">
          <tr>
            <th className="px-4 py-3">Département</th>
            <th className="px-4 py-3 text-right">Centres</th>
            <th className="px-4 py-3 text-right">Dont accueil enfants</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r.department}>
              <td className="px-4 py-3 font-medium text-ink">{r.department}</td>
              <td className="px-4 py-3 text-right text-ink/70">{r.centers}</td>
              <td className="px-4 py-3 text-right text-ink/70">{r.childrenCenters}</td>
            </tr>
          ))}
        </tbody>
        {rows.length > 1 && (
          <tfoot className="border-t border-line font-semibold text-ink">
            <tr>
              <td className="px-4 py-3">Total</td>
              <td className="px-4 py-3 text-right">{total("centers")}</td>
              <td className="px-4 py-3 text-right">{total("childrenCenters")}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
