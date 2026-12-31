import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { AdminPageHeader } from "@/components/admin/AdminPage";
import { requestStatusLabels } from "@/data/demo";
import { listMembershipRequests, type MembershipRequestRow } from "@/lib/repo/requests";

export const metadata = { title: "Adhésions" };

const tone: Record<string, string> = {
  nouvelle: "bg-accent-soft text-accent-hover",
  en_traitement: "bg-primary-soft text-primary",
  acceptee: "bg-success-soft text-success",
  refusee: "bg-canvas text-ink/70",
};

export default async function AdminAdhesionsPage() {
  await requirePermission(PERMISSIONS.MEMBERSHIP_REQUESTS_MANAGE);
  let rows: MembershipRequestRow[] | null = null;
  try {
    rows = await listMembershipRequests();
  } catch (err) {
    console.error("[admin/adhesions] lecture échouée:", err);
  }
  return (
    <div>
      <AdminPageHeader
        title="Demandes d'adhésion"
        description="Traitement des demandes : nouvelle → en traitement → acceptée / refusée."
      />
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-ink/70">
            <tr>
              <th className="px-4 py-3">Demandeur</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Ville</th>
              <th className="px-4 py-3">Commentaire</th>
              <th className="px-4 py-3">Reçue le</th>
              <th className="px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {!rows?.length && (
              <tr>
                <td colSpan={6} className={`px-4 py-6 ${rows ? "text-ink/70" : "text-accent"}`}>
                  {rows ? "Aucune demande pour l'instant." : "Impossible de lire les demandes pour le moment."}
                </td>
              </tr>
            )}
            {rows?.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium text-ink">{r.firstName} {r.lastName}</td>
                <td className="px-4 py-3 text-ink/70">
                  {r.phone}
                  {r.email && <span className="block">{r.email}</span>}
                </td>
                <td className="px-4 py-3 text-ink/70">{r.city ?? "—"}</td>
                <td className="max-w-xs whitespace-pre-line break-words px-4 py-3 text-ink/70">{r.comment || "—"}</td>
                <td className="px-4 py-3 text-ink/70">
                  {new Date(r.createdAt).toLocaleDateString("fr-FR")}
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${tone[r.status]}`}>{requestStatusLabels[r.status]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
