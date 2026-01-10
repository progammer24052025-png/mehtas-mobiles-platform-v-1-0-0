"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ChevronRight,
  Package,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlistStore, useCartStore } from "@/lib/store";
import { formatPrice, calculateDiscount } from "@/lib/data";
import { getProducts } from "@/lib/firestore";
import { Product } from "@/lib/types";
import { toast } from "sonner";

export default function WishlistPage() {
  const { items: wishlistIds, removeItem } = useWishlistStore();
  const { addItem: addToCart } = useCartStore();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
      async function loadProducts() {
        try {
          const data = await getProducts({ onlyActive: true });
          setAllProducts(data);
        } catch (error) {
        console.error("Error loading products for wishlist:", error);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const wishlistProducts = allProducts.filter((p) => wishlistIds.includes(p.id));

  const handleAddToCart = (product: Product) => {
    const variant = product.variants?.[0];
    if (variant) {
      addToCart({
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        variant: variant.name,
        price: variant.price,
        originalPrice: variant.originalPrice,
        image: product.images?.[0] || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80",
        quantity: 1,
        condition: "new",
      });
      toast.success("Added to cart", {
        description: `${product.name} - ${variant.name}`,
      });
    } else {
      toast.error("Product variant not found");
    }
  };

  const handleRemoveFromWishlist = (productId: string) => {
    removeItem(productId);
    toast.info("Removed from wishlist");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading wishlist...</div>
      </div>
    );
  }

  if (wishlistProducts.length === 0) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-secondary flex items-center justify-center">
            <Heart className="w-12 h-12 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Your wishlist is empty</h1>
          <p className="text-muted-foreground mb-6">
            Save items you love to your wishlist and find them here.
          </p>
          <Button size="lg" asChild>
            <Link href="/products" className="gap-2">
              Explore Products <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">Wishlist</span>
        </nav>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">My Wishlist</h1>
            <p className="text-muted-foreground">
              {wishlistProducts.length} item{wishlistProducts.length !== 1 ? "s" : ""} saved
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistProducts.map((product, index) => {
            const variant = product.variants?.[0];
            const hasDiscount = variant?.originalPrice && variant.originalPrice > variant.price;
            const discount = hasDiscount
              ? calculateDiscount(variant.originalPrice!, variant.price)
              : 0;
            const hasOpenBox = product.openBoxItems && product.openBoxItems.length > 0;

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-card rounded-2xl border border-border overflow-hidden hover:border-purple-500/50 transition-all hover:shadow-lg hover:shadow-purple-500/5"
              >
                <Link href={`/products/${product.slug}`}>
                    <div className="relative aspect-square overflow-hidden bg-secondary">
                      <Image
                        src={product.images?.[0] || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    {discount > 0 && (
                      <Badge className="absolute top-3 left-3 bg-green-500 text-white">
                        {discount}% OFF
                      </Badge>
                    )}
                    {hasOpenBox && (
                      <Badge className="absolute top-3 right-3 bg-purple-500/20 text-purple-400 border-purple-500/30">
                        <Package className="w-3 h-3 mr-1" />
                        Open Box
                      </Badge>
                    )}
                  </div>
                </Link>

                <div className="p-4">
                  <Link href={`/products/${product.slug}`}>
                    <p className="text-xs text-purple-400 mb-1">{product.brand?.name || "Premium Brand"}</p>
                    <h3 className="font-semibold line-clamp-2 group-hover:text-purple-400 transition-colors mb-2">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-lg font-bold">
                      {formatPrice(variant?.price || 0)}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm text-muted-foreground line-through">
                        {formatPrice(variant.originalPrice!)}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      className="flex-1 gap-2"
                      size="sm"
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="flex-shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleRemoveFromWishlist(product.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
