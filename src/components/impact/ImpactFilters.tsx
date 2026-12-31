"use client";

import { useRouter } from "next/navigation";
import { periods } from "@/data/impact";

/** Filtre de période, porté par l'URL (rendu refait côté serveur). Fonctionne
 *  aussi via le bouton « Appliquer » sans JS. */
export function ImpactFilters({ basePath, period }: { basePath: string; period: string }) {
  const router = useRouter();

  return (
    <form action={basePath} method="get" className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-semibold text-ink">Période</span>
        <select
          name="periode"
          defaultValue={period}
          onChange={(e) => router.push(`${basePath}?periode=${e.target.value}`)}
          className="min-h-[44px] rounded-lg border border-line bg-white px-3"
        >
          {periods.map((p) => (
            <option key={p.key} value={p.key}>{p.label}</option>
          ))}
        </select>
      </label>

      <noscript>
        <button type="submit" className="btn-outline">Appliquer</button>
      </noscript>
    </form>
  );
}
