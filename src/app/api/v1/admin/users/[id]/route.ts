import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS, ROLES } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { saveChange } from "@/lib/publish";
import { updateUser } from "@/lib/repo/users";
import { parseUserInput } from "@/lib/repo/parse";

// PUT /api/v1/admin/users/:id — nom, email et rôles d'un compte.
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await guardApi(PERMISSIONS.USERS_MANAGE);
  if ("response" in guard) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Requête invalide." }, { status: 400 });
  }
  const parsed = parseUserInput(body);
  if ("error" in parsed) return NextResponse.json({ data: null, error: parsed.error }, { status: 400 });
  // Garantit qu'il reste toujours un super-administrateur.
  if (id === guard.user.id && !parsed.input.roles.includes(ROLES.SUPER_ADMIN)) {
    return NextResponse.json(
      { data: null, error: "Vous ne pouvez pas retirer votre propre rôle de super-administrateur." },
      { status: 400 }
    );
  }

  const change = await saveChange(() => updateUser(id, parsed.input));
  if ("response" in change) return change.response;
  if (!change.result) return NextResponse.json({ data: null, error: "Compte introuvable." }, { status: 404 });

  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "update",
    entity: "users",
    entityId: id,
    changes: { roles: parsed.input.roles },
  });
  return NextResponse.json({ data: { id }, error: null });
}
