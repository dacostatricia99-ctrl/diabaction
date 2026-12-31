"use client";

import { useState } from "react";
import Link from "next/link";

const inputClass = "min-h-[44px] rounded-lg border border-line px-3";

/** Le jeton est lu après le « # » de l'adresse : il n'est jamais envoyé au
 *  serveur à l'ouverture de la page, ni par l'aperçu d'une messagerie. */
export function PasswordForm() {
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password"));
    if (password !== data.get("confirm")) {
      setError("Les deux mots de passe sont différents.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: window.location.hash.slice(1), password }),
      });
      const json = await res.json();
      if (res.ok) {
        window.history.replaceState(null, "", window.location.pathname);
        setDone(true);
      } else {
        setError(json.error ?? "Enregistrement impossible.");
      }
    } catch {
      setError("Réseau indisponible. Réessayez.");
    }
    setSaving(false);
  }

  if (done) {
    return (
      <div className="card p-6">
        <p role="status" className="font-semibold text-success">
          Votre mot de passe est enregistré.
        </p>
        <Link href="/connexion" className="btn-primary mt-4 inline-flex">
          Se connecter
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 p-6">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-semibold text-ink">Nouveau mot de passe</span>
        <input
          name="password"
          type={visible ? "text" : "password"}
          required
          minLength={12}
          maxLength={200}
          autoComplete="new-password"
          className={inputClass}
        />
        <span className="text-xs text-ink/60">12 caractères minimum. Une phrase facile à retenir convient très bien.</span>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-semibold text-ink">Confirmer le mot de passe</span>
        <input
          name="confirm"
          type={visible ? "text" : "password"}
          required
          autoComplete="new-password"
          className={inputClass}
        />
      </label>
      <label className="flex min-h-[44px] items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="h-5 w-5" />
        Afficher le mot de passe
      </label>

      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}

      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
