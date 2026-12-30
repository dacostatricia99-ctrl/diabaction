import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rateLimit";

// Socle commun des formulaires publics (adhésion, contact) : limitation de débit,
// lecture du corps et réponses d'erreur.

// Seuil large : sur réseau mobile, de nombreux usagers partagent la même IP.
const LIMIT = 20;
const WINDOW_MS = 10 * 60 * 1000;

export const MAX_SHORT = 200;
export const MAX_LONG = 5000;

export function formError(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ data: null, error }, { status, headers });
}

export async function readPublicForm(
  request: Request,
  scope: string
): Promise<{ field: (key: string) => string } | { response: NextResponse }> {
  const rl = rateLimit(`${scope}:${clientIp(request)}`, LIMIT, WINDOW_MS);
  if (!rl.ok) {
    return {
      response: formError("Trop d'envois. Réessayez plus tard.", 429, { "Retry-After": String(rl.retryAfter) }),
    };
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  if (!body || typeof body !== "object") {
    return { response: formError("Corps de requête invalide.", 400) };
  }
  const values = body as Record<string, unknown>;
  return { field: (key) => String(values[key] ?? "").trim() };
}
