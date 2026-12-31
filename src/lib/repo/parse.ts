// Validation/coercion des entrées CRUD admin. Chaque parseur renvoie soit
// { input } prêt pour le repo, soit { error } (message + 400 côté route).
import type {
  CoverageLevel,
  ProductCategory,
  ProductStatus,
  EventType,
  EventStatus,
  ResourceCategory,
  ResourceFormat,
} from "@/data/demo";
import { departments, type ChildrenProgram } from "@/data/demo";
import { congoInputToIso } from "@/lib/format";
import type { CenterInput } from "@/lib/repo/centers";
import type { EventInput } from "@/lib/repo/events";
import type { ProductInput } from "@/lib/repo/products";
import type { ResourceInput } from "@/lib/repo/resources";
import type { UserInput } from "@/lib/repo/users";
import { ASSIGNABLE_ROLES } from "@/lib/rbac";

export type Parsed<T> = { input: T } | { error: string };

const str = (v: unknown) => String(v ?? "").trim();
const bool = (v: unknown) => v === true || v === "true" || v === "on";
const num = (v: unknown) => Number(v);
const list = (v: unknown): string[] =>
  Array.isArray(v)
    ? v.map((x) => String(x).trim()).filter(Boolean)
    : str(v)
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

const COVERAGE: CoverageLevel[] = ["complete", "partielle", "orientation"];
const PRODUCT_CATEGORIES: ProductCategory[] = ["insuline", "bandelettes", "glucometres", "aiguilles", "consommables"];
const PRODUCT_STATUSES: ProductStatus[] = ["disponible", "stock_limite", "indisponible"];
const EVENT_TYPES: EventType[] = [
  "depistage",
  "caravane",
  "conference",
  "activite_physique",
  "journee_mondiale",
  "camp_ete",
  "atelier_educatif",
];
const EVENT_STATUSES: EventStatus[] = ["brouillon", "publie", "termine", "annule"];
const RESOURCE_CATEGORIES: ResourceCategory[] = [
  "nutrition",
  "activite_physique",
  "prevention_complications",
  "diabete_gestationnel",
  "diabete_enfant",
  "sante_mentale",
];
const RESOURCE_FORMATS: ResourceFormat[] = ["article", "video", "infographie", "pdf"];

export function parseCenterInput(body: Record<string, unknown>): Parsed<CenterInput> {
  const name = str(body.name);
  if (!name) return { error: "Le nom est requis." };
  const coverageLevel = str(body.coverageLevel) as CoverageLevel;
  if (!COVERAGE.includes(coverageLevel)) return { error: "Niveau de couverture invalide." };
  const city = str(body.city);
  const department = str(body.department);
  if (!city) return { error: "La ville est requise." };
  if (!departments.includes(department)) return { error: "Département invalide." };
  if (!str(body.lat) || !str(body.lng)) return { error: "Coordonnées requises." };
  const lat = num(body.lat);
  const lng = num(body.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return { error: "Coordonnées invalides." };
  return {
    input: {
      name,
      description: str(body.description),
      address: str(body.address),
      city,
      department,
      lat,
      lng,
      phone: str(body.phone),
      whatsapp: str(body.whatsapp),
      email: str(body.email),
      hours: str(body.hours),
      services: list(body.services),
      coverageLevel,
      handlesChildren: bool(body.handlesChildren),
      isOpen: bool(body.isOpen),
      products: list(body.products),
    },
  };
}

export function parseEventInput(body: Record<string, unknown>): Parsed<EventInput> {
  const title = str(body.title);
  if (!title) return { error: "Le titre est requis." };
  const type = str(body.type) as EventType;
  if (!EVENT_TYPES.includes(type)) return { error: "Type d'événement invalide." };
  const status = str(body.status) as EventStatus;
  if (!EVENT_STATUSES.includes(status)) return { error: "Statut invalide." };
  const startsAt = congoInputToIso(str(body.startsAt));
  if (!startsAt) return { error: "Date de début invalide." };
  const endsRaw = str(body.endsAt);
  const endsAt = endsRaw ? congoInputToIso(endsRaw) : undefined;
  if (endsAt === null) return { error: "Date de fin invalide." };
  if (endsAt && endsAt < startsAt) return { error: "La fin doit être après le début." };
  const capacityRaw = str(body.capacity);
  const capacity = capacityRaw ? num(body.capacity) : undefined;
  if (capacity !== undefined && (!Number.isInteger(capacity) || capacity < 0))
    return { error: "Capacité invalide." };
  return {
    input: {
      title,
      description: str(body.description),
      type,
      startsAt,
      endsAt,
      locationLabel: str(body.locationLabel),
      city: str(body.city),
      organizer: str(body.organizer),
      phone: str(body.phone),
      capacity,
      status,
    },
  };
}

export function parseProductInput(body: Record<string, unknown>): Parsed<ProductInput> {
  const name = str(body.name);
  if (!name) return { error: "Le nom est requis." };
  const category = str(body.category) as ProductCategory;
  if (!PRODUCT_CATEGORIES.includes(category)) return { error: "Catégorie invalide." };
  const status = str(body.status) as ProductStatus;
  if (!PRODUCT_STATUSES.includes(status)) return { error: "Statut invalide." };
  return {
    input: {
      name,
      category,
      description: str(body.description),
      status,
      indicativePrice: str(body.indicativePrice) || "Tarif solidaire",
      accessConditions: str(body.accessConditions),
      memberBenefit: str(body.memberBenefit),
    },
  };
}

const MAX_BODY = 50_000;

/** Lien externe : https uniquement (jamais javascript: ni http). */
function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Une entrée par ligne ; retire les puces ou numéros d'un texte collé. */
const lineList = (v: unknown): string[] =>
  str(v)
    .split(/\r?\n/)
    .map((x) => x.trim().replace(/^([-*•–]|\d{1,2}[.)])\s+/, ""))
    .filter(Boolean);

