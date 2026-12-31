import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS, ROLE_LABELS } from "@/lib/rbac";
import { AdminPageHeader } from "@/components/admin/AdminPage";
import { listUsers } from "@/lib/repo/users";
import { fullDate } from "@/lib/format";

export const metadata = { title: "Utilisateurs" };

// Réservé SUPER_ADMIN (users.manage).
export default async function AdminUtilisateursPage() {
  const me = await requirePermission(PERMISSIONS.USERS_MANAGE);
  const users = await listUsers();

  return (
    <div>
      <AdminPageHeader
        title="Utilisateurs"
        description="Comptes pouvant se connecter au site, avec leurs rôles. Réservé au super-administrateur."
        action={
          <Link href="/admin/utilisateurs/nouveau" className="btn-primary">
            Nouveau compte
          </Link>
        }
      />
      <ul className="space-y-3">
        {users.map((u) => (
          <li key={u.id} className={`card flex flex-wrap items-center justify-between gap-3 p-4 ${u.active ? "" : "opacity-60"}`}>
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                {u.fullName || "Sans nom"}
                {u.id === me.id && <span className="font-normal text-ink/70"> (vous)</span>}
              </p>
              <p className="break-all text-sm text-ink/70">{u.email}</p>
              <p className="mt-1 text-sm text-ink/70">{u.roles.map((r) => ROLE_LABELS[r]).join(", ") || "Aucun rôle"}</p>
              <p className="mt-1 text-xs text-ink/70">
                {!u.active
                  ? "Compte désactivé"
                  : !u.hasPassword
                  ? "Mot de passe pas encore choisi"
                  : u.lastLoginAt
                  ? `Dernière connexion le ${fullDate(u.lastLoginAt)}`
                  : "Aucune connexion enregistrée"}
              </p>
            </div>
            <Link href={`/admin/utilisateurs/${u.id}`} className="btn-outline">
              Gérer
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
