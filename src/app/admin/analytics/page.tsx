"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  IndianRupee,
  Package,
  Clock,
  MapPin,
  BarChart3,
} from "lucide-react";
import { useAdminStore } from "@/lib/admin-store";
import { formatPrice } from "@/lib/data";
import { Badge } from "@/components/ui/badge";

export default function AnalyticsPage() {
  const { analytics } = useAdminStore();

  const stats = [
    {
      label: "Total Revenue",
      value: formatPrice(analytics.revenue),
      change: "+12.5%",
      trend: "up",
      icon: IndianRupee,
      color: "from-green-500 to-emerald-600",
    },
    {
      label: "Total Orders",
      value: analytics.orders,
      change: "+8.2%",
      trend: "up",
      icon: ShoppingCart,
      color: "from-blue-500 to-cyan-600",
    },
    {
      label: "Conversion Rate",
      value: `${analytics.conversionRate}%`,
      change: "-0.3%",
      trend: "down",
      icon: TrendingUp,
      color: "from-purple-500 to-violet-600",
    },
    {
      label: "Cart Abandonment",
      value: `${analytics.cartAbandonment}%`,
      change: "-2.1%",
      trend: "up",
      icon: Package,
      color: "from-orange-500 to-amber-600",
    },
  ];

  const customerStats = [
    { label: "New Customers", value: analytics.newCustomers, color: "text-green-400" },
    { label: "Returning Customers", value: analytics.returningCustomers, color: "text-blue-400" },
    { label: "Avg Order Value", value: formatPrice(analytics.avgOrderValue), color: "text-purple-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
        <p className="text-zinc-500">Performance metrics and insights</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-lg bg-gradient-to-br ${stat.color}`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <span
                className={`flex items-center gap-1 text-xs font-medium ${
                  stat.trend === "up" ? "text-green-400" : "text-red-400"
                }`}
              >
                {stat.trend === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-zinc-500">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {customerStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 + index * 0.05 }}
            className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 text-center"
          >
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-sm text-zinc-500">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5"
        >
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-purple-400" />
            Top Selling Products
          </h2>
          <div className="space-y-3">
            {analytics.topProducts.map((product, index) => (
              <div
                key={product.productId}
                className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </span>
                  <span className="font-medium truncate">{product.name}</span>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{product.sales} sold</p>
                  <p className="text-xs text-zinc-500">{formatPrice(product.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5"
        >
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            Top Categories
          </h2>
          <div className="space-y-3">
            {analytics.topCategories.map((category, index) => {
              const maxSales = Math.max(...analytics.topCategories.map((c) => c.sales));
              const percentage = (category.sales / maxSales) * 100;
              return (
                <div key={category.categoryId} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{category.name}</span>
                    <span className="text-sm text-zinc-500">{category.sales} sales</span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ delay: 0.7 + index * 0.1, duration: 0.5 }}
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                    />
                  </div>
                  <p className="text-xs text-zinc-500">{formatPrice(category.revenue)}</p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5"
      >
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-green-400" />
          Regional Demand
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {analytics.regionalDemand.map((region, index) => (
            <motion.div
              key={region.region}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + index * 0.05 }}
              className="bg-zinc-800/50 rounded-xl p-4 text-center"
            >
              <p className="text-sm font-medium mb-2">{region.region}</p>
              <p className="text-2xl font-bold text-purple-400">{region.orders}</p>
              <p className="text-xs text-zinc-500">orders</p>
              <p className="text-sm text-zinc-400 mt-2">{formatPrice(region.revenue)}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5"
      >
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-400" />
          Inventory Velocity (Days to Sell)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {analytics.inventoryVelocity.map((item, index) => (
            <motion.div
              key={item.productId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + index * 0.05 }}
              className="bg-zinc-800/50 rounded-xl p-4"
            >
              <p className="text-sm font-medium truncate mb-2">{item.name}</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{item.daysToSell}</p>
                  <p className="text-xs text-zinc-500">days avg</p>
                </div>
                <Badge
                  className={
                    item.daysToSell <= 5
                      ? "bg-green-500/20 text-green-400 border-green-500/30"
                      : item.daysToSell <= 10
                      ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
                      : "bg-red-500/20 text-red-400 border-red-500/30"
                  }
                >
                  {item.stock} in stock
                </Badge>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5"
      >
        <h2 className="font-semibold mb-4">Daily Revenue (Last 30 Days)</h2>
        <div className="h-48 flex items-end gap-1">
          {analytics.dailyRevenue.map((day, index) => {
            const maxRevenue = Math.max(...analytics.dailyRevenue.map((d) => d.revenue));
            const height = (day.revenue / maxRevenue) * 100;
            return (
              <motion.div
                key={day.date}
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ delay: 1 + index * 0.02, duration: 0.3 }}
                className="flex-1 bg-gradient-to-t from-purple-600 to-purple-400 rounded-t hover:from-purple-500 hover:to-purple-300 transition-colors cursor-pointer group relative"
                title={`${day.date}: ${formatPrice(day.revenue)} (${day.orders} orders)`}
              >
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-zinc-800 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {formatPrice(day.revenue)}
                </div>
              </motion.div>
            );
          })}
        </div>
        <div className="flex justify-between mt-2 text-xs text-zinc-500">
          <span>30 days ago</span>
          <span>Today</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5"
      >
        <h2 className="font-semibold mb-4">Orders by Hour of Day</h2>
        <div className="h-32 flex items-end gap-1">
          {analytics.hourlyOrders.map((hour, index) => {
            const maxOrders = Math.max(...analytics.hourlyOrders.map((h) => h.orders));
            const height = maxOrders > 0 ? (hour.orders / maxOrders) * 100 : 0;
            return (
              <motion.div
                key={hour.hour}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(height, 5)}%` }}
                transition={{ delay: 1.1 + index * 0.02, duration: 0.3 }}
                className={`flex-1 rounded-t ${
                  hour.hour >= 10 && hour.hour <= 22
                    ? "bg-gradient-to-t from-green-600 to-green-400"
                    : "bg-gradient-to-t from-zinc-600 to-zinc-400"
                }`}
                title={`${hour.hour}:00 - ${hour.orders} orders`}
              />
            );
          })}
        </div>
        <div className="flex justify-between mt-2 text-xs text-zinc-500">
          <span>12 AM</span>
          <span>6 AM</span>
          <span>12 PM</span>
          <span>6 PM</span>
          <span>11 PM</span>
        </div>
        <p className="text-xs text-zinc-500 mt-2 text-center">
          Peak hours: 10 AM - 10 PM (highlighted in green)
        </p>
      </motion.div>
    </div>
  );
}
