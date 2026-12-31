import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { AdminPageHeader, ModulePlaceholder } from "@/components/admin/AdminPage";
import { teamEmailConfig } from "@/lib/teamEmail";
import { EmailTestButton } from "./EmailTestButton";

export const metadata = { title: "Paramètres" };

// Réservé SUPER_ADMIN (platform.configure).
export default async function AdminParametresPage() {
  await requirePermission(PERMISSIONS.PLATFORM_CONFIGURE);
  const { apiKey, recipients } = teamEmailConfig();
  return (
    <div>
      <AdminPageHeader title="Paramètres" description="Configuration de la plateforme (réservé au super-administrateur)." />
      <section className="card mb-6 p-5">
        <h2 className="font-bold text-ink">Alertes email</h2>
        <p className="mt-1 text-sm text-ink/70">
          {apiKey
            ? `Un email est envoyé à ${recipients.join(", ")} à chaque adhésion ou message de contact.`
            : "Désactivées : ajoutez la clé RESEND_API_KEY dans Vercel, puis redéployez le site."}
        </p>
        {apiKey && <EmailTestButton />}
      </section>
      <ModulePlaceholder note="Coordonnées de contact, langues, intégrations, et configuration des notifications push (version future)." />
    </div>
  );
}
