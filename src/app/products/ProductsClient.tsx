"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Filter,
  SlidersHorizontal,
  Grid3X3,
  LayoutList,
  X,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/components/ProductCard";
import { formatPrice } from "@/lib/data";
import { Product, Brand, Category } from "@/lib/types";

const sortOptions = [
  { value: "relevance", label: "Relevance" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Rating" },
  { value: "newest", label: "Newest First" },
];

const ramOptions = ["4GB", "6GB", "8GB", "12GB", "16GB"];
const storageOptions = ["64GB", "128GB", "256GB", "512GB", "1TB"];

interface ProductsClientProps {
  initialProducts: Product[];
  initialBrands: Brand[];
  initialCategories: Category[];
}

export default function ProductsClient({
  initialProducts,
  initialBrands,
  initialCategories,
}: ProductsClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [filteredProducts, setFilteredProducts] = useState<Product[]>(initialProducts);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCondition, setSelectedCondition] = useState<string | null>(null);
  const [selectedRam, setSelectedRam] = useState<string[]>([]);
  const [selectedStorage, setSelectedStorage] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200000]);
  const [sortBy, setSortBy] = useState("relevance");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const category = searchParams.get("category");
    const brand = searchParams.get("brand");
    const condition = searchParams.get("condition");
    const q = searchParams.get("q");

    if (category) setSelectedCategories([category]);
    if (brand) setSelectedBrands([brand]);
    if (condition) setSelectedCondition(condition);
    if (q) setSearchQuery(q);
  }, [searchParams]);

  useEffect(() => {
    let filtered = [...initialProducts];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.brand?.name?.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    if (selectedBrands.length > 0) {
      filtered = filtered.filter((p) => p.brand && selectedBrands.includes(p.brand.slug));
    }

    if (selectedCategories.length > 0) {
      filtered = filtered.filter((p) =>
        p.category && selectedCategories.includes(p.category.slug)
      );
    }

    if (selectedCondition === "open-box") {
      filtered = filtered.filter(
        (p) => p.openBoxItems && p.openBoxItems.length > 0
      );
    }

    if (selectedRam.length > 0) {
      filtered = filtered.filter((p) =>
        p.variants?.some((v) => v.ram && selectedRam.includes(v.ram))
      );
    }

    if (selectedStorage.length > 0) {
      filtered = filtered.filter((p) =>
        p.variants?.some((v) => v.storage && selectedStorage.includes(v.storage))
      );
    }

    if (filtered.length > 0) {
      filtered = filtered.filter((p) => {
        if (!p.variants || p.variants.length === 0) return true;
        // Check if ANY variant matches the price range
        return p.variants.some((v) => v.price >= priceRange[0] && v.price <= priceRange[1]);
      });
    }

    switch (sortBy) {
      case "price_asc":
        filtered.sort((a, b) => {
          const minA = a.variants?.length ? Math.min(...a.variants.map((v) => v.price)) : 0;
          const minB = b.variants?.length ? Math.min(...b.variants.map((v) => v.price)) : 0;
          return minA - minB;
        });
        break;
      case "price_desc":
        filtered.sort((a, b) => {
          const minA = a.variants?.length ? Math.min(...a.variants.map((v) => v.price)) : 0;
          const minB = b.variants?.length ? Math.min(...b.variants.map((v) => v.price)) : 0;
          return minB - minA;
        });
        break;
      case "rating":
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "newest":
        filtered.sort((a, b) => {
          const dateA = a.createdAt instanceof Date ? a.createdAt.getTime() : (Number(a.createdAt) || 0);
          const dateB = b.createdAt instanceof Date ? b.createdAt.getTime() : (Number(b.createdAt) || 0);
          return dateB - dateA;
        });
        break;
    }

    setFilteredProducts(filtered);
  }, [
    initialProducts,
    searchQuery,
    selectedBrands,
    selectedCategories,
    selectedCondition,
    selectedRam,
    selectedStorage,
    priceRange,
    sortBy,
  ]);

  const activeFilterCount =
    selectedBrands.length +
    selectedCategories.length +
    (selectedCondition ? 1 : 0) +
    selectedRam.length +
    selectedStorage.length +
    (priceRange[0] > 0 || priceRange[1] < 200000 ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedCondition(null);
    setSelectedRam([]);
    setSelectedStorage([]);
    setPriceRange([0, 200000]);
    setSearchQuery("");
    router.push("/products");
  };

  const toggleBrand = (slug: string) => {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((b) => b !== slug) : [...prev, slug]
    );
  };

  const toggleCategory = (slug: string) => {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  };

  const toggleRam = (ram: string) => {
    setSelectedRam((prev) =>
      prev.includes(ram) ? prev.filter((r) => r !== ram) : [...prev, ram]
    );
  };

  const toggleStorage = (storage: string) => {
    setSelectedStorage((prev) =>
      prev.includes(storage)
        ? prev.filter((s) => s !== storage)
        : [...prev, storage]
    );
  };

  const FiltersPanel = () => (
    <div className="space-y-6">
      {activeFilterCount > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} applied
          </span>
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            Clear all
          </Button>
        </div>
      )}

      <Accordion type="multiple" defaultValue={["condition", "brands", "price"]}>
        <AccordionItem value="condition">
          <AccordionTrigger>Condition</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={selectedCondition === null}
                  onCheckedChange={() => setSelectedCondition(null)}
                />
                <span className="text-sm">All</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={selectedCondition === "new"}
                  onCheckedChange={() =>
                    setSelectedCondition(selectedCondition === "new" ? null : "new")
                  }
                />
                <span className="text-sm">New</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={selectedCondition === "open-box"}
                  onCheckedChange={() =>
                    setSelectedCondition(
                      selectedCondition === "open-box" ? null : "open-box"
                    )
                  }
                />
                <span className="text-sm flex items-center gap-2">
                  <Package className="w-3.5 h-3.5 text-purple-400" />
                  Open Box
                </span>
              </label>
            </div>
          </AccordionContent>
        </AccordionItem>

        {initialBrands.length > 0 && (
          <AccordionItem value="brands">
            <AccordionTrigger>Brands</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                {initialBrands.map((brand) => (
                  <label
                    key={brand.id}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedBrands.includes(brand.slug)}
                      onCheckedChange={() => toggleBrand(brand.slug)}
                    />
                    <span className="text-sm">{brand.name}</span>
                  </label>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {initialCategories.length > 0 && (
          <AccordionItem value="categories">
            <AccordionTrigger>Categories</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                {initialCategories.map((category) => (
                  <label
                    key={category.id}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedCategories.includes(category.slug)}
                      onCheckedChange={() => toggleCategory(category.slug)}
                    />
                    <span className="text-sm">{category.name}</span>
                  </label>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        <AccordionItem value="price">
          <AccordionTrigger>Price Range</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4">
              <Slider
                value={priceRange}
                onValueChange={(value) =>
                  setPriceRange(value as [number, number])
                }
                min={0}
                max={200000}
                step={5000}
                className="mt-2"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{formatPrice(priceRange[0])}</span>
                <span>{formatPrice(priceRange[1])}</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="ram">
          <AccordionTrigger>RAM</AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-wrap gap-2">
              {ramOptions.map((ram) => (
                <Badge
                  key={ram}
                  variant={selectedRam.includes(ram) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleRam(ram)}
                >
                  {ram}
                </Badge>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="storage">
          <AccordionTrigger>Storage</AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-wrap gap-2">
              {storageOptions.map((storage) => (
                <Badge
                  key={storage}
                  variant={selectedStorage.includes(storage) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleStorage(storage)}
                >
                  {storage}
                </Badge>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );

  if (!mounted) {
    return (
      <div className="min-h-screen bg-mesh">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse text-muted-foreground">Initializing store...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh" suppressHydrationWarning>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">
              {selectedCondition === "open-box"
                ? "Open Box Deals"
                : selectedCategories.length === 1
                ? initialCategories.find((c) => c.slug === selectedCategories[0])?.name
                : selectedBrands.length === 1
                ? initialBrands.find((b) => b.slug === selectedBrands[0])?.name
                : searchQuery
                ? `Results for "${searchQuery}"`
                : "All Products"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {filteredProducts.length} product
              {filteredProducts.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden gap-2">
                  <Filter className="w-4 h-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <Badge className="ml-1 h-5 w-5 p-0 flex items-center justify-center">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FiltersPanel />
                </div>
              </SheetContent>
            </Sheet>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="hidden sm:flex items-center gap-1 border rounded-lg p-1">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="icon"
                className="h-8 w-8"
                onClick={() => setViewMode("grid")}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="icon"
                className="h-8 w-8"
                onClick={() => setViewMode("list")}
              >
                <LayoutList className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {activeFilterCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {selectedBrands.map((brand) => (
              <Badge
                key={brand}
                variant="secondary"
                className="gap-1 cursor-pointer"
                onClick={() => toggleBrand(brand)}
              >
                {initialBrands.find((b) => b.slug === brand)?.name}
                <X className="w-3 h-3" />
              </Badge>
            ))}
            {selectedCategories.map((cat) => (
              <Badge
                key={cat}
                variant="secondary"
                className="gap-1 cursor-pointer"
                onClick={() => toggleCategory(cat)}
              >
                {initialCategories.find((c) => c.slug === cat)?.name}
                <X className="w-3 h-3" />
              </Badge>
            ))}
            {selectedCondition && (
              <Badge
                variant="secondary"
                className="gap-1 cursor-pointer"
                onClick={() => setSelectedCondition(null)}
              >
                {selectedCondition === "open-box" ? "Open Box" : "New"}
                <X className="w-3 h-3" />
              </Badge>
            )}
            {(priceRange[0] > 0 || priceRange[1] < 200000) && (
              <Badge
                variant="secondary"
                className="gap-1 cursor-pointer"
                onClick={() => setPriceRange([0, 200000])}
              >
                {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                <X className="w-3 h-3" />
              </Badge>
            )}
          </div>
        )}

        <div className="flex gap-8">
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 bg-card rounded-2xl border border-border p-6">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </h2>
              <FiltersPanel />
            </div>
          </aside>

          <main className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No products found</h3>
                <p className="text-muted-foreground mb-6">
                  {initialProducts.length === 0
                    ? "Products will appear here once they're added to the store."
                    : "Try adjusting your filters or search query"}
                </p>
                {activeFilterCount > 0 && (
                  <Button onClick={clearAllFilters}>Clear Filters</Button>
                )}
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    : "space-y-4"
                }
              >
                {filteredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
