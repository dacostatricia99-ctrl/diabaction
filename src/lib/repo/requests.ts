import { dbEnabled, prisma } from "@/lib/db";
import { membershipRequestsDemo, type MembershipRequestDemo } from "@/data/demo";

// Repository Demandes entrantes — adhésions et messages de contact.
// Contrairement aux contenus publics, AUCUN repli démo en cas d'erreur DB : les
// erreurs remontent, pour ne jamais confirmer une demande qui n'est pas
// enregistrée ni présenter de fausses demandes à l'administration.

export type RequestStatus = MembershipRequestDemo["status"];

export type MembershipRequestInput = {
  lastName: string;
  firstName: string;
  phone: string;
  email?: string;
  city?: string;
  comment?: string;
};

export type MembershipRequestRow = MembershipRequestInput & {
  id: string;
  status: RequestStatus;
  createdAt: string;
};

export type ContactMessageInput = { name: string; phone?: string; email?: string; message?: string };
export type ContactMessageRow = ContactMessageInput & { id: string; createdAt: string };

const LIST_LIMIT = 200;

// Overlay mémoire (mode démo uniquement).
const g = globalThis as Record<string, unknown>;
function requestStore(): MembershipRequestRow[] {
  if (!g.__diabRequests) g.__diabRequests = membershipRequestsDemo.map((r) => ({ ...r }));
  return g.__diabRequests as MembershipRequestRow[];
}
function messageStore(): ContactMessageRow[] {
  if (!g.__diabMessages) g.__diabMessages = [];
  return g.__diabMessages as ContactMessageRow[];
}

export async function createMembershipRequest(input: MembershipRequestInput): Promise<void> {
  if (!dbEnabled()) {
    requestStore().unshift({
      ...input,
      id: crypto.randomUUID(),
      status: "nouvelle",
      createdAt: new Date().toISOString(),
    });
    return;
  }
  const city = input.city
    ? await prisma.city.findFirst({
        where: { name: { equals: input.city, mode: "insensitive" }, deletedAt: null },
      })
    : null;
  // Ville hors référentiel : conservée dans le commentaire plutôt que perdue.
  const comment =
    [input.city && !city ? `Ville indiquée : ${input.city}` : "", input.comment ?? ""]
      .filter(Boolean)
      .join("\n") || null;
  await prisma.membershipRequest.create({
    data: {
      lastName: input.lastName,
      firstName: input.firstName,
      phone: input.phone,
      email: input.email || null,
      cityId: city?.id ?? null,
      comment,
    },
  });
}

export async function listMembershipRequests(): Promise<MembershipRequestRow[]> {
  if (!dbEnabled()) return requestStore().slice(0, LIST_LIMIT);
  const rows = await prisma.membershipRequest.findMany({
    where: { deletedAt: null },
    include: { city: true },
    orderBy: { createdAt: "desc" },
    take: LIST_LIMIT,
  });
  return rows.map((r) => ({
    id: r.id,
    lastName: r.lastName,
    firstName: r.firstName,
    phone: r.phone,
    email: r.email ?? undefined,
    city: r.city?.name,
    comment: r.comment ?? undefined,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function countNewMembershipRequests(): Promise<number> {
  if (!dbEnabled()) return requestStore().filter((r) => r.status === "nouvelle").length;
  return prisma.membershipRequest.count({ where: { deletedAt: null, status: "nouvelle" } });
}

export async function createContactMessage(input: ContactMessageInput): Promise<void> {
  if (!dbEnabled()) {
    messageStore().unshift({ ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
    return;
  }
  await prisma.contactMessage.create({
    data: {
      name: input.name,
      phone: input.phone || null,
      email: input.email || null,
      message: input.message || null,
    },
  });
}

export async function listContactMessages(): Promise<ContactMessageRow[]> {
  if (!dbEnabled()) return messageStore().slice(0, LIST_LIMIT);
  const rows = await prisma.contactMessage.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: LIST_LIMIT,
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    phone: r.phone ?? undefined,
    email: r.email ?? undefined,
    message: r.message ?? undefined,
    createdAt: r.createdAt.toISOString(),
  }));
}
