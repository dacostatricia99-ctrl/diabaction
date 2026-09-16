// Données de démonstration — alimentent le site public sans base de données.
// En production, remplacées par l'API /api/v1 (Prisma/PostgreSQL). Les formes
// suivent le modèle de docs/02-modele-de-donnees.md.

export type CoverageLevel = "complete" | "partielle" | "orientation";
export type ProductStatus = "disponible" | "stock_limite" | "indisponible";
export type ProductCategory =
  | "insuline"
  | "bandelettes"
  | "glucometres"
  | "aiguilles"
  | "consommables";
export type EventType =
  | "depistage"
  | "caravane"
  | "conference"
  | "activite_physique"
  | "journee_mondiale"
  | "camp_ete"
  | "atelier_educatif";
export type EventStatus = "brouillon" | "publie" | "termine" | "annule";
export type ResourceFormat = "article" | "video" | "infographie" | "pdf";
export type ResourceCategory =
  | "nutrition"
  | "activite_physique"
  | "prevention_complications"
  | "diabete_gestationnel"
  | "diabete_enfant"
  | "sante_mentale";

export type Center = {
  slug: string;
  name: string;
  description: string;
  address: string;
  city: string;
  department: string;
  lat: number;
  lng: number;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  services: string[];
  coverageLevel: CoverageLevel;
  handlesChildren: boolean;
  isOpen: boolean;
  products: string[];
};

