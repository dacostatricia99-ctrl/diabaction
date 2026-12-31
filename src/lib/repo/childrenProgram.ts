import { dbEnabled, prisma } from "@/lib/db";
import { childrenProgram as defaults, type ChildrenProgram } from "@/data/demo";

// Repository Programme enfants — un seul programme. Sans ligne en base, les
// textes d'origine (`src/data/demo.ts`) restent affichés jusqu'à la première
// modification dans l'admin.

export const PROGRAM_SLUG = "programme-enfants";

const g = globalThis as { __diabProgram?: ChildrenProgram };

const lines = (v: string | null) => (v ?? "").split("\n").filter(Boolean);
const strings = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
const faqItems = (v: unknown): ChildrenProgram["faq"] =>
  Array.isArray(v) ? v.map((x) => ({ q: String(x?.q ?? ""), a: String(x?.a ?? "") })).filter((x) => x.q) : [];

export async function getChildrenProgram(): Promise<ChildrenProgram> {
  if (!dbEnabled()) return g.__diabProgram ?? defaults;
  const row = await prisma.childrenProgram.findFirst({ where: { slug: PROGRAM_SLUG, deletedAt: null } });
  if (!row) return defaults;
  return {
    title: row.title,
    notice: row.notice,
    presentation: row.presentation ?? "",
    eligibilityCriteria: lines(row.eligibilityCriteria),
    includedServices: lines(row.includedServices),
    registrationProcedure: lines(row.registrationProcedure),
    requiredDocuments: strings(row.requiredDocuments),
    faq: faqItems(row.faq),
  };
}

export async function saveChildrenProgram(input: ChildrenProgram): Promise<void> {
  if (!dbEnabled()) {
    g.__diabProgram = input;
    return;
  }
  const data = {
    title: input.title,
    notice: input.notice,
    presentation: input.presentation,
    eligibilityCriteria: input.eligibilityCriteria.join("\n"),
    includedServices: input.includedServices.join("\n"),
    registrationProcedure: input.registrationProcedure.join("\n"),
    requiredDocuments: input.requiredDocuments,
    faq: input.faq,
    deletedAt: null,
  };
  await prisma.childrenProgram.upsert({
    where: { slug: PROGRAM_SLUG },
    update: data,
    create: { slug: PROGRAM_SLUG, ...data },
  });
}
