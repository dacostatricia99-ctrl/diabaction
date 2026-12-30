import { dbEnabled, prisma } from "@/lib/db";
import {
  products as demoProducts,
  type Product,
  type ProductCategory,
  type ProductStatus,
} from "@/data/demo";
import { demoTable, insert, patch } from "@/lib/repo/demoStore";
import { uniqueDbSlug, uniqueSlug } from "@/lib/slug";

// Repository Produits — overlay mémoire en mode démo. Le stock exact n'est jamais
// modélisé : seul le statut de disponibilité (contrainte métier).

type StoredProduct = Product & { archived?: boolean };

export type ProductInput = {
  name: string;
  category: ProductCategory;
  description: string;
  status: ProductStatus;
  indicativePrice: string;
  accessConditions: string;
  memberBenefit: string;
};

function store(): StoredProduct[] {
  return demoTable<StoredProduct>("__diabProducts", demoProducts);
}

type DbProduct = {
  slug: string;
  name: string;
  category: string;
  description: string | null;
  status: string;
  priceLabel: string | null;
  accessConditions: string | null;
  memberBenefit: string | null;
};

function toProduct(p: DbProduct): Product {
  return {
    slug: p.slug,
    name: p.name,
    category: p.category as ProductCategory,
    description: p.description ?? "",
    status: p.status as ProductStatus,
    indicativePrice: p.priceLabel ?? undefined,
    accessConditions: p.accessConditions ?? "",
    memberBenefit: p.memberBenefit ?? "",
  };
}

export async function listProducts(): Promise<Product[]> {
  if (!dbEnabled()) return store().filter((p) => !p.archived);
  const rows = await prisma.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } });
  return rows.map(toProduct);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  if (!dbEnabled()) return store().find((p) => p.slug === slug && !p.archived);
  const row = await prisma.product.findFirst({ where: { slug, deletedAt: null } });
  return row ? toProduct(row) : undefined;
}

// `indicativePrice` est un libellé éditorial (« Tarif solidaire ») : colonne `price_label`.
function dbData(input: ProductInput) {
  return {
    name: input.name,
    category: input.category,
    description: input.description,
    status: input.status,
    priceLabel: input.indicativePrice,
    accessConditions: input.accessConditions,
    memberBenefit: input.memberBenefit,
  };
}

export async function createProduct(input: ProductInput): Promise<string> {
  if (!dbEnabled()) {
    const slug = uniqueSlug(input.name, store().map((p) => p.slug));
    insert(store(), { ...input, slug });
    return slug;
  }
  const slug = await uniqueDbSlug(input.name, (prefix) =>
    prisma.product.findMany({ where: { slug: { startsWith: prefix } }, select: { slug: true } })
  );
  await prisma.product.create({ data: { slug, ...dbData(input) } });
  return slug;
}

export async function updateProduct(slug: string, input: ProductInput): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, input) !== undefined;
  const res = await prisma.product.updateMany({ where: { slug, deletedAt: null }, data: dbData(input) });
  return res.count > 0;
}

export async function archiveProduct(slug: string): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, { archived: true }) !== undefined;
  const res = await prisma.product.updateMany({ where: { slug, deletedAt: null }, data: { deletedAt: new Date() } });
  return res.count > 0;
}
