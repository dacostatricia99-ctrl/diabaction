"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      <h1 className="text-xl font-bold text-ink">Page momentanément indisponible</h1>
      <p className="mt-2 text-ink/70">Les informations n'ont pas pu être chargées. Réessayez dans un instant.</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">
        Réessayer
      </button>
    </div>
  );
}
