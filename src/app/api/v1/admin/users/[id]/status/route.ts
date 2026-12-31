import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { saveChange } from "@/lib/publish";
import { setUserActive } from "@/lib/repo/users";

// POST /api/v1/admin/users/:id/status — désactive ou réactive un compte.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await guardApi(PERMISSIONS.USERS_MANAGE);
  if ("response" in guard) return guard.response;

  const body = (await req.json().catch(() => null)) as { active?: unknown } | null;
  if (typeof body?.active !== "boolean") {
    return NextResponse.json({ data: null, error: "Requête invalide." }, { status: 400 });
  }
  const { active } = body;
  if (!active && id === guard.user.id) {
    return NextResponse.json(
      { data: null, error: "Vous ne pouvez pas désactiver votre propre compte." },
      { status: 400 }
    );
  }

  const change = await saveChange(() => setUserActive(id, active));
  if ("response" in change) return change.response;
  if (!change.result) return NextResponse.json({ data: null, error: "Compte introuvable." }, { status: 404 });

  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: active ? "reactivate" : "deactivate",
    entity: "users",
    entityId: id,
  });
  return NextResponse.json({ data: { id, active }, error: null });
}
