"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { MetricRow } from "@/lib/repo/metrics";

type Row = { key: string; label: string; value: string };

/** Saisie/validation des indicateurs agrégés. Chaque validation est auditée
 *  (PATCH /api/v1/admin/metrics). Champ vide = « Non renseigné ». */
export function MetricsEditor({ initial }: { initial: MetricRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>(
    initial.map((m) => ({ key: m.key, label: m.label, value: m.value === null ? "" : String(m.value) }))
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  function setValue(key: string, value: string) {
    setRows((r) => r.map((m) => (m.key === key ? { ...m, value } : m)));
    if (saved === key) setSaved(null);
  }

  async function validate(m: Row) {
    setBusy(m.key);
    setSaved(null);
    try {
      const res = await fetch("/api/v1/admin/metrics", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: m.key, value: m.value === "" ? null : Number(m.value) }),
      });
      if (res.ok) {
        setSaved(m.key);
        router.refresh();
      } else {
        const body = await res.json().catch(() => null);
        alert(body?.error ?? "Action refusée.");
      }
    } catch {
      alert("Connexion impossible. Réessayez.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-ink/50">
          <tr>
            <th className="px-3 py-3 sm:px-4">Indicateur</th>
            <th className="px-3 py-3 sm:px-4">Valeur</th>
            <th className="px-3 py-3 sm:px-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((m) => (
            <tr key={m.key}>
              <td className="px-3 py-3 sm:px-4 font-medium text-ink">{m.label}</td>
              <td className="px-3 py-3 sm:px-4">
                <input
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  placeholder="—"
                  value={m.value}
                  onChange={(e) => setValue(m.key, e.target.value)}
                  className="min-h-[40px] w-24 rounded-lg border border-line px-2 sm:w-36 sm:px-3"
                  aria-label={`Valeur — ${m.label}`}
                />
              </td>
              <td className="px-3 py-3 sm:px-4 text-right">
                <div className="inline-flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                  {saved === m.key && <span className="text-xs font-semibold text-success">Validé</span>}
                  <button
                    type="button"
                    onClick={() => validate(m)}
                    disabled={busy === m.key}
                    className="min-h-[40px] text-sm font-semibold text-primary hover:underline"
                  >
                    {busy === m.key ? "…" : "Valider"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
