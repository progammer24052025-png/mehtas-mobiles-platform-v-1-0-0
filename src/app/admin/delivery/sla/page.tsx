"use client";

import { motion } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Truck,
  MapPin,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAdminStore } from "@/lib/admin-store";

export default function SLAPage() {
  const { slaData } = useAdminStore();

  const overallOnTime = Math.round(
    slaData.reduce((sum, s) => sum + s.onTimePercentage * s.totalDeliveries, 0) /
      slaData.reduce((sum, s) => sum + s.totalDeliveries, 0)
  );

  const totalDeliveries = slaData.reduce((sum, s) => sum + s.totalDeliveries, 0);
  const totalBreaches = slaData.reduce((sum, s) => sum + s.breachedDeliveries, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Delivery SLA Monitoring</h1>
        <p className="text-zinc-500">Track delivery performance against service level agreements</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/20">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-400">{overallOnTime}%</p>
              <p className="text-sm text-zinc-500">Overall On-Time</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-500/20">
              <Truck className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalDeliveries}</p>
              <p className="text-sm text-zinc-500">Total Deliveries</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-red-500/20">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-400">{totalBreaches}</p>
              <p className="text-sm text-zinc-500">SLA Breaches</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/20">
              <MapPin className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{slaData.length}</p>
              <p className="text-sm text-zinc-500">Service Zones</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
        <h2 className="font-semibold mb-4">SLA Performance by Zone</h2>
        <div className="space-y-4">
          {slaData.map((sla, index) => {
            const isGood = sla.onTimePercentage >= 90;
            const isWarning = sla.onTimePercentage >= 80 && sla.onTimePercentage < 90;
            const isBad = sla.onTimePercentage < 80;

            return (
              <motion.div
                key={sla.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-zinc-800/50 rounded-lg"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        sla.deliveryType === "in-house" ? "bg-green-500/20" : "bg-blue-500/20"
                      }`}
                    >
                      {sla.deliveryType === "in-house" ? (
                        <Truck className={`w-4 h-4 text-green-400`} />
                      ) : (
                        <MapPin className={`w-4 h-4 text-blue-400`} />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold">{sla.zone}</h3>
                      <div className="flex items-center gap-2">
                        <Badge
                          className={
                            sla.deliveryType === "in-house"
                              ? "bg-green-500/20 text-green-400 border-green-500/30"
                              : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                          }
                        >
                          {sla.deliveryType === "in-house" ? "In-house" : "Courier"}
                        </Badge>
                        <span className="text-xs text-zinc-500">
                          Promise: {sla.promisedHours}h
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-xs text-zinc-500">Deliveries</p>
                      <p className="text-lg font-bold">{sla.totalDeliveries}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-zinc-500">Avg Time</p>
                      <p className="text-lg font-bold">{sla.actualAvgHours}h</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-zinc-500">Breaches</p>
                      <p className="text-lg font-bold text-red-400">{sla.breachedDeliveries}</p>
                    </div>
                    <div className="text-center min-w-[80px]">
                      <p className="text-xs text-zinc-500">On-Time</p>
                      <p
                        className={`text-lg font-bold flex items-center gap-1 ${
                          isGood ? "text-green-400" : isWarning ? "text-yellow-400" : "text-red-400"
                        }`}
                      >
                        {isGood ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : (
                          <TrendingDown className="w-4 h-4" />
                        )}
                        {sla.onTimePercentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500">SLA Compliance</span>
                    <span
                      className={
                        isGood ? "text-green-400" : isWarning ? "text-yellow-400" : "text-red-400"
                      }
                    >
                      {sla.onTimePercentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${sla.onTimePercentage}%` }}
                      transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                      className={`h-full rounded-full ${
                        isGood
                          ? "bg-gradient-to-r from-green-600 to-green-400"
                          : isWarning
                          ? "bg-gradient-to-r from-yellow-600 to-yellow-400"
                          : "bg-gradient-to-r from-red-600 to-red-400"
                      }`}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            Best Performing Zones
          </h2>
          <div className="space-y-3">
            {[...slaData]
              .sort((a, b) => b.onTimePercentage - a.onTimePercentage)
              .slice(0, 3)
              .map((sla, index) => (
                <div
                  key={sla.id}
                  className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium">{sla.zone}</p>
                      <p className="text-xs text-zinc-500">{sla.totalDeliveries} deliveries</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-green-400">{sla.onTimePercentage.toFixed(1)}%</p>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            Zones Needing Attention
          </h2>
          <div className="space-y-3">
            {[...slaData]
              .sort((a, b) => a.onTimePercentage - b.onTimePercentage)
              .slice(0, 3)
              .map((sla, index) => (
                <div
                  key={sla.id}
                  className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium">{sla.zone}</p>
                      <p className="text-xs text-zinc-500">
                        {sla.breachedDeliveries} breaches ({sla.totalDeliveries} total)
                      </p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-red-400">{sla.onTimePercentage.toFixed(1)}%</p>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
        <h2 className="font-semibold mb-4">SLA Targets</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-zinc-800/50 rounded-lg text-center">
            <p className="text-sm text-zinc-500 mb-1">Vadodara City (In-house)</p>
            <p className="text-3xl font-bold text-green-400">4h</p>
            <p className="text-xs text-zinc-500 mt-1">Same-day delivery promise</p>
          </div>
          <div className="p-4 bg-zinc-800/50 rounded-lg text-center">
            <p className="text-sm text-zinc-500 mb-1">Gujarat (Courier)</p>
            <p className="text-3xl font-bold text-blue-400">72h</p>
            <p className="text-xs text-zinc-500 mt-1">3-day delivery promise</p>
          </div>
          <div className="p-4 bg-zinc-800/50 rounded-lg text-center">
            <p className="text-sm text-zinc-500 mb-1">Pan-India (Courier)</p>
            <p className="text-3xl font-bold text-purple-400">120h</p>
            <p className="text-xs text-zinc-500 mt-1">5-day delivery promise</p>
          </div>
        </div>
      </div>
    </div>
  );
}
