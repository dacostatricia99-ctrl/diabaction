import { Icon } from "@/components/ui/Icon";
import { externalResources } from "@/data/demo";

/** Liens vers les ressources de référence de la Fédération Internationale du Diabète. */
export function ExternalLinks() {
  return (
    <section>
      <h2 className="text-lg font-extrabold text-ink">Ressources de référence</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {externalResources.links.map((l) => (
          <li key={l.url}>
            <a
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card flex h-full items-start gap-3 p-4 hover:shadow-float"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Icon name="book" width={20} height={20} />
              </span>
              <span>
                <span className="block font-bold text-ink">{l.title}</span>
                <span className="text-sm text-ink/70">{l.text}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Ouvrir le site <Icon name="arrow" width={14} height={14} />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
