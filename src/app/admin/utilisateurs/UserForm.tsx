"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ASSIGNABLE_ROLES, ROLE_LABELS, ROLES, type RoleKey } from "@/lib/rbac";

const roleHelp: Partial<Record<RoleKey, string>> = {
  [ROLES.MEMBER]: "Espace membre",
  [ROLES.HEALTH_PROFESSIONAL]: "Espace professionnel",
  [ROLES.PARTNER]: "Chiffres globaux et exports, sans données personnelles",
  [ROLES.ADMIN]: "Contenu du site, demandes d'adhésion et messages",
  [ROLES.SUPER_ADMIN]: "Accès complet, y compris les comptes",
};

/** Création (sans `id`) ou modification d'un compte. */
export function UserForm({ id, initial }: { id?: string; initial: { fullName: string; email: string; roles: RoleKey[] } }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  function set(changes: Partial<typeof values>) {
    setState("idle");
    setValues((v) => ({ ...v, ...changes }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("saving");
    setError("");
    try {
      const res = await fetch(id ? `/api/v1/admin/users/${id}` : "/api/v1/admin/users", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Enregistrement impossible.");
        setState("idle");
        return;
      }
      if (id) setState("saved");
      else router.push(`/admin/utilisateurs/${json.data.id}`);
      router.refresh();
    } catch {
      setError("Réseau indisponible. Réessayez.");
      setState("idle");
    }
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 p-5">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-semibold text-ink">Nom complet</span>
        <input
          name="fullName"
          required
          maxLength={120}
          autoComplete="off"
          value={values.fullName}
          onChange={(e) => set({ fullName: e.target.value })}
          className="min-h-[44px] rounded-lg border border-line px-3"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-semibold text-ink">Email de connexion</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="off"
          value={values.email}
          onChange={(e) => set({ email: e.target.value })}
          className="min-h-[44px] rounded-lg border border-line px-3"
        />
      </label>
      <fieldset className="text-sm">
        <legend className="font-semibold text-ink">Rôles</legend>
        {ASSIGNABLE_ROLES.map((r) => (
          <label key={r} className="mt-2 flex min-h-[44px] items-center gap-3">
            <input
              type="checkbox"
              name={r}
              checked={values.roles.includes(r)}
              onChange={(e) =>
                set({ roles: e.target.checked ? [...values.roles, r] : values.roles.filter((x) => x !== r) })
              }
              className="h-5 w-5 shrink-0"
            />
            <span>
              <span className="font-semibold text-ink">{ROLE_LABELS[r]}</span>
              <span className="block text-ink/70">{roleHelp[r]}</span>
            </span>
          </label>
        ))}
        {id && (
          <p className="mt-2 text-xs text-ink/70">
            Un rôle retiré s'applique tout de suite. Un rôle ajouté s'applique à la prochaine connexion.
          </p>
        )}
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}
      {state === "saved" && (
        <p role="status" className="text-sm font-semibold text-success">
          Enregistré.
        </p>
      )}

      <button type="submit" disabled={state === "saving"} className="btn-primary w-fit">
        {state === "saving" ? "Enregistrement…" : id ? "Enregistrer" : "Créer le compte"}
      </button>
    </form>
  );
}
