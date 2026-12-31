import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { publishChange } from "@/lib/publish";
import { archiveProduct } from "@/lib/repo/products";

// POST /api/v1/admin/products/:id/archive — suppression logique (:id = slug).
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await guardApi(PERMISSIONS.PRODUCTS_MANAGE);
  if ("response" in guard) return guard.response;

  const change = await publishChange(() => archiveProduct(id));
  if ("response" in change) return change.response;
  if (!change.result) return NextResponse.json({ data: null, error: "Produit introuvable." }, { status: 404 });

  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "archive",
    entity: "products",
    entityId: id,
  });
  return NextResponse.json({ data: { id, archived: true }, error: null });
}
