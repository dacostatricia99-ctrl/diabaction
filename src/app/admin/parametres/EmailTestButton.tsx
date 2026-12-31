"use client";

import { useState } from "react";

export function EmailTestButton() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  async function sendTest() {
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/v1/admin/email-test", { method: "POST" });
      const body = await res.json().catch(() => null);
      setResult(
        res.ok
          ? { ok: true, text: "Email envoyé. Vérifiez la boîte de réception et les spams." }
          : { ok: false, text: body?.error ?? "Envoi impossible." }
      );
    } catch {
      setResult({ ok: false, text: "Connexion impossible. Réessayez." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <button type="button" onClick={sendTest} disabled={busy} className="btn-primary">
        {busy ? "Envoi…" : "Envoyer un email de test"}
      </button>
      {result && (
        <p role="status" className={`mt-3 break-words text-sm font-semibold ${result.ok ? "text-success" : "text-accent"}`}>
          {result.text}
        </p>
      )}
    </div>
  );
}
