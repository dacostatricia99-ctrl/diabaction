import { contact } from "@/data/demo";
import { rateLimit } from "@/lib/rateLimit";

// Alertes email à l'équipe, envoyées via Resend (https://resend.com).
// Aucune donnée personnelle dans l'email : seulement un lien vers l'admin.

const SITE_URL = "https://diabaction.com";
const TIMEOUT_MS = 5000;

// Protège le quota d'envoi quotidien si un robot remplit les formulaires.
const MAX_ALERTS = 20;
const ALERT_WINDOW_MS = 60 * 60 * 1000;

export type TeamEmailResult = { ok: true } | { ok: false; error: string };

export function teamEmailConfig() {
  const recipients = (process.env.NOTIFY_EMAIL || contact.email)
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
  return {
    apiKey: process.env.RESEND_API_KEY?.trim() ?? "",
    // Expéditeur partagé de Resend : n'écrit qu'à l'adresse du compte Resend.
    from: process.env.NOTIFY_FROM?.trim() || "Diabaction <onboarding@resend.dev>",
    recipients,
  };
}

async function send(subject: string, text: string): Promise<TeamEmailResult> {
  const { apiKey, from, recipients } = teamEmailConfig();
  if (!apiKey) return { ok: false, error: "La clé RESEND_API_KEY n'est pas configurée." };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "diabaction-web",
      },
      body: JSON.stringify({ from, to: recipients, subject, text }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) return { ok: true };
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    return { ok: false, error: `Resend a refusé l'envoi (${res.status}) : ${body?.message ?? "sans détail"}` };
  } catch (err) {
    console.error("[email] Resend injoignable:", err);
    return { ok: false, error: "Resend ne répond pas. Réessayez dans quelques minutes." };
  }
}

const ALERTS = {
  membership: {
    subject: "Nouvelle demande d'adhésion",
    text: `Une demande d'adhésion vient d'arriver sur le site.\n\nLa consulter : ${SITE_URL}/admin/adhesions`,
  },
  contact: {
    subject: "Nouveau message de contact",
    text: `Un message vient d'arriver sur le site.\n\nLe lire : ${SITE_URL}/admin/messages`,
  },
};

/** Prévient l'équipe d'une demande déjà enregistrée. N'échoue jamais : un email
 *  non parti ne doit pas faire croire au visiteur que sa demande est perdue. */
export async function alertTeam(kind: keyof typeof ALERTS): Promise<void> {
  if (!teamEmailConfig().apiKey) return;
  if (!rateLimit("team-email", MAX_ALERTS, ALERT_WINDOW_MS).ok) {
    console.warn("[email] alerte non envoyée : trop de demandes en une heure");
    return;
  }
  const result = await send(ALERTS[kind].subject, ALERTS[kind].text);
  if (!result.ok) console.error("[email] alerte non envoyée:", result.error);
}

export function sendTestEmail(): Promise<TeamEmailResult> {
  return send(
    "Test des alertes Diabaction",
    `Les alertes email fonctionnent. Vous en recevrez une à chaque adhésion ou message.\n\n${SITE_URL}/admin`
  );
}
