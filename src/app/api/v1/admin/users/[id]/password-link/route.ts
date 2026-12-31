import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { createPasswordToken } from "@/lib/auth/passwordLink";
import { passwordVersion } from "@/lib/auth/users";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { saveChange } from "@/lib/publish";
import { getPasswordState } from "@/lib/repo/users";

// POST /api/v1/admin/users/:id/password-link — jeton du lien de mot de passe.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await guardApi(PERMISSIONS.USERS_MANAGE);
  if ("response" in guard) return guard.response;

  const state = await saveChange(() => getPasswordState(id));
  if ("response" in state) return state.response;
  if (!state.result) return NextResponse.json({ data: null, error: "Compte introuvable ou désactivé." }, { status: 404 });

  const token = await createPasswordToken(id, passwordVersion(state.result.passwordHash));
  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "password_link",
    entity: "users",
    entityId: id,
  });
  return NextResponse.json({ data: { token }, error: null });
}
