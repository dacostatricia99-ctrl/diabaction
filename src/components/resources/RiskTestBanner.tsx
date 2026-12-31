import { Icon } from "@/components/ui/Icon";
import { externalResources } from "@/data/demo";

/** Appel à l'action vers le test de risque du diabète de type 2 (Journée mondiale du diabète / FID). */
export function RiskTestBanner() {
  const { riskTest } = externalResources;
  return (
    <div className="card flex flex-col gap-4 border-l-4 border-accent p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-hover">
          <Icon name="heart" width={22} height={22} />
        </span>
        <div>
          <h2 className="font-extrabold text-ink">{riskTest.title}</h2>
          <p className="mt-1 text-sm text-ink/75">{riskTest.text}</p>
        </div>
      </div>
      <a href={riskTest.url} target="_blank" rel="noopener noreferrer" className="btn-primary shrink-0">
        Faire le test <Icon name="arrow" width={18} height={18} />
      </a>
    </div>
  );
}
