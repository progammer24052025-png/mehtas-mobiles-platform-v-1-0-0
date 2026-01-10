"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function CTASection() {
  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 to-purple-900 p-8 md:p-12 lg:p-16"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556656793-08538906a9f8?w=1920&h=600&fit=crop')] opacity-10" />
          <div className="relative z-10 max-w-2xl">
            <Badge className="mb-4 bg-white/20 text-white border-white/30">
              Why Choose Open Box?
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Premium Quality at Unbeatable Prices
            </h2>
            <p className="text-white/80 text-lg mb-6">
              Our open-box devices are thoroughly inspected and come with full manufacturer warranty. 
              Save up to 30% on flagship devices without compromising on quality.
            </p>
            <ul className="space-y-3 mb-8">
              {[
                "100% original, all original parts intact",
                "Condition graded & disclosed transparently",
                "Full manufacturer warranty included",
                "7-day easy return policy",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-white/90">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    <Sparkles className="w-3 h-3" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
            <Button size="lg" className="bg-white text-purple-900 hover:bg-white/90 gap-2">
              <Link href="/products?condition=open-box" className="flex items-center gap-2">
                Explore Open Box Deals <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
