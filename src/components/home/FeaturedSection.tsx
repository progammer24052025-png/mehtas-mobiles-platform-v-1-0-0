"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const ProductCard = dynamic(() => import("@/components/ProductCard").then(mod => mod.ProductCard), {
  loading: () => <Skeleton className="h-[400px] w-full rounded-2xl" />,
  ssr: false
});

export default function FeaturedSection({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center py-16"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-500/10 flex items-center justify-center">
              <ShoppingBag className="w-10 h-10 text-purple-400" />
            </div>
            <h2 className="text-2xl font-bold mb-3">No Products Yet</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Products will appear here once they&apos;re added to the store. Check back soon!
            </p>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-center justify-between mb-10"
        >
          <div>
            <h2 className="text-2xl font-bold">Featured Products</h2>
            <p className="text-sm text-muted-foreground">Our most popular picks</p>
          </div>
          <Button variant="ghost" asChild className="gap-2">
            <Link href="/products">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 8).map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
