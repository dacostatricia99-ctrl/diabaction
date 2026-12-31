import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Icon } from "@/components/ui/Icon";
import { getChildrenProgram } from "@/lib/repo/childrenProgram";
import { listCenters } from "@/lib/repo/centers";

// Rafraîchi à chaque écriture admin (publishChange) ; délai de secours sinon.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const p = await getChildrenProgram();
  return { title: p.title, description: p.presentation };
}

export default async function ProgrammeEnfantsPage() {
  const p = await getChildrenProgram();
  // Centres participants : ceux cochés « Prend en charge les enfants » dans l'admin.
  const participating = (await listCenters()).filter((c) => c.handlesChildren);
  return (
    <>
      <PageHeader eyebrow="Programme enfants" title={p.title} subtitle={p.presentation} />

      <div className="container-page py-8">
        {/* Message obligatoire */}
        <p className="mb-8 rounded-card bg-accent px-5 py-4 font-semibold text-white">
          {p.notice}
        </p>

        <div className="grid gap-8 lg:grid-cols-2">
          <Block title="Critères d'éligibilité" items={p.eligibilityCriteria} icon="check" />
          <Block title="Services inclus" items={p.includedServices} icon="check" />
          <Block title="Procédure d'inscription" items={p.registrationProcedure} ordered icon="arrow" />
          <Block title="Documents requis" items={p.requiredDocuments} icon="book" />
        </div>

        <section className="mt-10">
          <h2 className="text-lg font-extrabold text-ink">Centres participants</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {participating.map((c) => (
                <li key={c.slug} className="card p-4">
                  <Link href={`/centres/${c.slug}`} className="font-bold text-ink hover:text-primary">
                    {c.name}
                  </Link>
                  <p className="mt-1 text-sm text-ink/70">{c.address}</p>
                </li>
            ))}
          </ul>
        </section>

        {p.faq.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-extrabold text-ink">Questions fréquentes</h2>
            <div className="mt-3 space-y-3">
              {p.faq.map((item, i) => (
                <details key={i} className="card p-4">
                  <summary className="cursor-pointer font-semibold text-ink">{item.q}</summary>
                  <p className="mt-2 whitespace-pre-line text-sm text-ink/70">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/contact" className="btn-primary">
            <Icon name="phone" width={18} height={18} /> Contacter l'association
          </Link>
          <Link href="/centres" className="btn-outline">
            Voir les centres
          </Link>
        </div>
      </div>
    </>
  );
}

function Block({
  title,
  items,
  ordered,
  icon,
}: {
  title: string;
  items: string[];
  ordered?: boolean;
  icon: string;
}) {
  if (items.length === 0) return null;
  const ListTag = ordered ? "ol" : "ul";
  return (
    <section className="card p-5">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <ListTag className="mt-3 space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-ink/80">
            <span className="mt-0.5 text-primary">
              <Icon name={icon} width={16} height={16} />
            </span>
            {it}
          </li>
        ))}
      </ListTag>
    </section>
  );
}
