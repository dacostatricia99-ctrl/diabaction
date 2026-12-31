import type { MetadataRoute } from "next";
import { listCenters } from "@/lib/repo/centers";
import { listPublishedEvents } from "@/lib/repo/events";
import { listProducts } from "@/lib/repo/products";
import { listResources } from "@/lib/repo/resources";

// Généré à la demande : hors layout, il échappe à l'invalidation de publishChange.
export const dynamic = "force-dynamic";

const BASE = "https://diabaction.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [centers, events, products, resources] = await Promise.all([
    listCenters(),
    listPublishedEvents(),
    listProducts(),
    listResources(),
  ]);
  const staticRoutes = [
    "",
    "/centres",
    "/evenements",
    "/programme-enfants",
    "/produits",
    "/ressources",
    "/devenir-membre",
    "/contact",
    "/a-propos",
  ].map((path) => ({ url: `${BASE}${path}`, lastModified: new Date() }));

  const contentRoutes = [
    ...centers.map((c) => `/centres/${c.slug}`),
    ...events.map((e) => `/evenements/${e.slug}`),
    ...products.map((p) => `/produits/${p.slug}`),
    ...resources.map((r) => `/ressources/${r.slug}`),
  ].map((path) => ({ url: `${BASE}${path}`, lastModified: new Date() }));

  return [...staticRoutes, ...contentRoutes];
}
