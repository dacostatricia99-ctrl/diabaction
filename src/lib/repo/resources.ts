import { dbEnabled, prisma } from "@/lib/db";
import {
  resources as demoResources,
  type Resource,
  type ResourceSummary,
  type ResourceCategory,
  type ResourceFormat,
} from "@/data/demo";
import { demoTable, insert, patch } from "@/lib/repo/demoStore";
import { uniqueDbSlug, uniqueSlug } from "@/lib/slug";

// Repository Ressources éducatives — overlay mémoire en mode démo.

type StoredResource = Resource & { archived?: boolean };

export type ResourceInput = {
  title: string;
  category: ResourceCategory;
  format: ResourceFormat;
  summary: string;
  readingTime?: string;
  availableOffline: boolean;
  body?: string;
  mediaUrl?: string;
};

function store(): StoredResource[] {
  return demoTable<StoredResource>("__diabResources", demoResources);
}

function dbData(input: ResourceInput) {
  return {
    title: input.title,
    category: input.category,
    format: input.format,
    summary: input.summary,
    readingTime: input.readingTime ?? null,
    availableOffline: input.availableOffline,
    body: input.body ?? null,
    mediaUrl: input.mediaUrl ?? null,
  };
}

type DbResource = {
  slug: string;
  title: string;
  category: string;
  format: string;
  summary: string | null;
  readingTime: string | null;
  availableOffline: boolean;
  body: string | null;
  mediaUrl: string | null;
};

function toResource(r: DbResource): Resource {
  return {
    slug: r.slug,
    title: r.title,
    category: r.category as ResourceCategory,
    format: r.format as ResourceFormat,
    summary: r.summary ?? "",
    readingTime: r.readingTime ?? undefined,
    availableOffline: r.availableOffline,
    body: r.body ?? undefined,
    mediaUrl: r.mediaUrl ?? undefined,
  };
}

function toSummary({ body, mediaUrl, ...rest }: Resource): ResourceSummary {
  return { ...rest, hasContent: Boolean(body || mediaUrl) };
}

export async function listResources(): Promise<ResourceSummary[]> {
  if (!dbEnabled()) return store().filter((r) => !r.archived).map(toSummary);
  const rows = await prisma.educationalResource.findMany({
    where: { deletedAt: null },
    orderBy: { title: "asc" },
  });
  return rows.map((r) => toSummary(toResource(r)));
}

export async function getResource(slug: string): Promise<Resource | undefined> {
  if (!dbEnabled()) return store().find((r) => r.slug === slug && !r.archived);
  const row = await prisma.educationalResource.findFirst({ where: { slug, deletedAt: null } });
  return row ? toResource(row) : undefined;
}

export async function createResource(input: ResourceInput): Promise<string> {
  if (!dbEnabled()) {
    const slug = uniqueSlug(input.title, store().map((r) => r.slug));
    insert(store(), { ...input, slug });
    return slug;
  }
  const slug = await uniqueDbSlug(input.title, (prefix) =>
    prisma.educationalResource.findMany({ where: { slug: { startsWith: prefix } }, select: { slug: true } })
  );
  await prisma.educationalResource.create({ data: { slug, ...dbData(input) } });
  return slug;
}

export async function updateResource(slug: string, input: ResourceInput): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, input) !== undefined;
  const res = await prisma.educationalResource.updateMany({ where: { slug, deletedAt: null }, data: dbData(input) });
  return res.count > 0;
}

export async function archiveResource(slug: string): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, { archived: true }) !== undefined;
  const res = await prisma.educationalResource.updateMany({ where: { slug, deletedAt: null }, data: { deletedAt: new Date() } });
  return res.count > 0;
}
