"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Mail,
  Copy,
  ArrowLeft,
  Download,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { formatPrice } from "@/lib/data";
import { toast } from "sonner";
import { getOrderById } from "@/lib/firestore";
import { Order, OrderStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const statusProgress: Record<OrderStatus, number> = {
  pending: 10,
  confirmed: 25,
  processing: 40,
  shipped: 60,
  out_for_delivery: 80,
  delivered: 100,
  cancelled: 0,
  returned: 0,
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/signin");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchOrder = async () => {
      if (params.id && typeof params.id === "string") {
        setLoading(true);
        const data = await getOrderById(params.id);
        setOrder(data);
        setLoading(false);
      }
    };
    fetchOrder();
  }, [params.id]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mesh">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-mesh p-4 text-center">
        <Package className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold mb-2">Order Not Found</h2>
        <p className="text-muted-foreground mb-6">The order you're looking for doesn't exist or has been removed.</p>
        <Button onClick={() => router.push("/orders")}>Back to My Orders</Button>
      </div>
    );
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const progress = statusProgress[order.status];

  // Map timeline events based on actual status
  const timeline = [
    { status: "Order Placed", date: order.createdAt, completed: true },
    { status: "Order Confirmed", date: order.status !== "pending" ? order.createdAt : null, completed: ["confirmed", "processing", "shipped", "out_for_delivery", "delivered"].includes(order.status) },
    { status: "Processing", date: null, completed: ["processing", "shipped", "out_for_delivery", "delivered"].includes(order.status) },
    { status: "Shipped", date: null, completed: ["shipped", "out_for_delivery", "delivered"].includes(order.status) },
    { status: "Out for Delivery", date: order.status === "out_for_delivery" || order.status === "delivered" ? (order as any).acceptedAt : null, completed: ["out_for_delivery", "delivered"].includes(order.status) },
    { status: "Delivered", date: order.status === "delivered" ? (order as any).deliveredAt : null, completed: order.status === "delivered" },
  ];

  return (
    <div className="min-h-screen bg-mesh">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link href="/orders" className="hover:text-foreground">Orders</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">#{order.orderNumber}</span>
        </nav>

        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">Order #{order.orderNumber}</h1>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => copyToClipboard(order.orderNumber, "Order number")}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-muted-foreground">
              Placed on {formatDate(order.createdAt, {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h2 className="font-semibold">Order Tracking</h2>
                  <p className="text-sm text-muted-foreground">
                    Estimated delivery: {formatDate(order.estimatedDelivery, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Order Progress</span>
                  <span className="text-sm text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {order.trackingNumber && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Tracking Number</p>
                    <p className="font-mono font-medium">{order.trackingNumber}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(order.trackingNumber!, "Tracking number")}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </div>
              )}

                <div className="relative">
                  {timeline.map((event, index) => (
                    <div key={index} className="flex gap-4 pb-6 last:pb-0">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            event.completed
                              ? "bg-green-500/20 text-green-400"
                              : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {event.completed ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Clock className="w-5 h-5" />
                          )}
                        </div>
                        {index < timeline.length - 1 && (
                          <div
                            className={`w-0.5 flex-1 mt-2 ${
                              event.completed ? "bg-green-500/50" : "bg-secondary"
                            }`}
                          />
                        )}
                      </div>
                      <div className="flex-1 pt-2">
                          <p className={`font-medium ${!event.completed && "text-muted-foreground"}`}>
                            {event.status}
                          </p>
                          {event.date && (
                            <p className="text-sm text-muted-foreground">
                              {formatDate(event.date, {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
              </motion.div>


            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Package className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h2 className="font-semibold">Order Items</h2>
                  <p className="text-sm text-muted-foreground">
                    {order.items.length} item(s)
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {order.items.map((item, idx) => {
                  const productName = item.productName || item.name || "Product";
                  const variantName = item.variantName || item.variant || "";
                  return (
                    <div key={idx} className="flex gap-4">
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={productName || "Product image"}
                              fill
                              className="object-cover"
                            />
                          ) : (

                          <div className="w-full h-full flex items-center justify-center bg-zinc-800">
                            <Package className="w-8 h-8 text-zinc-600" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">{productName}</h3>
                        <p className="text-sm text-muted-foreground">{variantName}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="font-semibold">{formatPrice(item.price)}</span>
                          <span className="text-muted-foreground">× {item.quantity}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <h3 className="font-semibold mb-4">Order Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-400">Discount</span>
                    <span className="text-green-400">-{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{order.shipping === 0 ? "FREE" : formatPrice(order.shipping)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>

              <div className="mt-6 p-3 rounded-lg bg-secondary/50">
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="outline" className="text-green-400 bg-green-500/10 border-green-500/30">
                    Paid
                  </Badge>
                  <span className="text-muted-foreground">via {order.paymentMethod}</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="w-5 h-5 text-purple-400" />
                <h3 className="font-semibold">Shipping Address</h3>
              </div>
              <div className="text-sm space-y-1">
                <p className="font-medium">{order.shippingAddress.name}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && (
                  <p>{order.shippingAddress.addressLine2}</p>
                )}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.postalCode}
                </p>
                <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
              </div>
            </motion.div>

            <div className="space-y-3">
              <Button variant="outline" className="w-full gap-2">
                <Download className="w-4 h-4" />
                Download Invoice
              </Button>
              <Button variant="outline" className="w-full">
                Need Help?
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
