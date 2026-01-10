"use client";

import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Users,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  Eye,
  Loader2,
  Shield,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { toast } from "sonner";
import { formatPrice } from "@/lib/data";
import { useAdminStore } from "@/lib/admin-store";

export default function UsersPage() {
  const { users, orders, fetchUsers, fetchOrders, updateUserRole } = useAdminStore();
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchUsers(), fetchOrders()]);
      setIsLoading(false);
    };
    loadData();
  }, [fetchUsers, fetchOrders]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    setIsUpdating(true);
    try {
      await updateUserRole(userId, newRole);
      toast.success("User role updated successfully");
      if (selectedUser?.id === userId) {
        setSelectedUser({ ...selectedUser, role: newRole });
      }
    } catch (error) {
      toast.error("Failed to update user role");
    } finally {
      setIsUpdating(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin": return <Shield className="w-3 h-3" />;
      case "delivery_agent": return <Truck className="w-3 h-3" />;
      default: return <UserIcon className="w-3 h-3" />;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin": return <Badge className="bg-red-500/20 text-red-400 border-red-500/30 gap-1">{getRoleIcon(role)} Admin</Badge>;
      case "delivery_agent": return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 gap-1">{getRoleIcon(role)} Driver</Badge>;
      default: return <Badge className="bg-zinc-500/20 text-zinc-400 border-zinc-500/30 gap-1">{getRoleIcon(role)} Customer</Badge>;
    }
  };

  const processedUsers = useMemo(() => {
    return users.map((user) => {
      const userOrders = orders.filter((o) => o.userId === user.id);
      const totalSpent = userOrders.reduce((sum, o) => sum + (o.total || 0), 0);
      const lastOrder = userOrders.length > 0 
        ? new Date(Math.max(...userOrders.map(o => new Date(o.createdAt).getTime())))
        : null;

      return {
        ...user,
        name: user.displayName || user.name || "Unknown User",
        email: user.email || "No Email",
        phone: user.phoneNumber || user.phone || "No Phone",
        orders: userOrders.length,
        totalSpent,
        lastOrder,
        joinedAt: user.createdAt ? new Date(user.createdAt) : new Date(),
      };
    });
  }, [users, orders]);

  const filteredUsers = processedUsers.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase()) ||
    user.phone.includes(search)
  );

  const totalCustomers = processedUsers.length;
  const totalRevenue = processedUsers.reduce((sum, u) => sum + u.totalSpent, 0);
  const avgOrderValue = totalCustomers > 0 
    ? totalRevenue / processedUsers.reduce((sum, u) => sum + (u.orders || 1), 0)
    : 0;

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-zinc-500">Manage customer accounts and view their history</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/20">
              <Users className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalCustomers}</p>
              <p className="text-sm text-zinc-500">Total Customers</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/20">
              <ShoppingBag className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatPrice(totalRevenue)}</p>
              <p className="text-sm text-zinc-500">Total Revenue</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-500/20">
              <ShoppingBag className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatPrice(avgOrderValue)}</p>
              <p className="text-sm text-zinc-500">Avg Order Value</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <Input
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-zinc-900 border-zinc-800"
        />
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Customer</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Contact</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Role</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Orders</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Total Spent</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400">Joined</th>
                  <th className="text-left p-4 text-sm font-medium text-zinc-400"></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.03 }}
                    className="border-b border-zinc-800/50 hover:bg-zinc-800/30"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center font-bold">
                          {user.name.charAt(0)}
                        </div>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <p className="text-sm flex items-center gap-1">
                          <Mail className="w-3 h-3 text-zinc-500" />
                          {user.email}
                        </p>
                        <p className="text-sm text-zinc-500 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {user.phone}
                        </p>
                      </div>
                    </td>
                    <td className="p-4">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="p-4">
                      <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                        {user.orders}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold">{formatPrice(user.totalSpent)}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-zinc-500">
                        {user.joinedAt.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </td>
                    <td className="p-4">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => setSelectedUser(user)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-2xl font-bold">
                  {selectedUser.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{selectedUser.name}</h3>
                  <p className="text-sm text-zinc-500">
                    Customer since {selectedUser.joinedAt.toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-zinc-800/50 rounded-lg">
                  <p className="text-xs text-zinc-500 flex items-center gap-1">
                    <Mail className="w-3 h-3" /> Email
                  </p>
                  <p className="text-sm font-medium">{selectedUser.email}</p>
                </div>
                <div className="p-3 bg-zinc-800/50 rounded-lg">
                  <p className="text-xs text-zinc-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Phone
                  </p>
                  <p className="text-sm font-medium">{selectedUser.phone}</p>
                </div>
              </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-zinc-800/50 rounded-lg">
                    <p className="text-xs text-zinc-500">Total Orders</p>
                    <p className="text-lg font-bold text-purple-400">{selectedUser.orders}</p>
                  </div>
                  <div className="p-3 bg-zinc-800/50 rounded-lg">
                    <p className="text-xs text-zinc-500">Total Spent</p>
                    <p className="text-lg font-bold text-green-400">{formatPrice(selectedUser.totalSpent)}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Manage User Role</p>
                  <Select
                    value={selectedUser.role || "customer"}
                    onValueChange={(value) => handleRoleChange(selectedUser.id, value)}
                    disabled={isUpdating}
                  >
                    <SelectTrigger className="bg-zinc-800 border-zinc-700">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700 text-zinc-200">
                      <SelectItem value="customer">Customer (Default)</SelectItem>
                      <SelectItem value="delivery_agent">Delivery Agent (Driver)</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-zinc-500">
                    Changing a user's role affects their dashboard access and permissions.
                  </p>
                </div>

                {(selectedUser.addresses || []).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Addresses</p>
                    {(selectedUser.addresses || []).map((addr) => (
                    <div key={addr.id} className="p-3 bg-zinc-800/50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <MapPin className="w-3 h-3 text-zinc-500" />
                        <span className="text-sm font-medium">{addr.name}</span>
                        {addr.isDefault && (
                          <Badge className="text-xs bg-green-500/20 text-green-400">Default</Badge>
                        )}
                      </div>
                      <p className="text-sm text-zinc-400">{addr.address}</p>
                      <p className="text-sm text-zinc-400">
                        {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
