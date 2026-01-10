"use client";

import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Heart,
  ShoppingCart,
  Truck,
  Shield,
  RotateCcw,
  Package,
  Check,
  ChevronRight,
  Minus,
  Plus,
  Share2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import { ProductCard } from "@/components/ProductCard";
import {
  getProductBySlug,
  getProducts,
} from "@/lib/firestore";
import { formatPrice, calculateDiscount } from "@/lib/data";
import { useCartStore, useWishlistStore, useRecentlyViewedStore } from "@/lib/store";
import { Product, ProductVariant, OpenBoxItem, ConditionGrade } from "@/lib/types";
import { toast } from "sonner";

const conditionColors: Record<ConditionGrade, string> = {
  excellent: "text-green-400 bg-green-500/10 border-green-500/30",
  good: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  fair: "text-orange-400 bg-orange-500/10 border-orange-500/30",
};

const conditionLabels: Record<ConditionGrade, string> = {
  excellent: "Excellent - Like New",
  good: "Good - Minor Signs of Use",
  fair: "Fair - Visible Wear",
};

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedOpenBox, setSelectedOpenBox] = useState<OpenBoxItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [buyingMode, setBuyingMode] = useState<"new" | "open-box">("new");

  const { addItem: addToCart } = useCartStore();
  const { items: wishlist, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  const { addItem: addToRecentlyViewed } = useRecentlyViewedStore();

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      const data = await getProductBySlug(slug, true);
      setProduct(data);
      
      if (data) {
        setSelectedVariant(data.variants?.[0] || null);
        addToRecentlyViewed(data.id);
        
        // Fetch related products
        const allProducts = await getProducts({ categoryId: data.categoryId, onlyActive: true });
        setRelatedProducts(allProducts.filter(p => p.id !== data.id).slice(0, 4));
      }
      setLoading(false);
    }
    loadProduct();
  }, [slug, addToRecentlyViewed]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading product...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Product not found</h1>
          <p className="text-muted-foreground mb-4">
            The product you&apos;re looking for doesn&apos;t exist.
          </p>
          <Button asChild>
            <Link href="/products">Browse Products</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const hasOpenBox = product.openBoxItems && product.openBoxItems.length > 0;

  const currentPrice =
    buyingMode === "open-box" && selectedOpenBox
      ? selectedOpenBox.price
      : selectedVariant?.price || 0;

  const originalPrice =
    buyingMode === "open-box" && selectedOpenBox
      ? selectedOpenBox.originalPrice
      : selectedVariant?.originalPrice || selectedVariant?.price || 0;

  const discount = currentPrice < originalPrice ? calculateDiscount(originalPrice, currentPrice) : 0;

  const handleAddToCart = () => {
    if (buyingMode === "new" && selectedVariant) {
      addToCart({
        productId: product.id,
        variantId: selectedVariant.id,
        name: product.name,
        variant: selectedVariant.name,
        price: selectedVariant.price,
        originalPrice: selectedVariant.originalPrice,
        image: product.images?.[0] || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80",
        quantity,
        condition: "new",
      });
      toast.success("Added to cart", {
        description: `${product.name} - ${selectedVariant.name}`,
      });
    } else if (buyingMode === "open-box" && selectedOpenBox && selectedVariant) {
      addToCart({
        productId: product.id,
        variantId: selectedVariant.id,
        name: product.name,
        variant: `${selectedVariant.name} (Open Box - ${conditionLabels[selectedOpenBox.condition]})`,
        price: selectedOpenBox.price,
        originalPrice: selectedOpenBox.originalPrice,
        image: product.images?.[0] || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80",
        quantity: 1,
        condition: "open-box",
        serialNumber: selectedOpenBox.serialNumber,
      });
      toast.success("Added to cart", {
        description: `${product.name} - Open Box`,
      });
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    window.location.href = "/cart";
  };

  const toggleWishlist = () => {
    if (isWishlisted) {
      removeFromWishlist(product.id);
      toast.info("Removed from wishlist");
    } else {
      addToWishlist(product.id);
      toast.success("Added to wishlist");
    }
  };

  const uniqueColors = [...new Set((product.variants || []).map((v) => v.color).filter(Boolean))];
  const uniqueStorage = [...new Set((product.variants || []).map((v) => v.storage).filter(Boolean))];

  return (
    <div className="min-h-screen bg-mesh">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link href="/products" className="hover:text-foreground">
            Products
          </Link>
          {product.category && (
            <>
              <ChevronRight className="w-4 h-4" />
              <Link
                href={`/products?category=${product.category?.slug || ""}`}
                className="hover:text-foreground"
              >
                {product.category?.name || "Category"}
              </Link>
            </>
          )}
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">{product.name}</span>
        </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <div className="space-y-4">
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative aspect-square rounded-2xl overflow-hidden bg-card border border-border"
              >
                  {product.images && product.images.length > 0 ? (
                    <Image
                      src={product.images[selectedImage] || product.images[0] || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                      alt={product.name}
                      fill
                      className="object-cover"
                      priority
                    />
                  ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted">
                    <Package className="w-16 h-16 text-muted-foreground" />
                  </div>
                )}
                {discount > 0 && (
                  <Badge className="absolute top-4 left-4 bg-green-500 text-white">
                    {discount}% OFF
                  </Badge>
                )}
                {buyingMode === "open-box" && (
                  <Badge className="absolute top-4 right-4 bg-purple-500/20 text-purple-400 border-purple-500/30">
                    <Package className="w-3 h-3 mr-1" />
                    Open Box
                  </Badge>
                )}
              </motion.div>

              {product.images && product.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {product.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${
                        selectedImage === index
                          ? "border-purple-500"
                          : "border-transparent hover:border-border"
                      }`}
                      >
                        <Image
                          src={img || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                          alt={`${product.name} ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      </button>
                  ))}
                </div>
              )}
            </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Link
                  href={`/products?brand=${product.brand?.slug || ""}`}
                  className="text-sm text-purple-400 hover:underline"
                >
                  {product.brand?.name || "Premium Brand"}
                </Link>
              </div>
              <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(product.rating || 0)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  ))}
                  <span className="ml-2 font-semibold">{product.rating || 0}</span>
                </div>
                <span className="text-muted-foreground">
                  {(product.reviewCount || 0).toLocaleString()} reviews
                </span>
              </div>
            </div>

            {hasOpenBox && (
              <div className="flex gap-2">
                <Button
                  variant={buyingMode === "new" ? "default" : "outline"}
                  onClick={() => {
                    setBuyingMode("new");
                    setSelectedOpenBox(null);
                  }}
                  className="flex-1"
                >
                  New
                </Button>
                <Button
                  variant={buyingMode === "open-box" ? "default" : "outline"}
                  onClick={() => setBuyingMode("open-box")}
                  className="flex-1 gap-2"
                >
                  <Package className="w-4 h-4" />
                  Open Box
                </Button>
              </div>
            )}

            <div className="space-y-1">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold">{formatPrice(currentPrice)}</span>
                {discount > 0 && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">
                      {formatPrice(originalPrice)}
                    </span>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                      Save {formatPrice(originalPrice - currentPrice)}
                    </Badge>
                  </>
                )}
              </div>
              <p className="text-sm text-muted-foreground">Inclusive of all taxes</p>
            </div>

            {buyingMode === "new" && (
              <div className="space-y-4">
                {uniqueColors.length > 0 && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Color</label>
                      <div className="flex flex-wrap gap-2">
                        {uniqueColors.map((color) => {
                          const variant = (product.variants || []).find((v) => v.color === color);
                          const isSelected = selectedVariant?.color === color;
                          return (
                            <Button
                              key={color}
                              variant={isSelected ? "default" : "outline"}
                              size="sm"
                              onClick={() => variant && setSelectedVariant(variant)}
                            >
                              {color}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {uniqueStorage.length > 0 && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">Storage</label>
                      <div className="flex flex-wrap gap-2">
                        {uniqueStorage.map((storage) => {
                          const variant = (product.variants || []).find(
                            (v) =>
                              v.storage === storage &&
                              (selectedVariant?.color
                                ? v.color === selectedVariant.color
                                : true)
                          );
                        const isSelected = selectedVariant?.storage === storage;
                        return (
                          <Button
                            key={storage}
                            variant={isSelected ? "default" : "outline"}
                            size="sm"
                            onClick={() => variant && setSelectedVariant(variant)}
                            disabled={!variant}
                          >
                            {storage}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium mb-2 block">Quantity</label>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-12 text-center font-semibold">{quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(quantity + 1)}
                      disabled={quantity >= (selectedVariant?.stock || 10)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    {selectedVariant && (
                      <span className="text-sm text-muted-foreground">
                        {selectedVariant.stock} available
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {buyingMode === "open-box" && hasOpenBox && (
                <div className="space-y-3">
                  <label className="text-sm font-medium mb-2 block">
                    Select Open Box Unit
                  </label>
                  {(product.openBoxItems || []).map((ob) => {
                    const variant = (product.variants || []).find((v) => v.id === ob.variantId);
                    const isSelected = selectedOpenBox?.id === ob.id;
                    return (
                      <button
                        key={ob.id}
                        onClick={() => {
                          setSelectedOpenBox(ob);
                          if (variant) setSelectedVariant(variant);
                        }}
                        className={`w-full p-4 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "border-purple-500 bg-purple-500/10"
                            : "border-border hover:border-purple-500/50"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{variant?.name}</p>
                            <Badge
                              variant="outline"
                              className={`mt-2 ${conditionColors[ob.condition]}`}
                            >
                              {conditionLabels[ob.condition]}
                            </Badge>
                            {ob.conditionNotes && (
                              <p className="text-sm text-muted-foreground mt-2">
                                {ob.conditionNotes}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold">{formatPrice(ob.price)}</p>
                            <p className="text-sm text-muted-foreground line-through">
                              {formatPrice(ob.originalPrice)}
                            </p>
                            <Badge className="mt-1 bg-green-500/20 text-green-400">
                              Save {calculateDiscount(ob.originalPrice, ob.price)}%
                            </Badge>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                <div className="flex items-start gap-3 p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
                  <AlertCircle className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-purple-400">Open Box Guarantee</p>
                    <p className="text-muted-foreground">
                      All open-box items are original, all parts intact, no repairs. Full
                      manufacturer warranty included.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                size="lg"
                className="flex-1 gap-2"
                onClick={handleAddToCart}
                disabled={buyingMode === "open-box" && !selectedOpenBox}
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="flex-1"
                onClick={handleBuyNow}
                disabled={buyingMode === "open-box" && !selectedOpenBox}
              >
                Buy Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={toggleWishlist}
                className={isWishlisted ? "text-red-500" : ""}
              >
                <Heart
                  className={`w-5 h-5 ${isWishlisted ? "fill-current" : ""}`}
                />
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-purple-400" />
                </div>
                <div className="text-sm">
                  <p className="font-medium">Free Delivery</p>
                  <p className="text-muted-foreground">2-5 days</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-purple-400" />
                </div>
                <div className="text-sm">
                  <p className="font-medium">Warranty</p>
                  <p className="text-muted-foreground">1 Year</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <RotateCcw className="w-5 h-5 text-purple-400" />
                </div>
                <div className="text-sm">
                  <p className="font-medium">Easy Returns</p>
                  <p className="text-muted-foreground">7 Days</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="specifications">Specifications</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({product.reviewCount || 0})</TabsTrigger>
            </TabsList>

              <TabsContent value="description" className="mt-6">
                <div className="bg-card rounded-2xl border border-border p-6">
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {product.description}
                  </p>
                  {product.highlights && product.highlights.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-4">Key Highlights</h3>
                      <ul className="space-y-2">
                        {product.highlights.map((highlight, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="specifications" className="mt-6">
                <div className="bg-card rounded-2xl border border-border p-6">
                  {product.specifications && product.specifications.length > 0 ? (
                    <Accordion type="multiple" defaultValue={product.specifications.map((s) => s.group)}>
                      {product.specifications.map((group) => (
                        <AccordionItem key={group.group} value={group.group}>
                          <AccordionTrigger>{group.group}</AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-3">
                              {group.specs.map((spec) => (
                                <div
                                  key={spec.label}
                                  className="flex justify-between py-2 border-b border-border last:border-0"
                                >
                                  <span className="text-muted-foreground">{spec.label}</span>
                                  <span className="font-medium">{spec.value}</span>
                                </div>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ) : (
                    <p className="text-muted-foreground text-center">No specifications available.</p>
                  )}
                </div>
              </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <div className="bg-card rounded-2xl border border-border p-6">
                <div className="flex items-center gap-8 mb-8">
                  <div className="text-center">
                    <div className="text-5xl font-bold">{product.rating || 0}</div>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(product.rating || 0)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-muted-foreground"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {(product.reviewCount || 0).toLocaleString()} reviews
                    </p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {[5, 4, 3, 2, 1].map((stars) => {
                      const percentage =
                        stars === 5 ? 70 : stars === 4 ? 20 : stars === 3 ? 7 : 2;
                      return (
                        <div key={stars} className="flex items-center gap-3">
                          <span className="text-sm w-8">{stars}</span>
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-yellow-400 rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-sm text-muted-foreground w-10">
                            {percentage}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <p className="text-center text-muted-foreground">
                  Reviews coming soon! Be the first to review this product.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-6">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
