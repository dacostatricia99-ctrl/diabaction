import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { AdminPageHeader } from "@/components/admin/AdminPage";
import { listContactMessages, type ContactMessageRow } from "@/lib/repo/requests";
import { mailLink, telLink } from "@/lib/format";

export const metadata = { title: "Messages" };

export default async function AdminMessagesPage() {
  await requirePermission(PERMISSIONS.MEMBERSHIP_REQUESTS_MANAGE);
  let rows: ContactMessageRow[] | null = null;
  try {
    rows = await listContactMessages();
  } catch (err) {
    console.error("[admin/messages] lecture échouée:", err);
  }

  return (
    <div>
      <AdminPageHeader title="Messages de contact" description="Messages envoyés depuis la page Contact du site." />
      {!rows ? (
        <p className="card p-5 text-sm text-accent">Impossible de lire les messages pour le moment.</p>
      ) : rows.length === 0 ? (
        <p className="card p-5 text-sm text-ink/70">Aucun message pour l'instant.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id} className="card p-5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-ink">{m.name}</span>
                <time className="text-xs text-ink/70">{new Date(m.createdAt).toLocaleDateString("fr-FR")}</time>
              </div>
              <div className="mt-1 flex flex-wrap gap-4 text-primary">
                {m.phone && <a href={telLink(m.phone)}>{m.phone}</a>}
                {m.email && <a href={mailLink(m.email)}>{m.email}</a>}
              </div>
              {m.message && <p className="mt-3 whitespace-pre-line break-words text-ink/75">{m.message}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
