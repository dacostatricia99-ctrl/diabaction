import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { PermissionKey } from "@/lib/rbac";
import {
  SESSION_COOKIE,
  verifySessionToken,
  sessionCan,
  type SessionUser,
} from "@/lib/auth/session";
import { passwordVersion } from "@/lib/auth/users";
import { getAuthUserById } from "@/lib/repo/users";

/** Session courante (server components, route handlers). Le compte est relu à
 *  chaque requête : désactivation, retrait de rôle et nouveau mot de passe
 *  s'appliquent tout de suite, sans attendre l'expiration du cookie. */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) return null;
  const user = await getAuthUserById(session.id);
  if (!user || passwordVersion(user.passwordHash) !== session.passwordVersion) return null;
  return { id: user.id, email: user.email, name: user.fullName, roles: user.roles };
});

/** Exige une session ; redirige vers /connexion sinon. */
export async function requireUser(returnTo = "/admin"): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect(`/connexion?next=${encodeURIComponent(returnTo)}`);
  return user;
}

/** Exige une permission ; redirige (login) ou affiche 403 (interdiction). */
export async function requirePermission(
  permission: PermissionKey,
  returnTo = "/admin"
): Promise<SessionUser> {
  const user = await requireUser(returnTo);
  if (!sessionCan(user, permission)) redirect("/acces-refuse");
  return user;
}
