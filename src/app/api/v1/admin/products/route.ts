import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { publishChange } from "@/lib/publish";
import { createProduct } from "@/lib/repo/products";
import { parseProductInput } from "@/lib/repo/parse";

// POST /api/v1/admin/products — création d'un produit.
export async function POST(req: Request) {
  const guard = await guardApi(PERMISSIONS.PRODUCTS_MANAGE);
  if ("response" in guard) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Requête invalide." }, { status: 400 });
  }
  const parsed = parseProductInput(body);
  if ("error" in parsed) return NextResponse.json({ data: null, error: parsed.error }, { status: 400 });

  const change = await publishChange(() => createProduct(parsed.input));
  if ("response" in change) return change.response;
  const slug = change.result;
  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "create",
    entity: "products",
    entityId: slug,
  });
  return NextResponse.json({ data: { slug }, error: null }, { status: 201 });
}
