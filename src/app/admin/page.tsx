import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { sessionCan } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/rbac";
import { AdminPageHeader } from "@/components/admin/AdminPage";
import { getImpact } from "@/lib/repo/impact";
import { KpiGrid } from "@/components/impact/KpiGrid";
import { countNewMembershipRequests } from "@/lib/repo/requests";
import { listAuditLogs } from "@/lib/audit";

export default async function AdminHome() {
  const user = await requirePermission(PERMISSIONS.CENTERS_MANAGE);
  const recentAudit = await listAuditLogs(6);
  const newRequests = await countNewMembershipRequests().catch((err) => {
    console.error("[admin] comptage des demandes échoué:", err);
    return null;
  });

  const impact = await getImpact("12m").catch((err) => {
    console.error("[admin] lecture des indicateurs échouée:", err);
    return null;
  });

  return (
    <div>
      <AdminPageHeader title={`Bonjour, ${user.name}`} description="Vue d'ensemble de la plateforme." />

      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink/70">
          Impact · 12 derniers mois
        </h2>
        {impact ? (
          <KpiGrid kpis={impact.kpis} />
        ) : (
          <p className="card p-4 text-sm text-ink/70">Indicateurs indisponibles pour le moment.</p>
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-bold text-ink">À traiter</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center justify-between">
              <span>Demandes d'adhésion nouvelles</span>
              <Link href="/admin/adhesions" className="badge bg-accent-soft text-accent-hover">{newRequests ?? "Indisponible"}</Link>
            </li>
          </ul>
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-ink">Activité récente (audit)</h2>
            {sessionCan(user, PERMISSIONS.AUDIT_LOGS_VIEW) && (
              <Link href="/admin/audit" className="text-xs font-semibold text-primary">Tout voir</Link>
            )}
          </div>
          {recentAudit.length === 0 ? (
            <p className="mt-3 text-sm text-ink/70">Aucune action enregistrée pour l'instant.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {recentAudit.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 text-ink/70">
                  <span>
                    <span className="font-semibold text-ink">{a.action}</span> · {a.entity}
                  </span>
                  <time className="text-xs text-ink/70">
                    {new Date(a.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
