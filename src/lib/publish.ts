import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { InputError } from "@/lib/repo/errors";

/** Exécute une écriture admin. En cas d'échec, renvoie une réponse d'erreur au
 *  lieu d'un faux succès. */
export async function saveChange<T>(
  write: () => Promise<T>
): Promise<{ result: T } | { response: NextResponse }> {
  try {
    return { result: await write() };
  } catch (err) {
    if (err instanceof InputError) {
      return { response: NextResponse.json({ data: null, error: err.message }, { status: 400 }) };
    }
    console.error("[admin] enregistrement échoué:", err);
    return {
      response: NextResponse.json(
        { data: null, error: "Enregistrement impossible pour le moment. Réessayez." },
        { status: 503 }
      ),
    };
  }
}

/**
 * Exécute une écriture de contenu admin puis rafraîchit le site public.
 * Une même donnée apparaît sur plusieurs pages (accueil, listes, fiches,
 * contact) : tout le cache est invalidé, les écritures admin étant rares.
 */
export function publishChange<T>(write: () => Promise<T>) {
  return saveChange(async () => {
    const result = await write();
    revalidatePath("/", "layout");
    return result;
  });
}
