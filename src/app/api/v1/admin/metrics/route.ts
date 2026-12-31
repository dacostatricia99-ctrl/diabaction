import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { isManualMetricKey } from "@/data/impact";
import { setMetric } from "@/lib/repo/metrics";

// PATCH /api/v1/admin/metrics — saisie/validation d'un indicateur agrégé.
// `value` : total national cumulé (entier), ou null pour « non renseigné ». Audité.
export async function PATCH(req: Request) {
  const guard = await guardApi(PERMISSIONS.METRICS_MANAGE);
  if ("response" in guard) return guard.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Requête invalide." }, { status: 400 });
  }

  const key = String(body.key ?? "");
  if (!isManualMetricKey(key)) {
    return NextResponse.json({ data: null, error: "Indicateur introuvable." }, { status: 404 });
  }
  const value = body.value;
  if (value !== null && !(typeof value === "number" && Number.isSafeInteger(value) && value >= 0)) {
    return NextResponse.json(
      { data: null, error: "Saisissez un nombre entier positif." },
      { status: 400 }
    );
  }
  try {
    await setMetric(key, value);
  } catch (err) {
    console.error("[admin] indicateur non enregistré:", err);
    return NextResponse.json(
      { data: null, error: "Enregistrement impossible pour le moment. Réessayez." },
      { status: 503 }
    );
  }

  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "metric_validate",
    entity: "metrics",
    entityId: key,
    changes: { value },
  });

  return NextResponse.json({ data: { key, value }, error: null });
}
