import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { AdminPageHeader } from "@/components/admin/AdminPage";
import { getUser } from "@/lib/repo/users";
import { UserForm } from "../UserForm";
import { AccountStatus, PasswordLink } from "../AccountActions";

export const metadata = { title: "Gérer un compte" };

export default async function ComptePage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePermission(PERMISSIONS.USERS_MANAGE);
  const { id } = await params;
  const user = await getUser(id);
  if (!user) notFound();

  return (
    <div className="max-w-xl space-y-4">
      <Link href="/admin/utilisateurs" className="text-sm font-semibold text-primary">
        ← Tous les comptes
      </Link>
      <AdminPageHeader title={user.fullName || "Sans nom"} description={user.email} />
      {user.active && <PasswordLink id={user.id} hasPassword={user.hasPassword} />}
      <UserForm id={user.id} initial={{ fullName: user.fullName, email: user.email, roles: user.roles }} />
      {user.id !== me.id && <AccountStatus id={user.id} name={user.fullName || user.email} active={user.active} />}
    </div>
  );
}
