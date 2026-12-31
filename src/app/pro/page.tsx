import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/rbac";
import { Icon } from "@/components/ui/Icon";

const links = [
  { href: "/centres", label: "Centres", note: "Orienter un patient", icon: "map-pin" },
  { href: "/evenements", label: "Événements", note: "Dépistages et ateliers", icon: "calendar" },
  { href: "/ressources", label: "Ressources", note: "Conseils pour les patients", icon: "book" },
];

export default async function ProHome() {
  const user = await requirePermission(PERMISSIONS.RESOURCES_VIEW_PRO, "/pro");

  return (
    <div>
      <h2 className="text-lg font-bold text-ink">Bonjour, {user.name}</h2>

      <section className="card mt-4 p-5">
        <h3 className="font-bold text-ink">Documents professionnels</h3>
        <p className="mt-1 text-sm text-ink/70">
          Aucun document, protocole ou formation n'est publié pour le moment. Pour toute demande,{" "}
          <Link href="/contact" className="font-semibold text-primary">
            contactez l'association
          </Link>
          .
        </p>
      </section>

      <h3 className="mt-6 font-bold text-ink">Sur le site public</h3>
      <section className="mt-3 grid gap-4 sm:grid-cols-3">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="card p-5 transition-shadow hover:shadow-float">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Icon name={l.icon} width={20} height={20} />
            </span>
            <p className="mt-3 font-semibold text-ink">{l.label}</p>
            <p className="text-sm text-ink/60">{l.note}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
