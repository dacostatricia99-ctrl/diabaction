import { SignJWT, jwtVerify } from "jose";
import { authSecret } from "@/lib/auth/session";

// Lien « choisir mon mot de passe », créé par le super-admin et transmis à la
// personne. Il porte l'empreinte du mot de passe actuel : dès qu'un nouveau mot
// de passe est enregistré, le lien ne correspond plus (usage unique, sans table).

const AUDIENCE = "password";

export async function createPasswordToken(userId: string, version: string): Promise<string> {
  return new SignJWT({ pv: version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("72h")
    .sign(authSecret());
}

/** Contenu du lien, ou null s'il est invalide ou expiré. */
export async function readPasswordToken(token: string): Promise<{ userId: string; version: string } | null> {
  try {
    const { payload } = await jwtVerify(token, authSecret(), { audience: AUDIENCE });
    return { userId: String(payload.sub), version: String(payload.pv) };
  } catch {
    return null;
  }
}
