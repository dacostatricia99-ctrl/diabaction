// Données de démonstration de l'espace membre et des profils (Lot 3).
// En production : tables `memberships`, `member_profiles` (Prisma/PostgreSQL).
// Contraintes éditoriales : jamais « don »/« gratuit » ni quantité produit exacte.

export type MembershipStatus = "active" | "a_renouveler" | "expiree" | "en_attente";

export const membershipStatusLabels: Record<MembershipStatus, string> = {
  active: "Active",
  a_renouveler: "À renouveler",
  expiree: "Expirée",
  en_attente: "En attente de validation",
};

export type Membership = {
  memberId: string; // identifiant adhérent affiché
  status: MembershipStatus;
  since: string; // ISO — première adhésion
  validUntil: string; // ISO — échéance cotisation
  tier: string; // libellé d'offre (tarif solidaire)
  preferredCenter: string; // slug du centre de rattachement
};

export type MemberProfile = {
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  email: string;
};

// Adhésions et profils indexés par identifiant d'utilisateur (voir src/lib/auth/users.ts).
const memberships: Record<string, Membership> = {
  "u-membre": {
    memberId: "ADH-2024-0540",
    status: "active",
    since: "2024-02-10",
    validUntil: "2026-12-31",
    tier: "Adhésion individuelle — cotisation à tarif solidaire",
    preferredCenter: "diabcare-brazzaville",
  },
};

const profiles: Record<string, MemberProfile> = {
  "u-membre": {
    firstName: "Membre",
    lastName: "Démo",
    phone: "+242060000010",
    city: "Brazzaville",
    email: "membre@diabaction.cg",
  },
};

// Adhésion par défaut (membre sans fiche dédiée) : statut en attente, neutre.
export function getMembership(userId: string): Membership {
  return (
    memberships[userId] ?? {
      memberId: "—",
      status: "en_attente",
      since: new Date().toISOString().slice(0, 10),
      validUntil: new Date().toISOString().slice(0, 10),
      tier: "Adhésion individuelle — cotisation à tarif solidaire",
      preferredCenter: "diabcare-brazzaville",
    }
  );
}

export function getMemberProfile(
  userId: string,
  fallback: { fullName: string; email: string }
): MemberProfile {
  if (profiles[userId]) return profiles[userId];
  const [firstName, ...rest] = fallback.fullName.split(" ");
  return {
    firstName: firstName ?? "",
    lastName: rest.join(" "),
    phone: "",
    city: "",
    email: fallback.email,
  };
}

// Avantages membre — bénéfices non monétaires + accès tarifs préférentiels.
export const memberBenefits: { title: string; text: string; icon: string }[] = [
  { title: "Tarifs préférentiels", text: "Avantage membre sur les produits à tarif solidaire (insuline, bandelettes, consommables).", icon: "check" },
  { title: "Accompagnement prioritaire", text: "Orientation et soutien personnalisé dans les centres de rattachement.", icon: "heart" },
  { title: "Invitations aux événements", text: "Accès facilité aux ateliers d'éducation thérapeutique et aux dépistages.", icon: "calendar" },
  { title: "Informations dédiées", text: "Notifications sur les nouveautés, campagnes et ressources utiles.", icon: "bell" },
];

// Tarifs préférentiels : libellés uniquement (jamais de quantité ni de prix exact).
export type PreferentialPrice = {
  productSlug: string;
  product: string;
  publicAccess: string;
  memberAccess: string;
};

export const preferentialPrices: PreferentialPrice[] = [
  { productSlug: "insuline", product: "Insuline", publicAccess: "Tarif solidaire", memberAccess: "Tarif préférentiel membre" },
  { productSlug: "bandelettes-reactives", product: "Bandelettes réactives", publicAccess: "Tarif solidaire", memberAccess: "Tarif préférentiel membre" },
  { productSlug: "glucometre", product: "Glucomètre", publicAccess: "Tarif solidaire", memberAccess: "Tarif préférentiel membre" },
  { productSlug: "aiguilles", product: "Aiguilles pour stylo", publicAccess: "Tarif solidaire", memberAccess: "Tarif préférentiel membre" },
];
