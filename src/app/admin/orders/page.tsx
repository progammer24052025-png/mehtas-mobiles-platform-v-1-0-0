"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCcw,
  Eye,
  ChevronDown,
  IndianRupee,
  AlertTriangle,
  Check,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAdminStore } from "@/lib/admin-store";
import { formatPrice } from "@/lib/data";
import { toast } from "sonner";
import { OrderStatus, RefundStatus } from "@/lib/types";
import { useEffect } from "react";

const statusConfig: Record<OrderStatus, { label: string; icon: typeof Package; color: string }> = {
  pending: { label: "Pending", icon: Clock, color: "bg-yellow-500/20 text-yellow-400" },
  confirmed: { label: "Confirmed", icon: CheckCircle2, color: "bg-blue-500/20 text-blue-400" },
  processing: { label: "Processing", icon: Package, color: "bg-purple-500/20 text-purple-400" },
  shipped: { label: "Shipped", icon: Truck, color: "bg-cyan-500/20 text-cyan-400" },
  out_for_delivery: { label: "Out for Delivery", icon: Truck, color: "bg-orange-500/20 text-orange-400" },
  delivered: { label: "Delivered", icon: CheckCircle2, color: "bg-green-500/20 text-green-400" },
  cancelled: { label: "Cancelled", icon: XCircle, color: "bg-red-500/20 text-red-400" },
  returned: { label: "Returned", icon: RefreshCcw, color: "bg-zinc-500/20 text-zinc-400" },
};

const refundStatusConfig: Record<RefundStatus, { label: string; color: string }> = {
  pending: { label: "Pending", color: "bg-yellow-500/20 text-yellow-400" },
  approved: { label: "Approved", color: "bg-green-500/20 text-green-400" },
  rejected: { label: "Rejected", color: "bg-red-500/20 text-red-400" },
  processed: { label: "Processed", color: "bg-blue-500/20 text-blue-400" },
};

