import { SignJWT, jwtVerify } from "jose";
import type { RoleKey, PermissionKey } from "@/lib/rbac";
import { can } from "@/lib/rbac";

export const SESSION_COOKIE = "diab_session";
const MAX_AGE = 60 * 60 * 8; // 8 h

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  roles: RoleKey[];
};

/** Contenu vérifié du cookie. `passwordVersion` permet de fermer les sessions
 *  ouvertes avant un changement de mot de passe (voir getSession). */
export type SessionToken = SessionUser & { passwordVersion: string };

export function authSecret() {
  const s = process.env.AUTH_SECRET;
  // En production, jamais de secret par défaut : il est public (dépôt) et
  // permettrait de forger une session.
  if (!s && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET manquant : sessions désactivées.");
  }
  return new TextEncoder().encode(s || "dev-secret-change-me-please-32chars-min");
}

/** Signe un jeton de session (JWT HS256) — compatible Node et Edge. */
export async function createSessionToken(user: SessionToken): Promise<string> {
  return new SignJWT({ email: user.email, name: user.name, roles: user.roles, pv: user.passwordVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(authSecret());
}

/** Vérifie un jeton et retourne l'utilisateur, ou null si invalide/expiré. */
export async function verifySessionToken(token: string): Promise<SessionToken | null> {
  try {
    const { payload } = await jwtVerify(token, authSecret());
    // Un lien de mot de passe (aud) est signé avec la même clé : pas une session.
    if (payload.aud || typeof payload.pv !== "string") return null;
    return {
      id: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name),
      roles: (payload.roles as RoleKey[]) ?? [],
      passwordVersion: payload.pv,
    };
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};

/** Helper métier : l'utilisateur de session a-t-il la permission ? */
export function sessionCan(user: SessionUser | null, permission: PermissionKey): boolean {
  if (!user) return false;
  return can(user.roles, permission);
}
