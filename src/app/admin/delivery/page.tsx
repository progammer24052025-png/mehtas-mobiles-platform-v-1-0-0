"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Truck,
  Package,
  Clock,
  CheckCircle2,
  MapPin,
  Phone,
  User,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminStore } from "@/lib/admin-store";
import { formatPrice } from "@/lib/data";
import { toast } from "sonner";
import { DeliveryAssignmentStatus } from "@/lib/types";

const statusConfig: Record<DeliveryAssignmentStatus, { label: string; color: string }> = {
  assigned: { label: "Assigned", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  picked_up: { label: "Picked Up", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  in_transit: { label: "In Transit", color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
  delivered: { label: "Delivered", color: "bg-green-500/20 text-green-400 border-green-500/30" },
  failed: { label: "Failed", color: "bg-red-500/20 text-red-400 border-red-500/30" },
  returned: { label: "Returned", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
};

export default function DeliveryPage() {
  const { orders, deliveryAgents, deliveryAssignments, assignDelivery, updateDeliveryStatus } = useAdminStore();
  const [assigningOrder, setAssigningOrder] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<string>("");

  const pendingDeliveryOrders = orders.filter(
    (o) =>
      o.deliveryType === "in-house" &&
      o.status !== "delivered" &&
      o.status !== "cancelled" &&
      !deliveryAssignments.find((a) => a.orderId === o.id)
  );

  const activeDeliveries = deliveryAssignments.filter(
    (a) => a.status !== "delivered" && a.status !== "failed" && a.status !== "returned"
  );

  const completedToday = deliveryAssignments.filter(
    (a) => a.status === "delivered" && a.deliveredAt && Date.now() - a.deliveredAt < 24 * 60 * 60 * 1000
  ).length;

  const availableAgents = deliveryAgents.filter((a) => a.isActive && a.currentOrders.length < 5);

  const handleAssign = () => {
    if (!assigningOrder || !selectedAgent) {
      toast.error("Please select a delivery agent");
      return;
    }
    assignDelivery(assigningOrder, selectedAgent);
    setAssigningOrder(null);
    setSelectedAgent("");
    toast.success("Delivery assigned successfully");
  };

  const handleStatusUpdate = (assignmentId: string, status: DeliveryAssignmentStatus) => {
    updateDeliveryStatus(assignmentId, status);
    toast.success(`Status updated to ${statusConfig[status].label}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Delivery Operations</h1>
        <p className="text-zinc-500">Manage in-house deliveries for Vadodara</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-yellow-500/20">
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingDeliveryOrders.length}</p>
              <p className="text-sm text-zinc-500">Pending Assignment</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-500/20">
              <Truck className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeDeliveries.length}</p>
              <p className="text-sm text-zinc-500">Active Deliveries</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/20">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{completedToday}</p>
              <p className="text-sm text-zinc-500">Completed Today</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/20">
              <User className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{availableAgents.length}</p>
              <p className="text-sm text-zinc-500">Available Agents</p>
            </div>
          </div>
        </div>
      </div>

      {pendingDeliveryOrders.length > 0 && (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
            Orders Pending Assignment
          </h2>
          <div className="space-y-3">
            {pendingDeliveryOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{order.orderNumber}</span>
                    <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-zinc-500 mt-1">
                    {order.shippingAddress.name} • {order.shippingAddress.addressLine2 || order.shippingAddress.city}
                  </p>
                  <p className="text-xs text-zinc-600">
                    {order.items.length} item(s) • {formatPrice(order.total)}
                  </p>
                </div>
                <Button
                  className="gap-2 bg-purple-600 hover:bg-purple-700"
                  onClick={() => setAssigningOrder(order.id)}
                >
                  Assign Delivery <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Truck className="w-5 h-5 text-blue-400" />
          Active Deliveries
        </h2>
        <div className="space-y-3">
          {activeDeliveries.length === 0 ? (
            <p className="text-center text-zinc-500 py-8">No active deliveries</p>
          ) : (
            activeDeliveries.map((assignment, index) => {
              const config = statusConfig[assignment.status];
              return (
                <motion.div
                  key={assignment.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 bg-zinc-800/50 rounded-lg"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className="font-semibold">{assignment.orderNumber}</span>
                        <Badge className={config.color}>{config.label}</Badge>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-zinc-500 flex items-center gap-1">
                            <User className="w-3 h-3" /> Agent
                          </p>
                          <p className="font-medium">{assignment.agentName}</p>
                        </div>
                        <div>
                          <p className="text-zinc-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> Delivery Address
                          </p>
                          <p className="font-medium">
                            {assignment.deliveryAddress.addressLine2 || assignment.deliveryAddress.city}
                          </p>
                        </div>
                        <div>
                          <p className="text-zinc-500 flex items-center gap-1">
                            <Phone className="w-3 h-3" /> Customer
                          </p>
                          <p className="font-medium">
                            {assignment.customerName} ({assignment.customerPhone})
                          </p>
                        </div>
                        <div>
                          <p className="text-zinc-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> ETA
                          </p>
                          <p className="font-medium">
                            {new Date(assignment.estimatedDelivery).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select
                        value={assignment.status}
                        onValueChange={(value: DeliveryAssignmentStatus) =>
                          handleStatusUpdate(assignment.id, value)
                        }
                      >
                        <SelectTrigger className="w-40 bg-zinc-800 border-zinc-700">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="assigned">Assigned</SelectItem>
                          <SelectItem value="picked_up">Picked Up</SelectItem>
                          <SelectItem value="in_transit">In Transit</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      <Dialog open={!!assigningOrder} onOpenChange={() => setAssigningOrder(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Assign Delivery Agent</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-zinc-500">Select an available delivery agent:</p>
              <Select value={selectedAgent} onValueChange={setSelectedAgent}>
                <SelectTrigger className="bg-zinc-800 border-zinc-700">
                  <SelectValue placeholder="Choose agent..." />
                </SelectTrigger>
                <SelectContent>
                  {availableAgents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      <div className="flex items-center gap-2">
                        <span>{agent.name}</span>
                        <Badge className="text-xs bg-zinc-700">{agent.zone}</Badge>
                        <span className="text-xs text-zinc-500">
                          ({agent.currentOrders.length}/5 orders)
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {availableAgents.length === 0 && (
              <p className="text-sm text-yellow-400 bg-yellow-500/10 p-3 rounded-lg">
                No agents available. All agents are either inactive or at capacity.
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setAssigningOrder(null)} className="border-zinc-700">
                Cancel
              </Button>
              <Button
                onClick={handleAssign}
                disabled={!selectedAgent}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Assign Delivery
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
