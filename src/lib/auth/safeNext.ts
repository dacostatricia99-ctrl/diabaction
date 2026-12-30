/**
 * Filtre la cible `?next=` avant redirection : seuls les chemins internes sont
 * acceptés. Bloque les URL externes (`https://…`, `//hôte`, `/\hôte`) et les
 * schémas exécutables (`javascript:`). Retourne null si la cible est refusée.
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/")) return null;
  const base = "http://internal.invalid";
  try {
    // L'analyse par URL applique les mêmes normalisations que le navigateur.
    const url = new URL(next, base);
    if (url.origin !== base) return null;
    const path = url.pathname + url.search + url.hash;
    // Un chemin normalisé en `//hôte` (ex. `/.//hôte`) serait relu comme externe.
    return path.startsWith("//") ? null : path;
  } catch {
    return null;
  }
}
