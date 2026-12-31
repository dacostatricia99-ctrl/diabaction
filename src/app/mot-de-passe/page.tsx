import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { PasswordForm } from "./PasswordForm";

export const metadata: Metadata = {
  title: "Choisir mon mot de passe",
  robots: { index: false, follow: false },
};

export default function MotDePassePage() {
  return (
    <>
      <PageHeader title="Choisir mon mot de passe" subtitle="Il vous servira à vous connecter à votre espace." />
      <div className="container-page max-w-md py-8">
        <PasswordForm />
      </div>
    </>
  );
}
