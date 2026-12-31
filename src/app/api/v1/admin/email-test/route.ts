import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { sendTestEmail } from "@/lib/teamEmail";

// POST /api/v1/admin/email-test — envoie un email de test à l'équipe.
export async function POST() {
  const guard = await guardApi(PERMISSIONS.PLATFORM_CONFIGURE);
  if ("response" in guard) return guard.response;

  const result = await sendTestEmail();
  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "email_test",
    entity: "settings",
    changes: { ok: result.ok },
  });
  if (!result.ok) return NextResponse.json({ data: null, error: result.error }, { status: 502 });
  return NextResponse.json({ data: { sent: true }, error: null });
}
