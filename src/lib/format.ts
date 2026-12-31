// Aides de formatage et de contact rapide.

const MONTHS_SHORT = ["JANV", "FÉVR", "MARS", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"];

// Heure du Congo (UTC+1 toute l'année), quel que soit le fuseau du serveur ou du visiteur.
const TIME_ZONE = "Africa/Brazzaville";
const CONGO_OFFSET = "+01:00";
const CONGO_OFFSET_MS = 3600_000;

/** ISO → valeur d'un <input type="datetime-local"> à l'heure du Congo. */
export function isoToCongoInput(iso?: string): string {
  return iso ? new Date(+new Date(iso) + CONGO_OFFSET_MS).toISOString().slice(0, 16) : "";
}

/** Valeur d'un <input type="datetime-local"> (heure du Congo) → ISO ; null si invalide. */
export function congoInputToIso(value: string): string | null {
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(value);
  const d = new Date(hasZone ? value : `${value}${CONGO_OFFSET}`);
  return Number.isNaN(+d) ? null : d.toISOString();
}

export function dateParts(iso: string) {
  const d = new Date(+new Date(iso) + CONGO_OFFSET_MS);
  return { day: String(d.getUTCDate()).padStart(2, "0"), month: MONTHS_SHORT[d.getUTCMonth()] };
}

export function timeRange(startIso: string, endIso?: string) {
  const fmt = (iso: string) =>
    new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE }).replace(":", "h");
  return endIso ? `${fmt(startIso)} – ${fmt(endIso)}` : fmt(startIso);
}

export function fullDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  });
}

/** Date courte à l'heure du Congo, ex. « 5 mars 2026 ». */
export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  });
}

/** ISO → mois "YYYY-MM" à l'heure du Congo. */
export function monthKey(iso: string) {
  return new Date(+new Date(iso) + CONGO_OFFSET_MS).toISOString().slice(0, 7);
}

/** "YYYY-MM" → libellé court, ex. « juin 26 ». */
export function monthLabel(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("fr-FR", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

/** Liens de contact direct (objectif « contacter en 1 clic »). */
export const telLink = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
export const whatsappLink = (phone: string) => `https://wa.me/${phone.replace(/[^0-9]/g, "")}`;
export const mailLink = (email: string) => `mailto:${email}`;
export const directionsLink = (lat: number, lng: number) =>
  `https://www.openstreetmap.org/directions?to=${lat}%2C${lng}`;
