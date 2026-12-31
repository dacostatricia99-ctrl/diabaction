// Définitions du tableau de bord d'impact. Aucun chiffre ici : les valeurs viennent
// des contenus publiés et de la saisie admin (voir src/lib/repo/impact.ts).

// Périodes proposées dans les filtres.
export type PeriodKey = "12m" | "6m" | "3m";
export const periods: { key: PeriodKey; label: string; months: number }[] = [
  { key: "12m", label: "12 derniers mois", months: 12 },
  { key: "6m", label: "6 derniers mois", months: 6 },
  { key: "3m", label: "3 derniers mois", months: 3 },
];

export function parsePeriod(v: string | null | undefined): PeriodKey {
  return periods.find((p) => p.key === v)?.key ?? "12m";
}

export const periodLabel = (key: PeriodKey) => periods.find((p) => p.key === key)!.label;

/** Indicateurs saisis par l'équipe : totaux nationaux cumulés à ce jour. */
export const manualMetrics = [
  { key: "screenings_done", label: "Dépistages réalisés" },
  { key: "participants", label: "Participants" },
  { key: "children_supported", label: "Enfants accompagnés" },
  { key: "members", label: "Membres" },
  { key: "professionals_trained", label: "Professionnels formés" },
] as const;

export type ManualMetricKey = (typeof manualMetrics)[number]["key"];

export function isManualMetricKey(v: string): v is ManualMetricKey {
  return manualMetrics.some((m) => m.key === v);
}

// ——— Partenaires institutionnels (gestion admin) ———
export type PartnerStatus = "actif" | "suspendu";

export type Partner = {
  id: string;
  name: string;
  type: string;
  sector: string;
  since: string; // ISO
  status: PartnerStatus;
};

export const partnerStatusLabels: Record<PartnerStatus, string> = {
  actif: "Actif",
  suspendu: "Suspendu",
};

export const partners: Partner[] = [
  { id: "p-minsante", name: "Ministère de la Santé", type: "Institution publique", sector: "Santé", since: "2023-01-15", status: "actif" },
  { id: "p-oms", name: "Organisation mondiale de la Santé", type: "Organisation internationale", sector: "Santé publique", since: "2023-03-01", status: "actif" },
  { id: "p-mairie-bzv", name: "Mairie de Brazzaville", type: "Collectivité", sector: "Public local", since: "2024-02-10", status: "actif" },
  { id: "p-fondation", name: "Fondation Partenaire Santé", type: "Fondation", sector: "Privé", since: "2024-09-05", status: "suspendu" },
];
