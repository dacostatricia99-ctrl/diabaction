import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { AdminPageHeader } from "@/components/admin/AdminPage";
import { EntityForm } from "@/components/admin/EntityForm";
import { childrenProgramFields } from "@/lib/adminForms";
import { getChildrenProgram } from "@/lib/repo/childrenProgram";
import { listCenters } from "@/lib/repo/centers";

export const metadata = { title: "Programme enfants" };

export default async function AdminProgrammesEnfantsPage() {
  await requirePermission(PERMISSIONS.CHILDREN_PROGRAM_MANAGE);
  const p = await getChildrenProgram();
  const participating = (await listCenters()).filter((c) => c.handlesChildren);

  return (
    <div>
      <AdminPageHeader
        title="Programme enfants"
        description="Textes de la page publique du programme. Action auditée."
      />
      <EntityForm
        fields={childrenProgramFields}
        initial={{
          ...p,
          eligibilityCriteria: p.eligibilityCriteria.join("\n"),
          includedServices: p.includedServices.join("\n"),
          registrationProcedure: p.registrationProcedure.join("\n"),
          requiredDocuments: p.requiredDocuments.join("\n"),
        }}
        method="PUT"
        action="/api/v1/admin/children-program"
        backTo="/admin"
        submitLabel="Enregistrer"
        publicPage="/programme-enfants"
      />

      <section className="card mt-6 p-6 text-sm">
        <h2 className="font-bold text-ink">Centres participants</h2>
        <p className="mt-1 text-ink/70">
          La page affiche les centres cochés « Prend en charge les enfants » dans{" "}
          <Link href="/admin/centres" className="font-semibold text-primary">
            Centres
          </Link>
          .
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-ink/80">
          {participating.map((c) => (
            <li key={c.slug}>{c.name}</li>
          ))}
        </ul>
        {participating.length === 0 && <p className="mt-3 text-accent">Aucun centre coché pour le moment.</p>}
      </section>
    </div>
  );
}
