import { prisma, dbEnabled } from "@/lib/db";
import {
  events as demoEvents,
  type EventItem,
  type EventType,
  type EventStatus,
} from "@/data/demo";
import { demoTable, insert, patch } from "@/lib/repo/demoStore";
import { uniqueDbSlug, uniqueSlug } from "@/lib/slug";

// Repository Événements — Prisma si actif, sinon overlay mémoire (repli démo).

type StoredEvent = EventItem & { archived?: boolean };

/** Champs éditables d'un événement (création / modification). */
export type EventInput = {
  title: string;
  description: string;
  type: EventType;
  startsAt: string; // ISO
  endsAt?: string;
  locationLabel: string;
  city: string;
  organizer: string;
  phone: string;
  capacity?: number;
  status: EventStatus;
};

function store(): StoredEvent[] {
  return demoTable<StoredEvent>("__diabEvents", demoEvents);
}

function sortByDate(rows: EventItem[]): EventItem[] {
  return [...rows].sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt));
}

type DbEvent = {
  slug: string;
  title: string;
  description: string | null;
  type: string;
  startsAt: Date;
  endsAt: Date | null;
  locationLabel: string | null;
  city: string | null;
  organizer: string | null;
  phone: string | null;
  capacity: number | null;
  status: string;
};

function toEvent(e: DbEvent): EventItem {
  return {
    slug: e.slug,
    title: e.title,
    description: e.description ?? "",
    type: e.type as EventType,
    startsAt: e.startsAt.toISOString(),
    endsAt: e.endsAt ? e.endsAt.toISOString() : undefined,
    locationLabel: e.locationLabel ?? "",
    city: e.city ?? "",
    organizer: e.organizer ?? "",
    phone: e.phone ?? "",
    capacity: e.capacity ?? undefined,
    status: e.status as EventStatus,
  };
}

export async function listAllEvents(): Promise<EventItem[]> {
  if (!dbEnabled()) return sortByDate(store().filter((e) => !e.archived));
  const rows = await prisma.event.findMany({
    where: { deletedAt: null },
    orderBy: { startsAt: "asc" },
  });
  return rows.map((r) => toEvent(r as unknown as DbEvent));
}

export async function listPublishedEvents(): Promise<EventItem[]> {
  if (!dbEnabled()) return sortByDate(store().filter((e) => !e.archived && e.status === "publie"));
  const rows = await prisma.event.findMany({
    where: { deletedAt: null, status: "publie" },
    orderBy: { startsAt: "asc" },
  });
  return rows.map((r) => toEvent(r as unknown as DbEvent));
}

/** Un événement est passé une fois terminé (ou commencé depuis 12 h, sans heure de fin). */
function isPast(e: EventItem, now: number): boolean {
  return e.endsAt ? +new Date(e.endsAt) < now : +new Date(e.startsAt) + 12 * 3600_000 < now;
}

/** Événements publiés : à venir (le plus proche d'abord) et passés (le plus récent d'abord). */
export async function listAgenda(): Promise<{ upcoming: EventItem[]; past: EventItem[] }> {
  const events = await listPublishedEvents();
  const now = Date.now();
  return {
    upcoming: events.filter((e) => !isPast(e, now)),
    past: events.filter((e) => isPast(e, now)).reverse(),
  };
}

export async function getEvent(slug: string): Promise<EventItem | undefined> {
  if (!dbEnabled()) return store().find((e) => e.slug === slug && !e.archived);
  const row = await prisma.event.findFirst({ where: { slug, deletedAt: null } });
  return row ? toEvent(row as unknown as DbEvent) : undefined;
}

export async function createEvent(input: EventInput): Promise<string> {
  if (!dbEnabled()) {
    const slug = uniqueSlug(input.title, store().map((e) => e.slug));
    insert(store(), { ...input, slug });
    return slug;
  }
  const slug = await uniqueDbSlug(input.title, (prefix) =>
    prisma.event.findMany({ where: { slug: { startsWith: prefix } }, select: { slug: true } })
  );
  await prisma.event.create({
    data: {
      slug,
      title: input.title,
      description: input.description,
      type: input.type,
      startsAt: new Date(input.startsAt),
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
      locationLabel: input.locationLabel,
      city: input.city,
      organizer: input.organizer,
      phone: input.phone,
      capacity: input.capacity ?? null,
      status: input.status,
    },
  });
  return slug;
}

export async function updateEvent(slug: string, input: EventInput): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, input) !== undefined;
  const res = await prisma.event.updateMany({
    where: { slug, deletedAt: null },
    data: {
      title: input.title,
      description: input.description,
      type: input.type,
      startsAt: new Date(input.startsAt),
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
      locationLabel: input.locationLabel,
      city: input.city,
      organizer: input.organizer,
      phone: input.phone,
      capacity: input.capacity ?? null,
      status: input.status,
    },
  });
  return res.count > 0;
}

export async function setEventStatus(slug: string, status: EventStatus): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, { status }) !== undefined;
  const res = await prisma.event.updateMany({ where: { slug, deletedAt: null }, data: { status } });
  return res.count > 0;
}

export async function archiveEvent(slug: string): Promise<boolean> {
  if (!dbEnabled()) return patch(store(), slug, { archived: true }) !== undefined;
  const res = await prisma.event.updateMany({ where: { slug, deletedAt: null }, data: { deletedAt: new Date() } });
  return res.count > 0;
}