export function parseChildrenProgramInput(body: Record<string, unknown>): Parsed<ChildrenProgram> {
  const title = str(body.title);
  if (!title) return { error: "Le titre est requis." };
  const presentation = str(body.presentation);
  if (!presentation) return { error: "La présentation est requise." };
  const notice = str(body.notice);
  if (!notice) return { error: "Le bandeau est requis." };
  const faq = (Array.isArray(body.faq) ? body.faq : [])
    .map((x) => ({ q: str(x?.q), a: str(x?.a) }))
    .filter((x) => x.q || x.a);
  const incomplete = faq.find((x) => !x.q || !x.a);
  if (incomplete)
    return { error: incomplete.q ? `Il manque la réponse à « ${incomplete.q} ».` : "Il manque une question dans les questions fréquentes." };
  const input: ChildrenProgram = {
    title,
    presentation,
    notice,
    eligibilityCriteria: lineList(body.eligibilityCriteria),
    includedServices: lineList(body.includedServices),
    registrationProcedure: lineList(body.registrationProcedure),
    requiredDocuments: lineList(body.requiredDocuments),
    faq,
  };
  if (JSON.stringify(input).length > MAX_BODY) return { error: "Le texte est trop long (50 000 caractères maximum)." };
  return { input };
}

export function parseResourceInput(body: Record<string, unknown>): Parsed<ResourceInput> {
  const title = str(body.title);
  if (!title) return { error: "Le titre est requis." };
  const category = str(body.category) as ResourceCategory;
  if (!RESOURCE_CATEGORIES.includes(category)) return { error: "Catégorie invalide." };
  const format = str(body.format) as ResourceFormat;
  if (!RESOURCE_FORMATS.includes(format)) return { error: "Format invalide." };
  const readingTime = str(body.readingTime);
  const text = str(body.body);
  if (text.length > MAX_BODY) return { error: "Le contenu est trop long (50 000 caractères maximum)." };
  const mediaUrl = str(body.mediaUrl);
  if (mediaUrl && !isHttpsUrl(mediaUrl)) return { error: "Le lien doit être une adresse complète commençant par https://" };
  return {
    input: {
      title,
      category,
      format,
      summary: str(body.summary),
      readingTime: readingTime || undefined,
      availableOffline: bool(body.availableOffline),
      body: text || undefined,
      mediaUrl: mediaUrl || undefined,
    },
  };
}

export function parseUserInput(body: Record<string, unknown>): Parsed<UserInput> {
  const input: UserInput = {
    fullName: str(body.fullName),
    email: str(body.email).toLowerCase(),
    roles: ASSIGNABLE_ROLES.filter((r) => list(body.roles).includes(r)),
  };
  if (!input.fullName) return { error: "Le nom est requis." };
  if (input.fullName.length > 120) return { error: "Nom trop long (120 caractères maximum)." };
  if (input.email.length > 200 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)) return { error: "Email invalide." };
  if (!input.roles.length) return { error: "Choisissez au moins un rôle." };
  return { input };
}
