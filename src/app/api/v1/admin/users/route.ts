import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { saveChange } from "@/lib/publish";
import { createUser } from "@/lib/repo/users";
import { parseUserInput } from "@/lib/repo/parse";

// POST /api/v1/admin/users — création d'un compte, sans mot de passe.
export async function POST(req: Request) {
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

  const change = await saveChange(() => createUser(parsed.input));
  if ("response" in change) return change.response;

  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "create",
    entity: "users",
    entityId: change.result,
    changes: { roles: parsed.input.roles },
  });
  return NextResponse.json({ data: { id: change.result }, error: null }, { status: 201 });
}