export default function OrdersPage() {
  const { orders, refunds, updateOrderStatus, processRefund, fetchOrders } = useAdminStore();

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [selectedRefund, setSelectedRefund] = useState<string | null>(null);
  const [refundNotes, setRefundNotes] = useState("");

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.shippingAddress.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status);
    toast.success(`Order status updated to ${status.replace("_", " ")}`);
  };

  const handleProcessRefund = (refundId: string, approved: boolean) => {
    processRefund(refundId, approved, refundNotes);
    setSelectedRefund(null);
    setRefundNotes("");
    toast.success(approved ? "Refund approved" : "Refund rejected");
  };

  const order = selectedOrder ? orders.find((o) => o.id === selectedOrder) : null;
  const refund = selectedRefund ? refunds.find((r) => r.id === selectedRefund) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Orders & Refunds</h1>
        <p className="text-zinc-500">Manage customer orders and process refunds</p>
      </div>

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList className="bg-zinc-900 border border-zinc-800">
          <TabsTrigger value="orders" className="gap-2">
            <Package className="w-4 h-4" /> Orders
            <Badge className="ml-1 bg-zinc-800">{orders.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="refunds" className="gap-2">
            <RefreshCcw className="w-4 h-4" /> Refunds
            <Badge className="ml-1 bg-zinc-800">
              {refunds.filter((r) => r.status === "pending").length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Search orders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-zinc-900 border-zinc-800"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-zinc-900 border-zinc-800">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {Object.entries(statusConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>{config.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            {filteredOrders.map((order, index) => {
              const config = statusConfig[order.status];
              const StatusIcon = config.icon;
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-2.5 rounded-lg ${config.color.split(" ")[0]}`}>
                        <StatusIcon className={`w-5 h-5 ${config.color.split(" ")[1]}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold">{order.orderNumber}</h3>
                          <Badge className={config.color}>{config.label}</Badge>
                          <Badge className={
                            order.deliveryType === "in-house"
                              ? "bg-green-500/20 text-green-400 border-green-500/30"
                              : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                          }>
                            {order.deliveryType === "in-house" ? "In-house" : "Courier"}
                          </Badge>
                        </div>
                        <p className="text-sm text-zinc-500 mt-1">
                          {order.shippingAddress.name} • {order.shippingAddress.city}
                        </p>
                        <p className="text-xs text-zinc-600 mt-1">
                          {order.items.length} item{order.items.length !== 1 ? "s" : ""} •{" "}
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-lg font-semibold">{formatPrice(order.total)}</p>
                        <p className={`text-xs ${
                          order.paymentStatus === "paid" ? "text-green-400" :
                          order.paymentStatus === "refunded" ? "text-orange-400" : "text-yellow-400"
                        }`}>
                          {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Select
                          value={order.status}
                          onValueChange={(value: OrderStatus) => handleStatusChange(order.id, value)}
                        >
                          <SelectTrigger className="w-40 h-9 bg-zinc-800 border-zinc-700">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(statusConfig).map(([key, config]) => (
                              <SelectItem key={key} value={key}>{config.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-9 w-9 border-zinc-700"
                          onClick={() => setSelectedOrder(order.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="refunds" className="space-y-4">
          <div className="space-y-3">
            {refunds.map((refund, index) => {
              const config = refundStatusConfig[refund.status];
              return (
                <motion.div
                  key={refund.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold">{refund.orderNumber}</h3>
                        <Badge className={config.color}>{config.label}</Badge>
                      </div>
                      <p className="text-sm text-zinc-500 mt-1">
                        Reason: {refund.reason.replace("_", " ")}
                      </p>
                      {refund.reasonDetails && (
                        <p className="text-xs text-zinc-600 mt-1">{refund.reasonDetails}</p>
                      )}
                      <p className="text-xs text-zinc-600 mt-1">
                        Requested: {new Date(refund.requestedAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-lg font-semibold text-orange-400">
                          {formatPrice(refund.amount)}
                        </p>
                        <p className="text-xs text-zinc-500">{refund.paymentMethod}</p>
                      </div>
                      {refund.status === "pending" && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1 border-green-500/30 text-green-400 hover:bg-green-500/10"
                            onClick={() => setSelectedRefund(refund.id)}
                          >
                            <Check className="w-4 h-4" /> Review
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {order && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-zinc-800/50 rounded-lg">
                  <p className="text-xs text-zinc-500">Order Number</p>
                  <p className="font-semibold">{order.orderNumber}</p>
                </div>
                <div className="p-3 bg-zinc-800/50 rounded-lg">
                  <p className="text-xs text-zinc-500">Order Date</p>
                  <p className="font-semibold">
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
              </div>
              <div className="p-3 bg-zinc-800/50 rounded-lg">
                <p className="text-xs text-zinc-500 mb-2">Shipping Address</p>
                <p className="font-semibold">{order.shippingAddress.name}</p>
                <p className="text-sm text-zinc-400">
                  {order.shippingAddress.addressLine1}
                  {order.shippingAddress.addressLine2 && `, ${order.shippingAddress.addressLine2}`}
                </p>
                <p className="text-sm text-zinc-400">
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.postalCode}
                </p>
                <p className="text-sm text-zinc-500 mt-1">{order.shippingAddress.phone}</p>
              </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Items</p>
                  {order.items.map((item, idx) => {
                    const productName = item.productName || item.name || "Product";
                    const variantName = item.variantName || item.variant || "";
                    return (
                      <div key={idx} className="flex justify-between p-3 bg-zinc-800/50 rounded-lg">
                        <div>
                          <p className="font-medium">{productName}</p>
                          <p className="text-sm text-zinc-500">{variantName}</p>
                          {item.serialNumber && (
                            <p className="text-xs text-purple-400">S/N: {item.serialNumber}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatPrice(item.price)}</p>
                          <p className="text-xs text-zinc-500">Qty: {item.quantity}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              <div className="p-3 bg-zinc-800/50 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Discount</span>
                    <span className="text-green-400">-{formatPrice(order.discount)}</span>
                  </div>
                )}
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Tax (GST)</span>
                    <span>{formatPrice(order.tax || 0)}</span>
                  </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Shipping</span>
                  <span>{order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t border-zinc-700">
                  <span>Total</span>
                  <span className="text-lg">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedRefund} onOpenChange={() => setSelectedRefund(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Process Refund</DialogTitle>
          </DialogHeader>
          {refund && (
            <div className="space-y-4">
              <div className="p-4 bg-zinc-800/50 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span className="text-zinc-500">Order</span>
                  <span className="font-semibold">{refund.orderNumber}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-zinc-500">Amount</span>
                  <span className="font-semibold text-orange-400">{formatPrice(refund.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Reason</span>
                  <span className="capitalize">{refund.reason.replace("_", " ")}</span>
                </div>
              </div>
              {refund.reasonDetails && (
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <p className="text-sm text-yellow-400">{refund.reasonDetails}</p>
                </div>
              )}
              <div className="space-y-2">
                <Label>Notes (Optional)</Label>
                <Textarea
                  value={refundNotes}
                  onChange={(e) => setRefundNotes(e.target.value)}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="Add notes about this refund..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  className="gap-2 border-red-500/30 text-red-400 hover:bg-red-500/10"
                  onClick={() => handleProcessRefund(refund.id, false)}
                >
                  <X className="w-4 h-4" /> Reject
                </Button>
                <Button
                  className="gap-2 bg-green-600 hover:bg-green-700"
                  onClick={() => handleProcessRefund(refund.id, true)}
                >
                  <Check className="w-4 h-4" /> Approve Refund
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
