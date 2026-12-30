import { prisma, dbEnabled } from "@/lib/db";
import { centers as demoCenters, type Center, type CoverageLevel } from "@/data/demo";
import { demoTable, insert, patch } from "@/lib/repo/demoStore";
import { InputError } from "@/lib/repo/errors";
import { uniqueDbSlug, uniqueSlug } from "@/lib/slug";

// Repository Centres — Prisma si la persistance est active, sinon overlay mémoire
// (mode démo). Base active : les erreurs remontent, sans repli sur la démo. Les
// pages publiques gardent alors leur dernière version valide en cache.

type StoredCenter = Center & { archived?: boolean };

/** Champs éditables d'un centre (création / modification). */
export type CenterInput = {
  name: string;
  description: string;
  address: string;
  city: string;
  department: string;
  lat: number;
  lng: number;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  services: string[];
  coverageLevel: CoverageLevel;
  handlesChildren: boolean;
  isOpen: boolean;
  products: string[];
};

function store(): StoredCenter[] {
  return demoTable<StoredCenter>("__diabCenters", demoCenters);
}

type DbCenter = {
  slug: string;
  name: string;
  description: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  coverageLevel: string;
  handlesChildren: boolean;
  isOpen: boolean;
  openingHours: unknown;
  city: { name: string; department: { name: string } | null } | null;
  services: { service: { name: string } }[];
  products: { product: { slug: string; deletedAt: Date | null } }[];
};

function toCenter(c: DbCenter): Center {
  return {
    slug: c.slug,
    name: c.name,
    description: c.description ?? "",
    address: c.address ?? "",
    city: c.city?.name ?? "",
    department: c.city?.department?.name ?? "",
    lat: c.lat ?? 0,
    lng: c.lng ?? 0,
    phone: c.phone ?? "",
    whatsapp: c.whatsapp ?? "",
    email: c.email ?? "",
    hours: (c.openingHours as { texte?: string } | null)?.texte ?? "",
    services: c.services.map((s) => s.service.name),
    coverageLevel: c.coverageLevel as CoverageLevel,
    handlesChildren: c.handlesChildren,
    isOpen: c.isOpen,
    products: c.products.filter((p) => !p.product.deletedAt).map((p) => p.product.slug),
  };
}

const include = {
  city: { include: { department: true } },
  services: { include: { service: true } },
  products: { include: { product: true } },
} as const;

export async function listCenters(): Promise<Center[]> {
  if (!dbEnabled()) return store().filter((c) => !c.archived);
  const rows = await prisma.center.findMany({
    where: { deletedAt: null },
    include,
    orderBy: { name: "asc" },
  });
  return rows.map((r) => toCenter(r as unknown as DbCenter));
}

export async function getCenter(slug: string): Promise<Center | undefined> {
  if (!dbEnabled()) return store().find((c) => c.slug === slug && !c.archived);
  const row = await prisma.center.findFirst({ where: { slug, deletedAt: null }, include });
  return row ? toCenter(row as unknown as DbCenter) : undefined;
}

const sameName = (name: string) => ({ equals: name, mode: "insensitive" as const });

/** Ville du référentiel, créée (avec son département) si elle n'existe pas encore. */
async function resolveCityId(name: string, department: string): Promise<string> {
  const existing = await prisma.city.findFirst({
    where: { name: sameName(name), department: { name: department }, deletedAt: null },
  });
  if (existing) return existing.id;
  const dept =
    (await prisma.department.findFirst({ where: { name: department, deletedAt: null } })) ??
    (await prisma.department.create({ data: { name: department, code: department } }));
  return (await prisma.city.create({ data: { name, departmentId: dept.id } })).id;
}

async function resolveServiceIds(names: string[]): Promise<string[]> {
  const ids = new Set<string>();
  for (const name of names) {
    const service =
      (await prisma.service.findFirst({ where: { name: sameName(name), deletedAt: null } })) ??
      (await prisma.service.create({ data: { name } }));
    ids.add(service.id);
  }
  return [...ids];
}

async function resolveProducts(slugs: string[]) {
  const known = await prisma.product.findMany({
    where: { deletedAt: null },
    select: { id: true, slug: true, status: true },
    orderBy: { slug: "asc" },
  });
  const unknown = slugs.filter((s) => !known.some((p) => p.slug === s));
  if (unknown.length) {
    throw new InputError(
      `Produit inconnu : ${unknown.join(", ")}. Valeurs possibles : ${known.map((p) => p.slug).join(", ")}.`
    );
  }
  return known.filter((p) => slugs.includes(p.slug));
}

/** Colonnes et liens communs à la création et à la modification. */
async function dbData(input: CenterInput) {
  // Produits d'abord : une saisie refusée ne doit créer ni ville ni service.
  const products = await resolveProducts(input.products);
  const cityId = await resolveCityId(input.city, input.department);
  const serviceIds = await resolveServiceIds(input.services);
  return {
    columns: {
      name: input.name,
      description: input.description,
      address: input.address,
      cityId,
      lat: input.lat,
      lng: input.lng,
      phone: input.phone,
      whatsapp: input.whatsapp,
      email: input.email,
      openingHours: { texte: input.hours },
      coverageLevel: input.coverageLevel,
      handlesChildren: input.handlesChildren,
      isOpen: input.isOpen,
    },
    services: serviceIds.map((serviceId) => ({ serviceId })),
    products: products.map((p) => ({ productId: p.id, status: p.status })),
  };
}

/** Création d'un centre. Retourne le slug créé. */
export async function createCenter(input: CenterInput): Promise<string> {
  if (!dbEnabled()) {
    const slug = uniqueSlug(input.name, store().map((c) => c.slug));
    insert(store(), { ...input, slug });
    return slug;
  }
  const { columns, services, products } = await dbData(input);
  const slug = await uniqueDbSlug(input.name, (prefix) =>
    prisma.center.findMany({ where: { slug: { startsWith: prefix } }, select: { slug: true } })
  );
  await prisma.center.create({
    data: { slug, ...columns, services: { create: services }, products: { create: products } },
  });
  return slug;
}

/** Modification d'un centre. Retourne true si trouvé/modifié. */
export async function updateCenter(slug: string, input: CenterInput): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, input) !== undefined;
  const existing = await prisma.center.findFirst({ where: { slug, deletedAt: null }, select: { id: true } });
  if (!existing) return false;
  const { columns, services, products } = await dbData(input);
  await prisma.center.update({
    where: { id: existing.id },
    data: {
      ...columns,
      services: { deleteMany: {}, create: services },
      products: { deleteMany: {}, create: products },
    },
  });
  return true;
}

/** Archivage (suppression logique). Retourne true si une ligne a été modifiée. */
export async function archiveCenter(slug: string): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, { archived: true }) !== undefined;
  const res = await prisma.center.updateMany({ where: { slug, deletedAt: null }, data: { deletedAt: new Date() } });
  return res.count > 0;
}
