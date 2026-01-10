"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  Shield,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product, Banner, Brand, Category } from "@/lib/types";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// Dynamic imports for sections below the fold
const CategorySection = dynamic(() => import("./home/CategorySection"), {
  loading: () => <Skeleton className="h-[300px] w-full" />,
});
const OpenBoxSection = dynamic(() => import("./home/OpenBoxSection"), {
  loading: () => <Skeleton className="h-[400px] w-full" />,
});
const FeaturedSection = dynamic(() => import("./home/FeaturedSection"), {
  loading: () => <Skeleton className="h-[400px] w-full" />,
});
const BrandsSection = dynamic(() => import("./home/BrandsSection"), {
  loading: () => <Skeleton className="h-[200px] w-full" />,
});
const CTASection = dynamic(() => import("./home/CTASection"), {
  loading: () => <Skeleton className="h-[400px] w-full" />,
});

const features = [
  {
    icon: Truck,
    title: "Free Delivery",
    description: "Same-day in Vadodara",
  },
  {
    icon: Shield,
    title: "Warranty Assured",
    description: "Full manufacturer warranty",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "7-day return policy",
  },
  {
    icon: Sparkles,
    title: "Quality Checked",
    description: "Every open-box verified",
  },
];

const defaultHeroSlides = [
  {
    id: "default-1",
    title: "Welcome to Mehta's Mobiles",
    subtitle: "Your trusted destination for premium devices",
    description: "Discover new and open-box smartphones, tablets, laptops and more at unbeatable prices.",
    image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=1200&h=800&fit=crop",
    link: "/products",
    badge: "Shop Now",
  },
];

interface HomePageProps {
  initialProducts?: Product[];
  initialBanners?: Banner[];
  initialBrands?: Brand[];
  initialCategories?: Category[];
}

export function HomePage({ 
  initialProducts = [], 
  initialBanners = [], 
  initialBrands = [], 
  initialCategories = [] 
}: HomePageProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [banners, setBanners] = useState<Banner[]>(initialBanners);
  const [brands, setBrands] = useState<Brand[]>(initialBrands);
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  useEffect(() => {
    if (initialProducts.length) setProducts(initialProducts);
    if (initialBanners.length) setBanners(initialBanners);
    if (initialBrands.length) setBrands(initialBrands);
    if (initialCategories.length) setCategories(initialCategories);
  }, [initialProducts, initialBanners, initialBrands, initialCategories]);

  const openBoxProducts = products.filter(p => p.openBoxItems && p.openBoxItems.length > 0);
  const heroSlides = banners.length > 0 ? banners : defaultHeroSlides;

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

  return (
    <div className="min-h-screen bg-mesh">
      <section className="relative h-[70vh] lg:h-[80vh] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
              {heroSlides[currentSlide] && (
                <Image
                  src={heroSlides[currentSlide].image || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=1200&h=800&fit=crop"}
                  alt={heroSlides[currentSlide].title || "Mehta's Mobiles Banner"}
                  fill
                  className="object-cover"
                  priority
                />
              )}
          </motion.div>
        </AnimatePresence>

        <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <motion.div
            key={`content-${currentSlide}`}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-xl"
          >
            {heroSlides[currentSlide] && (
              <>
                <Badge className="mb-4 bg-purple-500/20 text-purple-400 border-purple-500/30">
                  {heroSlides[currentSlide].badge}
                </Badge>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
                  {heroSlides[currentSlide].title}
                </h1>
                <p className="text-xl sm:text-2xl text-gradient font-semibold mb-3">
                  {heroSlides[currentSlide].subtitle}
                </p>
                <p className="text-muted-foreground text-lg mb-8">
                  {heroSlides[currentSlide].description}
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button size="lg" asChild className="gap-2 bg-white text-black hover:bg-white/90">
                    <Link href={heroSlides[currentSlide].link || "/products"}>
                      Shop Now <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/products">View All Products</Link>
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        </div>

        {heroSlides.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={prevSlide} className="rounded-full bg-background/20 backdrop-blur-sm">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="flex gap-2">
              {heroSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    currentSlide === index ? "w-8 bg-purple-500" : "bg-white/40"
                  }`}
                />
              ))}
            </div>
            <Button variant="ghost" size="icon" onClick={nextSlide} className="rounded-full bg-background/20 backdrop-blur-sm">
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        )}
      </section>

      <section className="py-8 border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CategorySection categories={categories} />
      <OpenBoxSection products={openBoxProducts} />
      <FeaturedSection products={products} />
      <BrandsSection brands={brands} />
      <CTASection />
    </div>
  );
}
