"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  PackageOpen,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
} from "lucide-react";
import { useAdminStore } from "@/lib/admin-store";
import { formatPrice } from "@/lib/data";
import { useEffect } from "react";

export default function AdminDashboardPage() {
  const { 
    analytics, 
    orders, 
    products, 
    refunds, 
    deliveryAssignments, 
    reviews,
    fetchProducts,
    fetchOrders,
    fetchCoupons,
    fetchBanners,
    fetchReviews,
    fetchDeliveryAgents,
    fetchBrands,
    fetchCategories
  } = useAdminStore();

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
        fetchProducts(),
        fetchOrders(),
        fetchCoupons(),
        fetchBanners(),
        fetchReviews(),
        fetchDeliveryAgents(),
        fetchBrands(),
        fetchCategories()
      ]);
    };
    loadData();
  }, [
    fetchProducts,
    fetchOrders,
    fetchCoupons,
    fetchBanners,
    fetchReviews,
    fetchDeliveryAgents,
    fetchBrands,
    fetchCategories
  ]);

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const processingOrders = orders.filter((o) => o.status === "processing").length;
  const pendingRefunds = refunds.filter((r) => r.status === "pending").length;
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  const activeDeliveries = deliveryAssignments.filter((d) => d.status !== "delivered" && d.status !== "failed").length;

  const totalStock = products.reduce((sum, p) => sum + (p.variants || []).reduce((vs, v) => vs + v.stock, 0), 0);
  const openBoxCount = products.reduce((sum, p) => sum + (p.openBoxItems?.filter((i) => i.isAvailable).length || 0), 0);
  const lowStockProducts = products.filter((p) => (p.variants || []).some((v) => v.stock < 5)).length;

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
      label: "Orders",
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
      label: "Avg Order Value",
      value: formatPrice(analytics.avgOrderValue),
      change: "+5.1%",
      trend: "up",
      icon: Package,
      color: "from-orange-500 to-amber-600",
    },
  ];

  const quickActions = [
    { label: "Pending Orders", value: pendingOrders, href: "/admin/orders", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
    { label: "Processing", value: processingOrders, href: "/admin/orders", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
    { label: "Pending Refunds", value: pendingRefunds, href: "/admin/orders", color: "bg-red-500/20 text-red-400 border-red-500/30" },
    { label: "Review Queue", value: pendingReviews, href: "/admin/reviews", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
    { label: "Active Deliveries", value: activeDeliveries, href: "/admin/delivery", color: "bg-green-500/20 text-green-400 border-green-500/30" },
    { label: "Low Stock Alert", value: lowStockProducts, href: "/admin/products", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-zinc-500">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="text-sm text-zinc-500">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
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

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {quickActions.map((action, index) => (
          <motion.div
            key={action.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 + index * 0.05 }}
          >
            <Link
              href={action.href}
              className={`block p-4 rounded-xl border ${action.color} hover:scale-[1.02] transition-transform`}
            >
              <p className="text-2xl font-bold">{action.value}</p>
              <p className="text-xs opacity-80">{action.label}</p>
            </Link>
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
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-3 bg-zinc-800/30 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    order.status === "pending" ? "bg-yellow-500/20" :
                    order.status === "processing" ? "bg-blue-500/20" :
                    order.status === "shipped" ? "bg-purple-500/20" :
                    order.status === "delivered" ? "bg-green-500/20" : "bg-zinc-500/20"
                  }`}>
                    {order.status === "pending" ? <Clock className="w-4 h-4 text-yellow-400" /> :
                     order.status === "processing" ? <Package className="w-4 h-4 text-blue-400" /> :
                     order.status === "shipped" ? <Truck className="w-4 h-4 text-purple-400" /> :
                     order.status === "delivered" ? <CheckCircle2 className="w-4 h-4 text-green-400" /> :
                     <XCircle className="w-4 h-4 text-zinc-400" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{order.orderNumber}</p>
                    <p className="text-xs text-zinc-500">{order.shippingAddress.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatPrice(order.total)}</p>
                  <p className="text-xs text-zinc-500 capitalize">{order.status.replace("_", " ")}</p>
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
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Inventory Overview</h2>
            <Link href="/admin/products" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
              Manage <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-4 bg-zinc-800/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-zinc-400">Total Stock</span>
              </div>
              <p className="text-2xl font-bold">{totalStock}</p>
            </div>
            <div className="p-4 bg-zinc-800/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <PackageOpen className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-zinc-400">Open Box Items</span>
              </div>
              <p className="text-2xl font-bold">{openBoxCount}</p>
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm text-zinc-400 mb-2">Top Selling Products</h3>
            {analytics.topProducts.slice(0, 4).map((product, index) => (
              <div
                key={product.productId}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-800/30"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-xs">
                    {index + 1}
                  </span>
                  <span className="text-sm">{product.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{product.sales} sold</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Regional Performance</h2>
          <Link href="/admin/analytics" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
            Full Analytics <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {analytics.regionalDemand.map((region) => (
            <div key={region.region} className="p-4 bg-zinc-800/30 rounded-lg text-center">
              <p className="text-sm font-medium mb-1">{region.region}</p>
              <p className="text-lg font-bold text-purple-400">{region.orders}</p>
              <p className="text-xs text-zinc-500">orders</p>
              <p className="text-sm text-zinc-400 mt-1">{formatPrice(region.revenue)}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
