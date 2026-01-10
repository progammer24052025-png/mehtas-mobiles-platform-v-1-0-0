"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  Package,
  Truck,
  Shield,
  Tag,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useCartStore, CartItem } from "@/lib/store";
import { formatPrice } from "@/lib/data";
import { toast } from "sonner";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, getTotalPrice } = useCartStore();
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [isVadodara, setIsVadodara] = useState(false);

  const subtotal = getTotalPrice();
  const shippingCost = (subtotal > 10000 || isVadodara) ? 0 : 99;
  const total = subtotal - discount + shippingCost;

  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === "WELCOME10") {
      const discountAmount = Math.min(subtotal * 0.1, 5000);
      setDiscount(discountAmount);
      setAppliedCoupon("WELCOME10");
      toast.success("Coupon applied!", {
        description: `You saved ${formatPrice(discountAmount)}`,
      });
    } else if (couponCode.toUpperCase() === "OPENBOX15") {
      const discountAmount = Math.min(subtotal * 0.15, 10000);
      setDiscount(discountAmount);
      setAppliedCoupon("OPENBOX15");
      toast.success("Coupon applied!", {
        description: `You saved ${formatPrice(discountAmount)}`,
      });
    } else {
      toast.error("Invalid coupon code");
    }
    setCouponCode("");
  };

  const handleRemoveCoupon = () => {
    setDiscount(0);
    setAppliedCoupon(null);
    toast.info("Coupon removed");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-secondary flex items-center justify-center">
            <ShoppingBag className="w-12 h-12 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground mb-6">
            Looks like you haven&apos;t added anything to your cart yet.
          </p>
          <Button size="lg" asChild>
            <Link href="/products" className="gap-2">
              Start Shopping <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">Shopping Cart</span>
        </nav>

        <h1 className="text-3xl font-bold mb-8">Shopping Cart ({items.length} items)</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <CartItemCard
                  key={item.id}
                  item={item}
                  onRemove={() => {
                    removeItem(item.id);
                    toast.info("Item removed from cart");
                  }}
                  onUpdateQuantity={(qty) => updateQuantity(item.id, qty)}
                />
              ))}
            </AnimatePresence>

            <div className="flex justify-between items-center pt-4">
              <Button variant="ghost" onClick={clearCart} className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear Cart
              </Button>
              <Button variant="outline" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl border border-border p-6 sticky top-24 space-y-6">
              <h2 className="text-xl font-semibold">Order Summary</h2>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1"
                    />
                    <Button onClick={handleApplyCoupon} disabled={!couponCode}>
                      Apply
                    </Button>
                  </div>
                  {appliedCoupon && (
                    <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-green-400" />
                        <span className="text-sm font-medium text-green-400">
                          {appliedCoupon}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveCoupon}
                        className="h-auto p-1 text-muted-foreground hover:text-foreground"
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Try: WELCOME10 for 10% off, OPENBOX15 for 15% off
                  </p>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-400">Discount</span>
                      <span className="text-green-400">-{formatPrice(discount)}</span>
                    </div>
                  )}
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Shipping</span>
                        <span>
                          {shippingCost === 0 ? (
                            <span className="text-green-400">FREE</span>
                          ) : (
                            formatPrice(shippingCost)
                          )}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-purple-400" />
                          <span className="text-xs font-medium">Delivery in Vadodara?</span>
                        </div>
                        <Button
                          variant={isVadodara ? "default" : "outline"}
                          size="sm"
                          onClick={() => setIsVadodara(!isVadodara)}
                          className={`h-7 px-3 text-[10px] ${isVadodara ? "bg-green-600 hover:bg-green-700" : ""}`}
                        >
                          {isVadodara ? "Yes" : "No"}
                        </Button>
                      </div>
                      {isVadodara && (
                        <p className="text-[10px] text-green-400 font-medium -mt-1">
                          Yay! Free shipping & same-day delivery applied.
                        </p>
                      )}
                    {shippingCost > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Free shipping on orders above {formatPrice(10000)}
                      </p>
                    )}

                </div>

                <Separator />

                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>

                <Button size="lg" className="w-full gap-2" asChild>
                  <Link href="/checkout">
                    Proceed to Checkout <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>

                <div className="space-y-3 pt-4">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Truck className="w-4 h-4 text-purple-400" />
                    <span>Free delivery on orders above {formatPrice(10000)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Shield className="w-4 h-4 text-purple-400" />
                    <span>Secure payment via Razorpay</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Package className="w-4 h-4 text-purple-400" />
                    <span>7-day easy returns</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartItemCard({
  item,
  onRemove,
  onUpdateQuantity,
}: {
  item: CartItem;
  onRemove: () => void;
  onUpdateQuantity: (quantity: number) => void;
}) {
  const isOpenBox = item.condition === "open-box";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className="bg-card rounded-2xl border border-border p-4 sm:p-6"
    >
      <div className="flex gap-4 sm:gap-6">
        <Link href={`/products/${item.productId}`} className="flex-shrink-0">
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-secondary">
              <Image
                src={item.image || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                alt={item.name}
                fill
                className="object-cover"
              />
              {isOpenBox && (
              <Badge className="absolute bottom-1 left-1 bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                Open Box
              </Badge>
            )}
          </div>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Link
                href={`/products/${item.productId}`}
                className="font-semibold hover:text-purple-400 transition-colors line-clamp-1"
              >
                {item.name}
              </Link>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                {item.variant}
              </p>
              {item.serialNumber && (
                <p className="text-xs text-muted-foreground mt-1">
                  S/N: {item.serialNumber}
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onRemove}
              className="text-muted-foreground hover:text-destructive flex-shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-end justify-between mt-4">
            <div className="flex items-center gap-3">
              {!isOpenBox && (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onUpdateQuantity(Math.max(1, item.quantity - 1))}
                    disabled={item.quantity <= 1}
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <span className="w-8 text-center font-semibold">
                    {item.quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onUpdateQuantity(item.quantity + 1)}
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </>
              )}
              {isOpenBox && (
                <span className="text-sm text-muted-foreground">Qty: 1</span>
              )}
            </div>

            <div className="text-right">
              <p className="text-lg font-bold">
                {formatPrice(item.price * item.quantity)}
              </p>
              {item.originalPrice && item.originalPrice > item.price && (
                <p className="text-sm text-muted-foreground line-through">
                  {formatPrice(item.originalPrice * item.quantity)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
