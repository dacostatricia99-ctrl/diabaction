import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resourceCategoryLabels, resourceFormatLabels, type ResourceFormat } from "@/data/demo";
import { getResource, listResources } from "@/lib/repo/resources";
import { Icon } from "@/components/ui/Icon";
import { SaveOffline } from "@/components/resources/SaveOffline";
import { RichText } from "@/components/ui/RichText";

const mediaLabels: Record<ResourceFormat, string> = {
  article: "Ouvrir le document",
  video: "Voir la vidéo",
  infographie: "Voir l'infographie",
  pdf: "Ouvrir le PDF",
};

// Rafraîchi à chaque écriture admin (publishChange) ; délai de secours sinon.
export const revalidate = 300;

export async function generateStaticParams() {
  return (await listResources()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resource = await getResource((await params).slug);
  if (!resource) return { title: "Ressource introuvable" };
  return { title: resource.title, description: resource.summary };
}

export default async function ResourceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resource = await getResource((await params).slug);
  if (!resource) notFound();

  return (
    <div className="container-page max-w-3xl py-8">
      {resource.availableOffline && <SaveOffline path={`/ressources/${resource.slug}`} />}
      <Link href="/ressources" className="text-sm font-semibold text-primary">
        ← Toutes les ressources
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="badge bg-primary-soft text-primary">{resourceCategoryLabels[resource.category]}</span>
        <span className="badge-muted">{resourceFormatLabels[resource.format]}</span>
        {resource.availableOffline && (
          <span className="badge-success inline-flex items-center gap-1">
            <Icon name="check" width={14} height={14} /> Hors ligne
          </span>
        )}
      </div>

      <h1 className="mt-3 text-2xl font-extrabold text-ink">{resource.title}</h1>
      <p className="mt-3 text-lg text-ink/75">{resource.summary}</p>

      <div className="mt-6 space-y-6 rounded-card bg-white p-6 text-ink/80 shadow-card">
        {resource.body && <RichText source={resource.body} />}
        {resource.mediaUrl && (
          <a href={resource.mediaUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
            {mediaLabels[resource.format]} <Icon name="arrow" width={18} height={18} />
          </a>
        )}
        {!resource.body && !resource.mediaUrl && <p>Cette ressource est en cours de rédaction. Revenez bientôt.</p>}
        <p className="border-t border-line pt-4 text-sm">
          Ces informations ne remplacent pas l'avis d'un professionnel de santé. Une question ?{" "}
          <Link href="/contact" className="font-semibold text-primary">
            Contactez l'association
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
