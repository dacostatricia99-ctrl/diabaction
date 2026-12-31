"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

async function post(url: string, body?: unknown) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const json = await res.json();
    return res.ok ? { data: json.data } : { error: String(json.error ?? "Action impossible.") };
  } catch {
    return { error: "Réseau indisponible. Réessayez." };
  }
}

/** Crée le lien par lequel la personne choisit son mot de passe. */
export function PasswordLink({ id, hasPassword }: { id: string; hasPassword: boolean }) {
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setBusy(true);
    setError("");
    setCopied(false);
    const res = await post(`/api/v1/admin/users/${id}/password-link`);
    if ("error" in res) setError(res.error ?? "");
    else setLink(`${window.location.origin}/mot-de-passe#${res.data.token}`);
    setBusy(false);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setError("Copie impossible : sélectionnez le lien à la main.");
    }
  }

  const message = `Bonjour, voici le lien pour choisir votre mot de passe Diabaction (valable 3 jours) : ${link}`;

  return (
    <section className="card p-5">
      <h2 className="font-bold text-ink">Mot de passe</h2>
      <p className="mt-1 text-sm text-ink/70">
        {hasPassword
          ? "En cas d'oubli, envoyez un lien pour en choisir un nouveau. L'ancien reste valable jusque-là."
          : "Cette personne n'a pas encore de mot de passe. Envoyez-lui un lien pour le choisir."}
      </p>
      {link ? (
        <div className="mt-3">
          <input
            readOnly
            aria-label="Lien à envoyer"
            value={link}
            onFocus={(e) => e.target.select()}
            className="min-h-[44px] w-full rounded-lg border border-line bg-canvas px-3 text-sm"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="btn-primary">
              {copied ? "Lien copié" : "Copier le lien"}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              Envoyer par WhatsApp
            </a>
          </div>
          <p className="mt-2 text-xs text-ink/60">
            Valable 3 jours, une seule fois. Envoyez-le uniquement à la personne concernée : il donne accès à son compte.
          </p>
        </div>
      ) : (
        <button type="button" onClick={create} disabled={busy} className="btn-primary mt-3">
          {busy ? "Création…" : "Créer le lien"}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-accent">
          {error}
        </p>
      )}
    </section>
  );
}

/** Désactive ou réactive le compte. */
export function AccountStatus({ id, name, active }: { id: string; name: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (active && !confirm(`Désactiver le compte de ${name} ? Cette personne ne pourra plus se connecter.`)) return;
    setBusy(true);
    setError("");
    const res = await post(`/api/v1/admin/users/${id}/status`, { active: !active });
    if ("error" in res) setError(res.error ?? "");
    else router.refresh();
    setBusy(false);
  }

  return (
    <section className="card p-5">
      <h2 className="font-bold text-ink">{active ? "Désactiver le compte" : "Compte désactivé"}</h2>
      <p className="mt-1 text-sm text-ink/70">
        {active
          ? "La personne est déconnectée tout de suite. Vous pourrez réactiver le compte plus tard."
          : "Cette personne ne peut pas se connecter. En réactivant le compte, elle retrouve ses rôles et son mot de passe."}
      </p>
      <button type="button" onClick={toggle} disabled={busy} className="btn-outline mt-3">
        {active ? "Désactiver" : "Réactiver"}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-accent">
          {error}
        </p>
      )}
    </section>
  );
}
