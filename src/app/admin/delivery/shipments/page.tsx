"use client";

import { motion } from "framer-motion";
import {
  Package,
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdminStore } from "@/lib/admin-store";
import { CourierStatus } from "@/lib/types";

const statusConfig: Record<CourierStatus, { label: string; color: string }> = {
  booked: { label: "Booked", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  picked_up: { label: "Picked Up", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  in_transit: { label: "In Transit", color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
  out_for_delivery: { label: "Out for Delivery", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  delivered: { label: "Delivered", color: "bg-green-500/20 text-green-400 border-green-500/30" },
  rto_initiated: { label: "RTO Initiated", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  rto_delivered: { label: "RTO Delivered", color: "bg-red-500/20 text-red-400 border-red-500/30" },
  lost: { label: "Lost", color: "bg-red-500/20 text-red-400 border-red-500/30" },
};

export default function ShipmentsPage() {
  const { courierShipments } = useAdminStore();

  const activeShipments = courierShipments.filter(
    (s) => !["delivered", "rto_delivered", "lost"].includes(s.status)
  );
  const deliveredShipments = courierShipments.filter((s) => s.status === "delivered");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Courier Shipment Tracking</h1>
        <p className="text-zinc-500">Track shipments across courier partners</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-500/20">
              <Package className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{courierShipments.length}</p>
              <p className="text-sm text-zinc-500">Total Shipments</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-cyan-500/20">
              <Truck className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeShipments.length}</p>
              <p className="text-sm text-zinc-500">In Transit</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/20">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{deliveredShipments.length}</p>
              <p className="text-sm text-zinc-500">Delivered</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-yellow-500/20">
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {Math.round(
                  courierShipments.reduce((sum, s) => {
                    if (s.actualDelivery && s.createdAt) {
                      return sum + (s.actualDelivery - s.createdAt) / (1000 * 60 * 60);
                    }
                    return sum;
                  }, 0) / Math.max(deliveredShipments.length, 1)
                )}h
              </p>
              <p className="text-sm text-zinc-500">Avg Delivery Time</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {courierShipments.map((shipment, index) => {
          const config = statusConfig[shipment.status];
          return (
            <motion.div
              key={shipment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden"
            >
              <div className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="font-semibold">{shipment.orderNumber}</span>
                      <Badge className={config.color}>{config.label}</Badge>
                      <Badge className="bg-zinc-800">{shipment.courierPartner}</Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-zinc-500">AWB Number</p>
                        <p className="font-mono font-medium">{shipment.awbNumber}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Tracking Number</p>
                        <p className="font-mono font-medium">{shipment.trackingNumber}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Est. Delivery</p>
                        <p className="font-medium">
                          {new Date(shipment.estimatedDelivery).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" className="gap-2 border-zinc-700">
                    <ExternalLink className="w-4 h-4" /> Track on {shipment.courierPartner}
                  </Button>
                </div>
              </div>

              <div className="border-t border-zinc-800 p-4 bg-zinc-800/30">
                <h4 className="text-sm font-medium mb-3">Tracking History</h4>
                <div className="relative">
                  <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-zinc-700" />
                  <div className="space-y-4">
                    {shipment.events.map((event, i) => (
                      <div key={i} className="flex items-start gap-4 relative">
                        <div
                          className={`w-4 h-4 rounded-full border-2 z-10 ${
                            i === shipment.events.length - 1
                              ? "bg-purple-500 border-purple-500"
                              : "bg-zinc-800 border-zinc-600"
                          }`}
                        />
                        <div className="flex-1 pb-2">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm">{event.status}</p>
                            <p className="text-xs text-zinc-500">
                              {new Date(event.timestamp).toLocaleString("en-IN", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <p className="text-sm text-zinc-500">{event.description}</p>
                          <p className="text-xs text-zinc-600 flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" /> {event.location}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {courierShipments.length === 0 && (
        <div className="text-center py-12 text-zinc-500">
          <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No courier shipments found</p>
        </div>
      )}
    </div>
  );
}
