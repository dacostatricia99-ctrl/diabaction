import { NextResponse } from "next/server";
import { readPasswordToken } from "@/lib/auth/passwordLink";
import { hashPassword, passwordVersion } from "@/lib/auth/users";
import { addAuditLog } from "@/lib/audit";
import { saveChange } from "@/lib/publish";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { getPasswordState, replacePassword } from "@/lib/repo/users";

const MIN_LENGTH = 12;
const MAX_LENGTH = 200;

// POST /api/v1/auth/password — enregistre le mot de passe choisi avec un lien
// créé par le super-admin. Body : { token, password }.
export async function POST(req: Request) {
  const rl = rateLimit(`password:${clientIp(req)}`, 20, 10 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { data: null, error: "Trop de tentatives. Réessayez plus tard." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  const body = (await req.json().catch(() => null)) as { token?: unknown; password?: unknown } | null;
  if (typeof body?.token !== "string" || typeof body.password !== "string") {
    return NextResponse.json({ data: null, error: "Requête invalide." }, { status: 400 });
  }
  const { token, password } = body;
  if (password.length < MIN_LENGTH || password.length > MAX_LENGTH) {
    return NextResponse.json(
      { data: null, error: `Le mot de passe doit contenir au moins ${MIN_LENGTH} caractères.` },
      { status: 400 }
    );
  }

  const link = await readPasswordToken(token);
  const change = await saveChange(async () => {
    const user = link && (await getPasswordState(link.userId));
    if (!user || passwordVersion(user.passwordHash) !== link.version) return null;
    return (await replacePassword(link.userId, user.passwordHash, hashPassword(password))) ? user : null;
  });
  if ("response" in change) return change.response;
  if (!link || !change.result) {
    return NextResponse.json(
      { data: null, error: "Ce lien n'est plus valable. Demandez-en un nouveau à l'association." },
      { status: 410 }
    );
  }

  await addAuditLog({
    actorId: link.userId,
    actorName: change.result.fullName ?? undefined,
    action: "password_set",
    entity: "users",
    entityId: link.userId,
  });
  return NextResponse.json({ data: { ok: true }, error: null });
}
