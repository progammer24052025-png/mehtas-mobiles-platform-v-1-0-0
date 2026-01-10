"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ChevronRight,
  CreditCard,
  MapPin,
  User,
  Phone,
  Mail,
  Truck,
  Shield,
  Package,
  CheckCircle2,
  Loader2,
  LogIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/data";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { createOrder } from "@/lib/firestore";
import { reverseGeocode } from "@/app/actions/location";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const addressSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  email: z.string().email("Valid email required"),
  addressLine1: z.string().min(5, "Address is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  postalCode: z.string().min(5, "Valid postal code required"),
  country: z.string().min(2, "Country is required"),
});

type AddressForm = z.infer<typeof addressSchema>;

const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Lakshadweep",
  "Delhi",
  "Puducherry",
  "Ladakh",
  "Jammu and Kashmir"
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [shippingLocation, setShippingLocation] = useState<{ lat: number; lng: number } | undefined>(undefined);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      country: "India",
      state: "Gujarat",
      email: user?.email || "",
    },
  });

  const subtotal = getTotalPrice();
  const city = watch("city");
  const isVadodara = city?.toLowerCase().trim() === "vadodara" || 
                    city?.toLowerCase().trim() === "baroda" || 
                    city?.toLowerCase().trim().includes("vadodara") || 
                    city?.toLowerCase().trim().includes("baroda");
  const shippingCost = (subtotal > 10000 || isVadodara) ? 0 : 99;
  const total = subtotal + shippingCost;

  useEffect(() => {
    if (user?.email) {
      setValue("email", user.email);
    }
    if (user?.displayName) {
      setValue("name", user.displayName);
    }
  }, [user, setValue]);

  const handleFetchLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsFetchingLocation(true);
    
    const fetchPosition = (highAccuracy: boolean = true) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
              const { latitude, longitude } = position.coords;
              setShippingLocation({ lat: latitude, lng: longitude });
              const result = await reverseGeocode(latitude, longitude);

            
            if (result.success && result.data && result.data.address) {
              const data = result.data;
              const addr = data.address;
              
              const line1Parts = [
                addr.building,
                addr.house_number,
                addr.house_name,
                addr.amenity,
                addr.road,
                addr.pedestrian
              ].filter(Boolean);
              
              const addressLine1 = line1Parts.length > 0 
                ? line1Parts.join(", ") 
                : data.display_name.split(",").slice(0, 3).join(", ");
              
              const line2Parts = [
                addr.neighbourhood,
                addr.suburb,
                addr.city_district,
                addr.residential,
                addr.quarter,
                addr.industrial,
                addr.commercial
              ].filter(Boolean);

              const addressLine2 = line2Parts.length > 0
                ? line2Parts.join(", ")
                : data.display_name.split(",").slice(3, 5).join(", ");
              
              const cityValue = addr.city || addr.town || addr.village || addr.municipality || addr.county || "";
              const stateValue = addr.state || "";
              const postCode = addr.postcode || "";
  
              setValue("addressLine1", addressLine1);
              setValue("addressLine2", addressLine2);
              setValue("city", cityValue);
              setValue("postalCode", postCode);
              
              const matchedState = indianStates.find(s => 
                s.toLowerCase() === stateValue.toLowerCase() || 
                stateValue.toLowerCase().includes(s.toLowerCase())
              );
              if (matchedState) setValue("state", matchedState);
              
              toast.success("Detailed address fetched!");
            }
          } catch (error) {
            console.error("Geocoding error:", error);
            toast.error("Failed to fetch address from location");
          } finally {
            setIsFetchingLocation(false);
          }
        },
        (error) => {
          const errorMessage = error.message || "Unknown geolocation error";
          console.error(`Geolocation error (code: ${error.code}, highAccuracy: ${highAccuracy}): ${errorMessage}`);
          
          if (highAccuracy && (error.code === 3 || error.code === 2)) {
            console.log("Retrying without high accuracy...");
            fetchPosition(false);
          } else {
            const message = error.code === 1 
              ? "Location permission denied" 
              : error.code === 2
              ? "Position unavailable"
              : error.code === 3
              ? "Location request timed out. Please try again or enter manually."
              : errorMessage;
            toast.error(message);
            setIsFetchingLocation(false);
          }
        },
        { 
          enableHighAccuracy: highAccuracy, 
          timeout: highAccuracy ? 15000 : 30000, 
          maximumAge: 60000 
        }
      );
    };

    fetchPosition(true);
  };

  const initiateRazorpayPayment = async (orderData: any) => {
    try {
      const response = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total,
          currency: "INR",
          receipt: `order_${Date.now()}`,
        }),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response received:", text);
        throw new Error("Server returned an unexpected response. Please check if Razorpay keys are correctly set in the dashboard.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create Razorpay order");
      }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: data.amount,
          currency: data.currency,
          name: "Mehta's Mobiles",
          description: "Order Payment",
          order_id: data.orderId,
          handler: async function (response: any) {
            try {
              const verifyResponse = await fetch("/api/razorpay/verify-payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });

              const verifyData = await verifyResponse.json();

              if (verifyData.success) {
                const order = await createOrder({
                  ...orderData,
                  paymentId: response.razorpay_payment_id,
                  razorpayOrderId: response.razorpay_order_id,
                  paymentStatus: "paid",
                });

                if (order) {
                  setOrderId(order.orderNumber);
                  setOrderPlaced(true);
                  clearCart();
                  toast.success("Payment successful! Order placed.");
                } else {
                  throw new Error("Failed to create order");
                }
              } else {
                throw new Error(verifyData.error || "Payment verification failed");
              }
            } catch (error: any) {
              console.error("Payment verification error:", error);
              toast.error(error.message || "Payment verification failed. Please contact support.");
            }
          },
          prefill: {
            name: orderData.shippingAddress.name,
            email: orderData.shippingAddress.email,
            contact: orderData.shippingAddress.phone,
          },
          theme: {
            color: "#7c3aed",
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
              toast.info("Payment cancelled");
            },
          },
        };

        if (!options.key) {
          throw new Error("Razorpay Public Key is missing. Please check your environment variables.");
        }


      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      console.error("Razorpay error:", error);
      toast.error(error.message || "Failed to initiate payment");
      setIsProcessing(false);
    }
  };

  const onSubmit = async (data: AddressForm) => {
    if (!user) {
      toast.error("Please login to place an order");
      router.push("/auth/signin?redirect=/checkout");
      return;
    }

    if (!razorpayLoaded) {
      toast.error("Payment system is loading. Please try again.");
      return;
    }

    setIsProcessing(true);

    const orderData = {
      userId: user.uid,
      items: items.map(item => ({
        id: item.id,
        productName: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        variantName: item.variant,
        condition: item.condition
      })),
      subtotal,
      discount: 0,
      shippingCost,
      total,
      shippingAddress: data,
      shippingLocation,
      deliveryType: (isVadodara ? "in-house" : "courier") as "in-house" | "courier",
      deliveryOTP: Math.floor(100000 + Math.random() * 900000).toString(),
    };

    await initiateRazorpayPayment(orderData);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2 className="w-10 h-10 mx-auto animate-spin text-purple-400 mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-500/20 flex items-center justify-center">
            <LogIn className="w-10 h-10 text-purple-400" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Login Required</h1>
          <p className="text-muted-foreground mb-6">
            Please sign in to your account to continue with checkout and place your order.
          </p>
          <div className="space-y-3">
            <Button className="w-full" asChild>
              <Link href="/auth/signin?redirect=/checkout">Sign In</Link>
            </Button>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/auth/signup?redirect=/checkout">Create Account</Link>
            </Button>
            <Button variant="ghost" className="w-full" asChild>
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
        <div className="text-center">
          <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground mb-6">
            Add items to your cart before checkout.
          </p>
          <Button asChild>
            <Link href="/products">Browse Products</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground mb-4">
            Thank you for your order. We&apos;ll send you a confirmation email shortly.
          </p>
          <div className="bg-card rounded-xl border border-border p-4 mb-6">
            <p className="text-sm text-muted-foreground">Order ID</p>
            <p className="text-xl font-mono font-bold">{orderId}</p>
          </div>
          <div className="space-y-3">
            <Button className="w-full" asChild>
              <Link href="/orders">Track Your Order</Link>
            </Button>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setRazorpayLoaded(true)}
      />
      <div className="min-h-screen bg-mesh">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="w-4 h-4" />
            <Link href="/cart" className="hover:text-foreground">
              Cart
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground">Checkout</span>
          </nav>

          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <User className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <h2 className="font-semibold">Contact Information</h2>
                      <p className="text-sm text-muted-foreground">
                        We&apos;ll use this to send order updates
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        {...register("name")}
                        className={errors.name ? "border-destructive" : ""}
                      />
                      {errors.name && (
                        <p className="text-xs text-destructive">{errors.name.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        {...register("phone")}
                        className={errors.phone ? "border-destructive" : ""}
                      />
                      {errors.phone && (
                        <p className="text-xs text-destructive">{errors.phone.message}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2 space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        {...register("email")}
                        className={errors.email ? "border-destructive" : ""}
                      />
                      {errors.email && (
                        <p className="text-xs text-destructive">{errors.email.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <h2 className="font-semibold">Delivery Address</h2>
                        <p className="text-sm text-muted-foreground">
                          Where should we deliver your order?
                        </p>
                      </div>
                    </div>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      className="gap-2"
                      onClick={handleFetchLocation}
                      disabled={isFetchingLocation}
                    >
                      {isFetchingLocation ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <MapPin className="w-4 h-4" />
                      )}
                      Use Current Location
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2 space-y-2">
                      <Label htmlFor="addressLine1">Address Line 1</Label>
                      <Input
                        id="addressLine1"
                        placeholder="House/Flat No., Building Name"
                        {...register("addressLine1")}
                        className={errors.addressLine1 ? "border-destructive" : ""}
                      />
                      {errors.addressLine1 && (
                        <p className="text-xs text-destructive">
                          {errors.addressLine1.message}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2 space-y-2">
                      <Label htmlFor="addressLine2">Address Line 2 (Optional)</Label>
                      <Input
                        id="addressLine2"
                        placeholder="Street, Area, Landmark"
                        {...register("addressLine2")}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        placeholder="City"
                        {...register("city")}
                        className={errors.city ? "border-destructive" : ""}
                      />
                      {errors.city && (
                        <p className="text-xs text-destructive">{errors.city.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Select
                        defaultValue="Gujarat"
                        onValueChange={(value) => setValue("state", value)}
                      >
                        <SelectTrigger className={errors.state ? "border-destructive" : ""}>
                          <SelectValue placeholder="Select state" />
                        </SelectTrigger>
                        <SelectContent>
                          {indianStates.map((state) => (
                            <SelectItem key={state} value={state}>
                              {state}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.state && (
                        <p className="text-xs text-destructive">{errors.state.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="postalCode">Postal Code</Label>
                      <Input
                        id="postalCode"
                        placeholder="390001"
                        {...register("postalCode")}
                        className={errors.postalCode ? "border-destructive" : ""}
                      />
                      {errors.postalCode && (
                        <p className="text-xs text-destructive">
                          {errors.postalCode.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input id="country" value="India" disabled {...register("country")} />
                    </div>
                  </div>

                  {isVadodara && (
                    <div className="mt-4 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                      <div className="flex items-center gap-2">
                        <Truck className="w-5 h-5 text-green-400" />
                        <span className="font-medium text-green-400">
                          Same-Day Delivery Available!
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Orders placed before 2 PM will be delivered today via our in-house
                        delivery team.
                      </p>
                    </div>
                  )}
                </div>

                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <h2 className="font-semibold">Payment Method</h2>
                      <p className="text-sm text-muted-foreground">
                        Secure payment via Razorpay
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-secondary/50 border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-8 bg-blue-600 rounded flex items-center justify-center">
                        <span className="text-white text-xs font-bold">RAZORPAY</span>
                      </div>
                      <div>
                        <p className="font-medium">Pay with Razorpay</p>
                        <p className="text-sm text-muted-foreground">
                          UPI, Cards, Net Banking, Wallets
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <Shield className="w-4 h-4" />
                    <span>Your payment information is secure and encrypted</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="bg-card rounded-2xl border border-border p-6 sticky top-24 space-y-6">
                  <h2 className="text-xl font-semibold">Order Summary</h2>

                  <div className="space-y-4 max-h-64 overflow-y-auto">
                    {items.map((item) => (
                        <div key={item.id} className="flex gap-3">
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                            <Image
                              src={item.image || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                            {item.condition === "open-box" && (
                            <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-purple-500 text-[10px]">
                              OB
                            </Badge>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {item.variant}
                          </p>
                          <p className="text-sm font-semibold mt-1">
                            {formatPrice(item.price)} x {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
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
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full gap-2"
                    disabled={isProcessing || !razorpayLoaded}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : !razorpayLoaded ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading Payment...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Pay {formatPrice(total)}
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    By placing this order, you agree to our Terms of Service and Privacy
                    Policy.
                  </p>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
