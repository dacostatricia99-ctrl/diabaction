import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { publishChange } from "@/lib/publish";
import { PROGRAM_SLUG, saveChildrenProgram } from "@/lib/repo/childrenProgram";
import { parseChildrenProgramInput } from "@/lib/repo/parse";

// PUT /api/v1/admin/children-program — textes du programme enfants.
export async function PUT(req: Request) {
  const guard = await guardApi(PERMISSIONS.CHILDREN_PROGRAM_MANAGE);
  if ("response" in guard) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Requête invalide." }, { status: 400 });
  }
  const parsed = parseChildrenProgramInput(body ?? {});
  if ("error" in parsed) return NextResponse.json({ data: null, error: parsed.error }, { status: 400 });

  const change = await publishChange(() => saveChildrenProgram(parsed.input));
  if ("response" in change) return change.response;

  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "update",
    entity: "children_program",
    entityId: PROGRAM_SLUG,
  });
  return NextResponse.json({ data: { slug: PROGRAM_SLUG }, error: null });
}
