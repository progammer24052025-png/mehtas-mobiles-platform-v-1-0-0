import { Suspense } from "react";
import { getProducts, getBrands, getCategories } from "@/lib/firestore";
import ProductsClient from "./ProductsClient";

export const revalidate = 3600; // Revalidate every hour for high scalability

async function ProductsPageContent() {
  const [products, brands, categories] = await Promise.all([
    getProducts({ onlyActive: true }),
    getBrands(),
    getCategories(),
  ]);

  return (
    <ProductsClient 
      initialProducts={products}
      initialBrands={brands}
      initialCategories={categories}
    />
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading products...</div>
        </div>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
