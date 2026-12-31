import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Connexion",
  robots: { index: false, follow: false },
};

export default function ConnexionPage() {
  return (
    <>
      <PageHeader title="Connexion" subtitle="Espace réservé aux membres, professionnels, partenaires et administrateurs." />
      <div className="container-page max-w-md py-8">
        {/* Réserve la place du formulaire pour éviter que le pied de page ne saute. */}
        <Suspense fallback={<div className="card h-64" aria-hidden="true" />}>
          <LoginForm />
        </Suspense>
      </div>
    </>
  );
}