export type EventItem = {
  slug: string;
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

export type Product = {
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  status: ProductStatus;
  indicativePrice?: string;
  accessConditions: string;
  memberBenefit: string;
};

export type Resource = {
  slug: string;
  title: string;
  category: ResourceCategory;
  format: ResourceFormat;
  summary: string;
  readingTime?: string;
  availableOffline: boolean;
};

export const departments = [
  "Brazzaville",
  "Pointe-Noire",
  "Niari",
  "Bouenza",
  "Pool",
  "Plateaux",
  "Cuvette",
  "Sangha",
];

export const coverageLabels: Record<CoverageLevel, string> = {
  complete: "Couverture complète",
  partielle: "Couverture partielle",
  orientation: "Orientation",
};

export const productStatusLabels: Record<ProductStatus, string> = {
  disponible: "Disponible",
  stock_limite: "Stock limité",
  indisponible: "Indisponible",
};

export const eventTypeLabels: Record<EventType, string> = {
  depistage: "Dépistage",
  caravane: "Caravane de santé",
  conference: "Conférence",
  activite_physique: "Activité physique",
  journee_mondiale: "Journée mondiale du diabète",
  camp_ete: "Camp d'été",
  atelier_educatif: "Atelier d'éducation thérapeutique",
};

export const resourceCategoryLabels: Record<ResourceCategory, string> = {
  nutrition: "Nutrition",
  activite_physique: "Activité physique",
  prevention_complications: "Prévention des complications",
  diabete_gestationnel: "Diabète gestationnel",
  diabete_enfant: "Diabète chez l'enfant",
  sante_mentale: "Santé mentale",
};

export const resourceFormatLabels: Record<ResourceFormat, string> = {
  article: "Article",
  video: "Vidéo",
  infographie: "Infographie",
  pdf: "PDF",
};

// Centres réels de l'association. Coordonnées GPS approximatives (positionnement
// par quartier) — à affiner avec les coordonnées exactes relevées sur place.
// Téléphone : numéro général de l'association (un champ vide masque les boutons Appeler/WhatsApp).
export const centers: Center[] = [
  {
    slug: "diabcare-brazzaville",
    name: "Diabc@re Brazzaville",
    description:
      "Centre Diabc@re de Brazzaville : consultation, dépistage, éducation thérapeutique, suivi et produits à tarif solidaire.",
    address: "Immeuble Nkunkun Fils, Centre-ville – Bacongo, Brazzaville",
    city: "Brazzaville",
    department: "Brazzaville",
    lat: -4.2765,
    lng: 15.2725,
    phone: "+242 06 685 80 15",
    whatsapp: "+242 06 685 80 15",
    email: "diabaction@gmail.com",
    hours: "Horaires à confirmer auprès de l'association",
    services: ["Consultation", "Dépistage", "Éducation thérapeutique", "Suivi", "Produits à tarif solidaire"],
    coverageLevel: "complete",
    handlesChildren: true,
    isOpen: true,
    products: ["insuline", "bandelettes-reactives", "glucometre", "aiguilles"],
  },
  {
    slug: "maison-bleue-diabete-brazzaville",
    name: "Maison bleue du diabète de Brazzaville",
    description:
      "Lieu d'accueil, d'information et d'accompagnement des personnes vivant avec le diabète et de leurs familles.",
    address: "Case I-38, allée du Chaillu, quartier Maison d'arrêt, Brazzaville",
    city: "Brazzaville",
    department: "Brazzaville",
    lat: -4.2700,
    lng: 15.2650,
    phone: "+242 06 685 80 15",
    whatsapp: "+242 06 685 80 15",
    email: "diabaction@gmail.com",
    hours: "Horaires à confirmer auprès de l'association",
    services: ["Accueil et information", "Éducation thérapeutique", "Accompagnement"],
    coverageLevel: "partielle",
    handlesChildren: true,
    isOpen: true,
    products: [],
  },
  {
    slug: "diabcare-pointe-noire",
    name: "Diabc@re Pointe-Noire",
    description:
      "Centre Diabc@re situé dans l'enceinte de l'hôpital général Adolphe-Sicé : consultation, dépistage, suivi et produits à tarif solidaire.",
    address: "Enceinte de l'hôpital général Adolphe-Sicé, Pointe-Noire",
    city: "Pointe-Noire",
    department: "Pointe-Noire",
    lat: -4.7880,
    lng: 11.8600,
    phone: "+242 06 685 80 15",
    whatsapp: "+242 06 685 80 15",
    email: "diabaction@gmail.com",
    hours: "Horaires à confirmer auprès de l'association",
    services: ["Consultation", "Dépistage", "Suivi", "Produits à tarif solidaire"],
    coverageLevel: "complete",
    handlesChildren: true,
    isOpen: true,
    products: ["insuline", "bandelettes-reactives", "glucometre", "aiguilles"],
  },
  {
    slug: "diabcare-gamboma",
    name: "Diabc@re Gamboma",
    description:
      "Centre Diabc@re situé dans l'enceinte de l'hôpital de base de Gamboma : dépistage, suivi et orientation dans les Plateaux.",
    address: "Enceinte de l'hôpital de base de Gamboma, Gamboma",
    city: "Gamboma",
    department: "Plateaux",
    lat: -1.8760,
    lng: 15.8640,
    phone: "+242 06 685 80 15",
    whatsapp: "+242 06 685 80 15",
    email: "diabaction@gmail.com",
    hours: "Horaires à confirmer auprès de l'association",
    services: ["Dépistage", "Suivi", "Orientation"],
    coverageLevel: "partielle",
    handlesChildren: false,
    isOpen: true,
    products: [],
  },
];

export const events: EventItem[] = [
  {
    slug: "depistage-gratuit-talangai",
    title: "Dépistage à Talangaï",
    description:
      "Dépistage du diabète ouvert à tous, avec mesure de la glycémie et conseils personnalisés.",
    type: "depistage",
    startsAt: "2026-06-24T08:00:00+01:00",
    endsAt: "2026-06-24T14:00:00+01:00",
    locationLabel: "Diabc@re Brazzaville, Centre-ville – Bacongo",
    city: "Brazzaville",
    organizer: "Diabaction Congo",
    phone: "+242 06 685 80 15",
    capacity: 200,
    status: "publie",
  },
  {
    slug: "caravane-sante-dolisie",
    title: "Caravane de santé à Dolisie",
    description: "Caravane de dépistage et de sensibilisation au diabète dans le Niari.",
    type: "caravane",
    startsAt: "2026-06-30T08:00:00+01:00",
    endsAt: "2026-06-30T16:00:00+01:00",
    locationLabel: "Place de la Mairie, Dolisie",
    city: "Dolisie",
    organizer: "Diabaction Congo",
    phone: "+242 06 685 80 15",
    capacity: 300,
    status: "publie",
  },
  {
    slug: "marche-pour-la-sante",
    title: "Marche pour la santé",
    description: "Marche collective pour promouvoir l'activité physique et prévenir le diabète.",
    type: "activite_physique",
    startsAt: "2026-07-07T06:30:00+01:00",
    endsAt: "2026-07-07T10:00:00+01:00",
    locationLabel: "Corniche, Brazzaville",
    city: "Brazzaville",
    organizer: "Diabaction Congo",
    phone: "+242 06 685 80 15",
    status: "publie",
  },
  {
    slug: "atelier-nutrition-poto-poto",
    title: "Atelier d'éducation thérapeutique",
    description: "Atelier nutrition et gestion du diabète au quotidien.",
    type: "atelier_educatif",
    startsAt: "2026-07-15T09:00:00+01:00",
    endsAt: "2026-07-15T12:00:00+01:00",
    locationLabel: "Maison bleue du diabète, allée du Chaillu, Brazzaville",
    city: "Brazzaville",
    organizer: "Diabaction Congo",
    phone: "+242 06 685 80 15",
    capacity: 40,
    status: "publie",
  },
];

export const products: Product[] = [
  {
    slug: "insuline",
    name: "Insuline",
    category: "insuline",
    description: "Insuline pour le traitement du diabète, conservée selon la chaîne du froid.",
    status: "disponible",
    indicativePrice: "Tarif solidaire",
    accessConditions: "Accessible à tous. Prise en charge dédiée pour les enfants éligibles.",
    memberBenefit: "Tarif préférentiel pour les membres.",
  },
  {
    slug: "bandelettes-reactives",
    name: "Bandelettes réactives",
    category: "bandelettes",
    description: "Bandelettes pour la mesure de la glycémie au glucomètre.",
    status: "disponible",
    indicativePrice: "Tarif solidaire",
    accessConditions: "Accessible à tous.",
    memberBenefit: "Tarif préférentiel pour les membres.",
  },
  {
    slug: "glucometre",
    name: "Glucomètre",
    category: "glucometres",
    description: "Appareil de mesure de la glycémie, simple d'utilisation.",
    status: "stock_limite",
    indicativePrice: "Tarif solidaire",
    accessConditions: "Accessible à tous, dans la limite des disponibilités.",
    memberBenefit: "Tarif préférentiel pour les membres.",
  },
  {
    slug: "aiguilles",
    name: "Aiguilles pour stylo",
    category: "aiguilles",
    description: "Aiguilles à usage unique pour stylo à insuline.",
    status: "disponible",
    indicativePrice: "Tarif solidaire",
    accessConditions: "Accessible à tous.",
    memberBenefit: "Tarif préférentiel pour les membres.",
  },
];

export const resources: Resource[] = [
  {
    slug: "bien-manger-avec-le-diabete",
    title: "Bien manger avec le diabète",
    category: "nutrition",
    format: "article",
    summary: "Des repères simples pour composer des repas équilibrés au quotidien.",
    readingTime: "5 min",
    availableOffline: true,
  },
  {
    slug: "bouger-chaque-jour",
    title: "Bouger chaque jour",
    category: "activite_physique",
    format: "infographie",
    summary: "L'activité physique adaptée pour mieux vivre avec le diabète.",
    availableOffline: true,
  },
  {
    slug: "prevenir-les-complications",
    title: "Prévenir les complications",
    category: "prevention_complications",
    format: "article",
    summary: "Pieds, yeux, reins : les gestes de prévention essentiels.",
    readingTime: "6 min",
    availableOffline: false,
  },
  {
    slug: "diabete-et-grossesse",
    title: "Diabète et grossesse",
    category: "diabete_gestationnel",
    format: "pdf",
    summary: "Comprendre le diabète gestationnel et le suivi recommandé.",
    availableOffline: false,
  },
  {
    slug: "accompagner-son-enfant",
    title: "Accompagner son enfant diabétique",
    category: "diabete_enfant",
    format: "video",
    summary: "Conseils pour les familles d'enfants vivant avec le diabète.",
    availableOffline: false,
  },
  {
    slug: "diabete-et-bien-etre",
    title: "Diabète et bien-être mental",
    category: "sante_mentale",
    format: "article",
    summary: "Gérer le stress et préserver son moral au quotidien.",
    readingTime: "4 min",
    availableOffline: false,
  },
];

export const childrenProgram = {
  title: "Programme enfants 0–18 ans",
  notice: "Programme national avec une capacité renforcée à Brazzaville.",
  presentation:
    "Un programme dédié aux enfants et adolescents vivant avec le diabète, pour une prise en charge gratuite et un accompagnement adapté à chaque âge.",
  eligibilityCriteria: [
    "Enfant ou adolescent de 0 à 18 ans",
    "Diagnostic de diabète confirmé",
    "Résidant en République du Congo",
  ],
  includedServices: [
    "Suivi médical régulier",
    "Éducation thérapeutique de l'enfant et de la famille",
    "Accès aux produits à tarif solidaire",
    "Soutien et accompagnement personnalisé",
  ],
  registrationProcedure: [
    "Contacter un centre participant ou l'association",
    "Présenter les documents requis",
    "Rencontre avec l'équipe de prise en charge",
    "Inscription au programme",
  ],
  requiredDocuments: [
    "Pièce d'identité de l'enfant (ou acte de naissance)",
    "Document médical attestant le diagnostic",
    "Coordonnées d'un parent ou tuteur",
  ],
  participatingCenters: ["diabcare-brazzaville", "maison-bleue-diabete-brazzaville", "diabcare-pointe-noire"],
  faq: [
    {
      q: "Le programme est-il payant ?",
      a: "La prise en charge des enfants éligibles est dédiée et sans frais pour les services inclus.",
    },
    {
      q: "Où s'inscrire ?",
      a: "Auprès des centres participants ou directement auprès de l'association.",
    },
    {
      q: "Le programme est-il disponible partout ?",
      a: "Il est national, avec une capacité renforcée à Brazzaville.",
    },
  ],
};

export const valueProps = [
  { title: "Tarif solidaire", text: "Des produits accessibles à tous." },
  { title: "Accompagnement", text: "Un soutien humain et personnalisé." },
  { title: "Proximité", text: "Des centres dans tout le pays." },
  { title: "Éducation", text: "S'informer pour mieux vivre avec le diabète." },
];

export type MembershipRequestDemo = {
  id: string;
  lastName: string;
  firstName: string;
  phone: string;
  city: string;
  status: "nouvelle" | "en_traitement" | "acceptee" | "refusee";
  createdAt: string;
};

export const membershipRequestsDemo: MembershipRequestDemo[] = [
  { id: "mr-1", lastName: "Mabiala", firstName: "Grâce", phone: "+242060000001", city: "Brazzaville", status: "nouvelle", createdAt: "2026-06-15" },
  { id: "mr-2", lastName: "Okemba", firstName: "Jean", phone: "+242060000002", city: "Pointe-Noire", status: "en_traitement", createdAt: "2026-06-12" },
  { id: "mr-3", lastName: "Loubaki", firstName: "Sarah", phone: "+242060000003", city: "Dolisie", status: "acceptee", createdAt: "2026-06-08" },
];

export const metricsDemo = [
  { key: "active_centers", label: "Centres actifs", value: 4 },
  { key: "screenings_done", label: "Dépistages réalisés", value: 1280 },
  { key: "events_count", label: "Événements", value: 24 },
  { key: "participants", label: "Participants", value: 3650 },
  { key: "children_supported", label: "Enfants accompagnés", value: 210 },
  { key: "members", label: "Membres", value: 540 },
  { key: "geo_coverage", label: "Départements couverts", value: 6 },
  { key: "professionals_trained", label: "Professionnels formés", value: 95 },
];

export const requestStatusLabels: Record<MembershipRequestDemo["status"], string> = {
  nouvelle: "Nouvelle",
  en_traitement: "En traitement",
  acceptee: "Acceptée",
  refusee: "Refusée",
};

export const contact = {
  phone: "+242 06 685 80 15",
  whatsapp: "+242 06 685 80 15",
  email: "diabaction@gmail.com",
  membershipFee: "Cotisation mensuelle de 2 000 FCFA",
};

/** Ressources externes de référence (Fédération Internationale du Diabète). */
export const externalResources = {
  riskTest: {
    title: "Test de risque du diabète de type 2",
    text: "En quelques questions, évaluez votre risque de développer un diabète de type 2 dans les 10 prochaines années.",
    url: "https://worlddiabetesday.org/t2d-risk-test/",
  },
  links: [
    {
      title: "Ressources de la FID",
      text: "Guides, fiches pratiques et publications de la Fédération Internationale du Diabète.",
      url: "https://idf.org/fr/news-and-resources/resources/",
    },
    {
      title: "Fédération Internationale du Diabète",
      text: "Actualités, campagnes et informations de référence sur le diabète dans le monde.",
      url: "https://idf.org/fr/",
    },
  ],
};

// Aides de présentation
export function findCenter(slug: string) {
  return centers.find((c) => c.slug === slug);
}
export function findEvent(slug: string) {
  return events.find((e) => e.slug === slug);
}
export function findProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}
export function findResource(slug: string) {
  return resources.find((r) => r.slug === slug);
}
export function publishedEvents() {
  return events
    .filter((e) => e.status === "publie")
    .sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt));
}
