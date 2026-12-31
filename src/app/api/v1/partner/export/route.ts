import { NextResponse } from "next/server";
import { guardApi } from "@/lib/auth/apiGuard";
import { PERMISSIONS } from "@/lib/rbac";
import { addAuditLog } from "@/lib/audit";
import { parsePeriod, periodLabel } from "@/data/impact";
import { getImpact, type Impact } from "@/lib/repo/impact";
import { shortDate } from "@/lib/format";

// GET /api/v1/partner/export?format=csv&periode= — export agrégé audité.
// Agrégats uniquement, jamais de données nominatives.
export async function GET(req: Request) {
  const guard = await guardApi(PERMISSIONS.REPORTS_EXPORT);
  if ("response" in guard) return guard.response;

  const period = parsePeriod(new URL(req.url).searchParams.get("periode"));

  let impact: Impact;
  try {
    impact = await getImpact(period);
  } catch (err) {
    console.error("[export] lecture des indicateurs échouée:", err);
    return NextResponse.json(
      { data: null, error: "Export indisponible pour le moment. Réessayez." },
      { status: 503 }
    );
  }

  // Construction CSV (séparateur ";" — ouverture directe dans Excel FR). BOM UTF-8.
  const row = (...cells: (string | number)[]) =>
    cells.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";");
  const lines = [
    row("Rapport d'impact Diabaction Congo"),
    row("Période", periodLabel(period), "Établi le", shortDate(new Date().toISOString())),
    "",
    row("Indicateur", "Valeur", "Total au"),
    ...impact.kpis.map((k) =>
      row(k.label, k.value ?? "Non renseigné", k.asOf ? shortDate(k.asOf) : "")
    ),
    "",
    row("Mois", "Événements organisés"),
    ...impact.eventsByMonth.map((m) => row(m.label, m.value)),
    "",
    row("Département", "Centres", "Dont accueil enfants"),
    ...impact.departments.map((d) => row(d.department, d.centers, d.childrenCenters)),
  ];

  await addAuditLog({
    actorId: guard.user.id,
    actorName: guard.user.name,
    action: "export",
    entity: "reports",
    changes: { format: "csv", period },
  });

  const body = "﻿" + lines.join("\r\n");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="impact-diabaction-${period}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
