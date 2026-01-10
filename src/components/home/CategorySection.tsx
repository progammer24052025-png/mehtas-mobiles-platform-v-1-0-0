"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Smartphone, Tablet, Laptop, Watch, Headphones, Zap } from "lucide-react";
import { Category } from "@/lib/types";

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  smartphones: Smartphone,
  tablets: Tablet,
  laptops: Laptop,
  smartwatches: Watch,
  audio: Headphones,
  accessories: Zap,
};

export default function CategorySection({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold mb-3">Shop by Category</h2>
          <p className="text-muted-foreground">Find exactly what you&apos;re looking for</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category, index) => {
            const IconComponent = categoryIcons[category.slug] || Smartphone;
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                viewport={{ once: true }}
              >
                <Link
                  href={`/products?category=${category.slug}`}
                  className="group block p-6 rounded-2xl bg-card border border-border hover:border-purple-500/50 transition-all hover:shadow-lg hover:shadow-purple-500/5"
                >
                  <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <IconComponent className="w-7 h-7 text-purple-400" />
                  </div>
                  <h3 className="text-center font-medium text-sm group-hover:text-purple-400 transition-colors">
                    {category.name}
                  </h3>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
