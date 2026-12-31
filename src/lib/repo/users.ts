import type { Prisma } from "@prisma/client";
import { prisma, dbEnabled } from "@/lib/db";
import { demoUsers, findUserByEmail as findDemoUser, type DemoUser } from "@/lib/auth/users";
import { InputError } from "@/lib/repo/errors";
import type { RoleKey } from "@/lib/rbac";

// Repository Utilisateurs — comptes en base si actif, sinon comptes de démo
// (en lecture seule).

const withRoles = {
  roles: { where: { deletedAt: null }, include: { role: true } },
} satisfies Prisma.UserInclude;

type DbUser = Prisma.UserGetPayload<{ include: typeof withRoles }>;

const roleKeys = (u: DbUser) => u.roles.map((r) => r.role.key as RoleKey);

/** Un compte sans mot de passe choisi ne peut pas se connecter. */
function toAuthUser(u: DbUser | null): DemoUser | undefined {
  if (!u?.passwordHash) return undefined;
  return {
    id: u.id,
    email: u.email ?? "",
    fullName: u.fullName ?? "",
    passwordHash: u.passwordHash,
    roles: roleKeys(u),
  };
}

export async function getAuthUserByEmail(email: string): Promise<DemoUser | undefined> {
  if (!dbEnabled()) return findDemoUser(email);
  try {
    return toAuthUser(
      await prisma.user.findFirst({
        where: { email: { equals: email, mode: "insensitive" }, deletedAt: null },
        include: withRoles,
      })
    );
  } catch (err) {
    // Pas de repli sur les comptes démo : leurs mots de passe sont publics.
    console.error("[repo/users] échec lecture utilisateur:", err);
    return undefined;
  }
}

/** Compte actif d'une session. Si la base ne répond pas, l'erreur remonte. */
export async function getAuthUserById(id: string): Promise<DemoUser | undefined> {
  if (!dbEnabled()) return demoUsers.find((u) => u.id === id);
  return toAuthUser(await prisma.user.findFirst({ where: { id, deletedAt: null }, include: withRoles }));
}

/** Date de dernière connexion. Un échec ne doit pas empêcher de se connecter. */
export async function recordLogin(id: string): Promise<void> {
  if (!dbEnabled()) return;
  await prisma.user
    .update({ where: { id }, data: { lastLoginAt: new Date() } })
    .catch((err) => console.error("[repo/users] dernière connexion non enregistrée:", err));
}

// ——— Gestion des comptes (super-admin) ———

export type UserRow = {
  id: string;
  fullName: string;
  email: string;
  roles: RoleKey[];
  active: boolean;
  hasPassword: boolean;
  lastLoginAt: string | null;
};

export type UserInput = { fullName: string; email: string; roles: RoleKey[] };

function toRow(u: DbUser): UserRow {
  return {
    id: u.id,
    fullName: u.fullName ?? "",
    email: u.email ?? "",
    roles: roleKeys(u),
    active: !u.deletedAt,
    hasPassword: Boolean(u.passwordHash),
    lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
  };
}

const demoRow = (u: DemoUser): UserRow => ({
  id: u.id,
  fullName: u.fullName,
  email: u.email,
  roles: u.roles,
  active: true,
  hasPassword: true,
  lastLoginAt: null,
});

/** Tous les comptes, désactivés compris (en dernier). */
export async function listUsers(): Promise<UserRow[]> {
  if (!dbEnabled()) return demoUsers.map(demoRow);
  const rows = (await prisma.user.findMany({ include: withRoles, orderBy: { fullName: "asc" } })).map(toRow);
  return [...rows.filter((u) => u.active), ...rows.filter((u) => !u.active)];
}

export async function getUser(id: string): Promise<UserRow | undefined> {
  if (!dbEnabled()) return demoUsers.filter((u) => u.id === id).map(demoRow)[0];
  const row = await prisma.user.findUnique({ where: { id }, include: withRoles });
  return row ? toRow(row) : undefined;
}

function requireDb() {
  if (!dbEnabled()) throw new InputError("Mode démonstration : les comptes ne sont pas modifiables.");
}

async function dbData({ fullName, email, roles }: UserInput, exceptId?: string) {
  const taken = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" }, id: { not: exceptId } },
    select: { deletedAt: true },
  });
  if (taken) {
    throw new InputError(
      taken.deletedAt
        ? "Un compte désactivé utilise déjà cet email. Réactivez-le depuis la liste."
        : "Un compte utilise déjà cet email."
    );
  }
  const found = await prisma.role.findMany({ where: { key: { in: roles }, deletedAt: null }, select: { id: true } });
  if (found.length !== roles.length) throw new Error(`Rôle absent de la base : ${roles.join(", ")}`);
  return { columns: { fullName, email }, links: found.map((r) => ({ roleId: r.id })) };
}

/** Crée un compte sans mot de passe. Retourne son identifiant. */
export async function createUser(input: UserInput): Promise<string> {
  requireDb();
  const { columns, links } = await dbData(input);
  return (await prisma.user.create({ data: { ...columns, roles: { create: links } } })).id;
}

export async function updateUser(id: string, input: UserInput): Promise<boolean> {
  requireDb();
  if (!(await prisma.user.findUnique({ where: { id }, select: { id: true } }))) return false;
  const { columns, links } = await dbData(input, id);
  await prisma.user.update({ where: { id }, data: { ...columns, roles: { deleteMany: {}, create: links } } });
  return true;
}

/** Désactive (suppression logique) ou réactive un compte. */
export async function setUserActive(id: string, active: boolean): Promise<boolean> {
  requireDb();
  const res = await prisma.user.updateMany({ where: { id }, data: { deletedAt: active ? null : new Date() } });
  return res.count > 0;
}

/** Hash actuel d'un compte actif (null : pas encore choisi), pour les liens de mot de passe. */
export async function getPasswordState(id: string) {
  requireDb();
  return prisma.user.findFirst({
    where: { id, deletedAt: null },
    select: { passwordHash: true, fullName: true },
  });
}

/** Remplace le mot de passe, sauf s'il a changé entre-temps (lien déjà utilisé). */
export async function replacePassword(id: string, current: string | null, next: string): Promise<boolean> {
  requireDb();
  const res = await prisma.user.updateMany({
    where: { id, deletedAt: null, passwordHash: current },
    data: { passwordHash: next },
  });
  return res.count > 0;
}
