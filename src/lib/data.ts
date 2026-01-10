import { Product, Brand, Category, Banner } from "./types";

export const brands: Brand[] = [];

export const categories: Category[] = [];

export const banners: Banner[] = [];

export const products: Product[] = [];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.category.slug === categorySlug);
}

export function getProductsByBrand(brandSlug: string): Product[] {
  return products.filter((p) => p.brand.slug === brandSlug);
}

export function getOpenBoxProducts(): Product[] {
  return products.filter((p) => p.openBoxItems && p.openBoxItems.length > 0);
}

export function getFeaturedProducts(): Product[] {
  return products.slice(0, 8);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function calculateDiscount(originalPrice: number, salePrice: number): number {
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
}
