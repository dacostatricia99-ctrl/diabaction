import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { publishChange } from "@/lib/publish";
import { updateEvent } from "@/lib/repo/events";
import { parseEventInput } from "@/lib/repo/parse";

// PUT /api/v1/admin/events/:id — modification d'un événement (:id = slug).
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await guardApi(PERMISSIONS.EVENTS_MANAGE);
  if ("response" in guard) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Requête invalide." }, { status: 400 });
  }
  const parsed = parseEventInput(body);
  if ("error" in parsed) return NextResponse.json({ data: null, error: parsed.error }, { status: 400 });

  const change = await publishChange(() => updateEvent(id, parsed.input));
  if ("response" in change) return change.response;
  if (!change.result) return NextResponse.json({ data: null, error: "Événement introuvable." }, { status: 404 });

  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "update",
    entity: "events",
    entityId: id,
  });
  return NextResponse.json({ data: { slug: id }, error: null });
}
