// Crée (ou réinitialise) un compte super-admin en base.
// Exécution : npm run admin:create -- <email>
// Le mot de passe est saisi de façon masquée dans le terminal (jamais en argument).
import { randomBytes, scryptSync } from "crypto";
import { PrismaClient } from "@prisma/client";
import { ROLES } from "../src/lib/rbac";

const prisma = new PrismaClient();

/** Lit une ligne sans l'afficher (saisie de mot de passe). */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (ch: string) => {
      for (const c of ch) {
        if (c === "\r" || c === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          return resolve(value);
        }
        if (c === "") process.exit(130); // Ctrl+C
        if (c === "") value = value.slice(0, -1); // retour arrière
        else value += c;
      }
    };
    stdin.on("data", onData);
  });
}

/** Même format que verifyPassword (src/lib/auth/users.ts) : salt:hash scrypt. */
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

async function main() {
  const email = (process.argv[2] ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error("Usage : npm run admin:create -- <email>");
  }

  const password = await askHidden("Mot de passe (12 caractères min.) : ");
  if (password.length < 12) throw new Error("Mot de passe trop court (12 caractères minimum).");
  if ((await askHidden("Confirmer le mot de passe : ")) !== password) {
    throw new Error("Les mots de passe ne correspondent pas.");
  }

  const role = await prisma.role.findUnique({ where: { key: ROLES.SUPER_ADMIN } });
  if (!role) throw new Error("Rôle super-admin absent : lancer d'abord le seed.");

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash: hashPassword(password), deletedAt: null },
    create: { email, fullName: "Super Administrateur", passwordHash: hashPassword(password) },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: role.id } },
    update: { deletedAt: null },
    create: { userId: user.id, roleId: role.id },
  });
  console.log(`✓ Super-admin prêt : ${email}`);
}

main()
  .catch((e) => {
    console.error(`✗ ${e instanceof Error ? e.message : e}`);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
