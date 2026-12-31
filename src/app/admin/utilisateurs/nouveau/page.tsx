import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { AdminPageHeader } from "@/components/admin/AdminPage";
import { UserForm } from "../UserForm";

export const metadata = { title: "Nouveau compte" };

export default async function NouveauComptePage() {
  await requirePermission(PERMISSIONS.USERS_MANAGE);
  return (
    <div className="max-w-xl">
      <AdminPageHeader
        title="Nouveau compte"
        description="Après la création, vous obtiendrez un lien à envoyer à la personne pour qu'elle choisisse son mot de passe."
      />
      <UserForm initial={{ fullName: "", email: "", roles: [] }} />
    </div>
  );
}
