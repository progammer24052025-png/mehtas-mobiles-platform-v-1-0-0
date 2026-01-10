"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Ticket,
  Image,
  MessageSquare,
  BarChart3,
  Truck,
  LogOut,
  Menu,
  X,
  ChevronDown,
  PackageOpen,
  UserCircle,
  MapPin,
  Clock,
  Box,
  Tag,
  FolderTree,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import { useAdminStore } from "@/lib/admin-store";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Inventory", href: "/admin/inventory", icon: Box },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Brands", href: "/admin/brands", icon: Tag },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Coupons", href: "/admin/coupons", icon: Ticket },
  { label: "Banners", href: "/admin/banners", icon: Image },
  { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];

const deliveryItems = [
  { label: "Agents", href: "/admin/delivery/agents", icon: UserCircle },
  { label: "Shipments", href: "/admin/delivery/shipments", icon: Truck },
  { label: "SLA Tracker", href: "/admin/delivery/sla", icon: Clock },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, userProfile, loading: authLoading } = useAuth();
  const { 
    isAuthenticated,
    setAuthenticated,
    currentUser, 
    logout,
    fetchProducts,
    fetchOrders,
    fetchCoupons,
    fetchBanners,
    fetchReviews,
    fetchDeliveryAgents,
    fetchBrands,
    fetchCategories
  } = useAdminStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deliveryExpanded, setDeliveryExpanded] = useState(pathname.startsWith("/admin/delivery"));

  useEffect(() => {
    if (!authLoading) {
      if (user && userProfile?.role === "admin") {
        setAuthenticated({
          id: user.uid,
          email: user.email || "",
          name: userProfile.displayName || "Admin",
          role: "admin",
        });
      } else if (pathname !== "/admin/login") {
        router.push("/admin/login");
        setAuthenticated(null);
      }
    }
  }, [user, userProfile, authLoading, pathname, router, setAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProducts();
      fetchOrders();
      fetchCoupons();
      fetchBanners();
      fetchReviews();
      fetchDeliveryAgents();
      fetchBrands();
      fetchCategories();
    }
  }, [isAuthenticated, fetchProducts, fetchOrders, fetchCoupons, fetchBanners, fetchReviews, fetchDeliveryAgents, fetchBrands, fetchCategories]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!isAuthenticated || userProfile?.role !== "admin") {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-zinc-900 rounded-lg border border-zinc-800"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          "fixed top-0 left-0 h-full w-64 bg-zinc-950 border-r border-zinc-800 z-50 transition-transform lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-4 border-b border-zinc-800">
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
              <Box className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm">Mehta's Mobiles</h1>
              <p className="text-xs text-zinc-500">Admin Panel</p>
            </div>
          </Link>
        </div>

        <ScrollArea className="h-[calc(100vh-180px)]">
          <div className="p-3 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                    isActive
                      ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                      : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-2">
              <button
                onClick={() => setDeliveryExpanded(!deliveryExpanded)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 transition-all"
              >
                <span className="flex items-center gap-3">
                  <Truck className="w-4 h-4" />
                  Delivery Ops
                </span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", deliveryExpanded && "rotate-180")}
                />
              </button>
              <AnimatePresence>
                {deliveryExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden pl-4"
                  >
                    {deliveryItems.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
                            isActive
                              ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                              : "text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300"
                          )}
                        >
                          <item.icon className="w-4 h-4" />
                          {item.label}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </ScrollArea>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-zinc-800 bg-zinc-950">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-xs font-bold">
              {currentUser?.name?.charAt(0) || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentUser?.name}</p>
              <p className="text-xs text-zinc-500 truncate">{currentUser?.role}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full gap-2 border-zinc-800 hover:bg-zinc-800"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      <main className="lg:pl-64 min-h-screen">
        <div className="p-4 lg:p-6">{children}</div>
      </main>
    </div>
  );
}
