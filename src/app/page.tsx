import { HomePage } from "@/components/HomePage";
import { getProducts, getBanners, getBrands, getCategories } from "@/lib/firestore";

export default async function Home() {
  const [products, banners, brands, categories] = await Promise.all([
    getProducts({ onlyActive: true }),
    getBanners(),
    getBrands(),
    getCategories(),
  ]);

  return (
    <HomePage 
      initialProducts={products} 
      initialBanners={banners} 
      initialBrands={brands} 
      initialCategories={categories} 
    />
  );
}
