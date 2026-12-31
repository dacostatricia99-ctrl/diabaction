import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { listProducts } from "@/lib/repo/products";
import { ProductsExplorer } from "./ProductsExplorer";

// Rafraîchi à chaque écriture admin (publishChange) ; délai de secours sinon.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Produits à tarif solidaire",
  description:
    "Insuline, bandelettes, glucomètres et consommables accessibles à tous selon un modèle de tarif solidaire. Avantage membre.",
};

export default async function ProduitsPage() {
  const products = await listProducts();
  return (
    <>
      <PageHeader
        title="Produits à tarif solidaire"
        subtitle="Des produits accessibles à tous. Les membres bénéficient de tarifs préférentiels."
      />
      <div className="container-page py-8">
        <ProductsExplorer products={products} />
      </div>
    </>
  );
}
