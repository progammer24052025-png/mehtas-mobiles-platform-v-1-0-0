"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Star, Package } from "lucide-react";
import { motion } from "framer-motion";
import { Product } from "@/lib/types";
import { formatPrice, calculateDiscount } from "@/lib/data";
import { useWishlistStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { items: wishlist, addItem, removeItem } = useWishlistStore();
  const isWishlisted = wishlist.includes(product.id);

  const variants = product.variants || [];
  const lowestPrice = variants.length > 0 ? Math.min(...variants.map((v) => v.price)) : 0;
  const highestOriginalPrice = variants.length > 0 
    ? Math.max(...variants.map((v) => v.originalPrice || v.price))
    : 0;
  const hasDiscount = lowestPrice < highestOriginalPrice;
  const discount = hasDiscount
    ? calculateDiscount(highestOriginalPrice, lowestPrice)
    : 0;

  const openBoxItems = product.openBoxItems || [];
  const hasOpenBox = openBoxItems.length > 0;
  const lowestOpenBoxPrice = hasOpenBox
    ? Math.min(...openBoxItems.map((ob) => ob.price))
    : null;

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWishlisted) {
      removeItem(product.id);
    } else {
      addItem(product.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/products/${product.slug}`} className="group block">
        <div className="relative bg-card rounded-2xl overflow-hidden border border-border card-hover">
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
            {hasDiscount && (
              <Badge className="bg-green-500 text-white hover:bg-green-600">
                {discount}% OFF
              </Badge>
            )}
            {hasOpenBox && (
              <Badge
                variant="secondary"
                className="bg-purple-500/20 text-purple-400 border-purple-500/30"
              >
                <Package className="w-3 h-3 mr-1" />
                Open Box
              </Badge>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleWishlist}
            className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? "fill-red-500 text-red-500" : "text-foreground"
              }`}
            />
          </Button>

            <div className="aspect-square relative overflow-hidden bg-gradient-to-br from-secondary to-card">
              <Image
                src={product.images?.[0] || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            </div>

            <div className="p-4">
              <p className="text-xs text-muted-foreground mb-1">
                {product.brand?.name || "Premium Brand"}
              </p>
              <h3 className="font-semibold text-sm line-clamp-2 mb-2 group-hover:text-purple-400 transition-colors">
                {product.name}
              </h3>

              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{product.rating || 0}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  ({(product.reviewCount || 0).toLocaleString()} reviews)
                </span>
              </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold">
                  {formatPrice(lowestPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatPrice(highestOriginalPrice)}
                  </span>
                )}
              </div>
              {lowestOpenBoxPrice && (
                <p className="text-xs text-purple-400">
                  Open box from {formatPrice(lowestOpenBoxPrice)}
                </p>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
