"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Brand } from "@/lib/types";

export default function BrandsSection({ brands }: { brands: Brand[] }) {
  if (brands.length === 0) return null;

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl font-bold mb-2">Shop by Brand</h2>
          <p className="text-sm text-muted-foreground">All your favorite brands in one place</p>
        </motion.div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
          {brands.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              viewport={{ once: true }}
            >
              <Link
                href={`/products?brand=${brand.slug}`}
                className="group flex flex-col items-center justify-center p-6 rounded-2xl bg-card border border-border hover:border-purple-500/50 transition-all"
              >
                <span className="font-semibold group-hover:text-purple-400 transition-colors">
                  {brand.name}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
