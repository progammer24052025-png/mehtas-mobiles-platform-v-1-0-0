"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Package,
  ChevronRight,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  Search,
  ShoppingBag,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { formatPrice } from "@/lib/data";
import { OrderStatus, Order } from "@/lib/types";
import { getOrdersByUser } from "@/lib/firestore";
import { formatDate } from "@/lib/utils";

const statusConfig: Record<OrderStatus, { label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = {
  pending: { label: "Pending", icon: Clock, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30" },
  confirmed: { label: "Confirmed", icon: CheckCircle2, color: "text-blue-400 bg-blue-500/10 border-blue-500/30" },
  processing: { label: "Processing", icon: Package, color: "text-purple-400 bg-purple-500/10 border-purple-500/30" },
  shipped: { label: "Shipped", icon: Truck, color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30" },
  out_for_delivery: { label: "Out for Delivery", icon: Truck, color: "text-orange-400 bg-orange-500/10 border-orange-500/30" },
  delivered: { label: "Delivered", icon: CheckCircle2, color: "text-green-400 bg-green-500/10 border-green-500/30" },
  cancelled: { label: "Cancelled", icon: XCircle, color: "text-red-400 bg-red-500/10 border-red-500/30" },
  returned: { label: "Returned", icon: RotateCcw, color: "text-gray-400 bg-gray-500/10 border-gray-500/30" },
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/signin");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (user) {
        setLoading(true);
        const userOrders = await getOrdersByUser(user.uid);
        setOrders(userOrders);
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  if (authLoading || (user && loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mesh">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some((item) => item.productName.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeOrders = filteredOrders.filter((o) => 
    ["pending", "confirmed", "processing", "shipped", "out_for_delivery"].includes(o.status)
  );
  const completedOrders = filteredOrders.filter((o) => 
    ["delivered", "cancelled", "returned"].includes(o.status)
  );

  return (
    <div className="min-h-screen bg-mesh">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link href="/account" className="hover:text-foreground">Account</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">Orders</span>
        </nav>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">My Orders</h1>
            <p className="text-muted-foreground">Track and manage your orders</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by order number or product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList>
            <TabsTrigger value="active" className="gap-2">
              Active
              {activeOrders.length > 0 && (
                <Badge className="ml-1 h-5 min-w-5 px-1.5">{activeOrders.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            {activeOrders.length === 0 ? (
              <EmptyState
                title="No active orders"
                description="You don't have any active orders at the moment"
              />
            ) : (
              <div className="space-y-4">
                {activeOrders.map((order, index) => (
                  <OrderCard key={order.id} order={order} index={index} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {completedOrders.length === 0 ? (
              <EmptyState
                title="No completed orders"
                description="Your completed orders will appear here"
              />
            ) : (
              <div className="space-y-4">
                {completedOrders.map((order, index) => (
                  <OrderCard key={order.id} order={order} index={index} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function OrderCard({ order, index }: { order: Order; index: number }) {
  const status = statusConfig[order.status];
  const StatusIcon = status.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card rounded-2xl border border-border overflow-hidden"
    >
      <div className="p-4 sm:p-6 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="font-mono font-semibold">#{order.orderNumber}</span>
              <Badge variant="outline" className={status.color}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {status.label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-lg font-bold">{formatPrice(order.total)}</p>
            <p className="text-sm text-muted-foreground">
              {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-4">
          {order.items.map((item, itemIndex) => {
            const productName = item.productName || item.name || "Product";
            const variantName = item.variantName || item.variant || "";
            return (
              <div key={itemIndex} className="flex gap-4">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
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
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium line-clamp-1">{productName}</h3>
                  {variantName && <p className="text-sm text-muted-foreground line-clamp-1">{variantName}</p>}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-semibold">{formatPrice(item.price)}</span>
                    <span className="text-sm text-muted-foreground">× {item.quantity}</span>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      <div className="px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col sm:flex-row gap-3">
        <Button variant="outline" className="flex-1" asChild>
          <Link href={`/orders/${order.id}`}>View Details</Link>
        </Button>
        {order.status === "delivered" && (
          <Button variant="outline" className="flex-1">
            Reorder
          </Button>
        )}
        {["shipped", "out_for_delivery"].includes(order.status) && (
          <Button className="flex-1" asChild>
            <Link href={`/orders/${order.id}`}>Track Order</Link>
          </Button>
        )}
      </div>
    </motion.div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16 bg-card rounded-2xl border border-border"
    >
      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-secondary flex items-center justify-center">
        <ShoppingBag className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6">{description}</p>
      <Button asChild>
        <Link href="/products">Start Shopping</Link>
      </Button>
    </motion.div>
  );
}
