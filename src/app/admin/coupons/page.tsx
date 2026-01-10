"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Ticket,
  Calendar,
  Percent,
  IndianRupee,
  Save,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { useAdminStore } from "@/lib/admin-store";
import { formatPrice } from "@/lib/data";
import { toast } from "sonner";
import { Coupon } from "@/lib/types";

export default function CouponsPage() {
  const { coupons, addCoupon, updateCoupon, deleteCoupon } = useAdminStore();
  const [search, setSearch] = useState("");
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    description: "",
    discountType: "percentage" as "percentage" | "fixed",
    discountValue: 0,
    minOrderValue: 0,
    maxDiscount: 0,
    validFrom: new Date().toISOString().split("T")[0],
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    usageLimit: 0,
    isActive: true,
  });

  const filteredCoupons = coupons.filter((c) =>
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  const activeCoupons = coupons.filter((c) => c.isActive).length;
  const totalUsage = coupons.reduce((sum, c) => sum + c.usedCount, 0);

  const safeDate = (dateVal: any) => {
    const date = new Date(dateVal);
    return isNaN(date.getTime()) ? new Date() : date;
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    toast.success("Code copied to clipboard");
  };

  const handleSaveCoupon = () => {
    if (!editingCoupon) return;
    updateCoupon(editingCoupon.id, editingCoupon);
    setEditingCoupon(null);
    toast.success("Coupon updated");
  };

  const handleCreateCoupon = () => {
    if (!newCoupon.code || !newCoupon.description) {
      toast.error("Code and description are required");
      return;
    }
    addCoupon({
      code: newCoupon.code.toUpperCase(),
      description: newCoupon.description,
      discountType: newCoupon.discountType,
      discountValue: newCoupon.discountValue,
      minOrderValue: newCoupon.minOrderValue || undefined,
      maxDiscount: newCoupon.maxDiscount || undefined,
      validFrom: new Date(newCoupon.validFrom),
      validUntil: new Date(newCoupon.validUntil),
      usageLimit: newCoupon.usageLimit || undefined,
      isActive: newCoupon.isActive,
    });
    setIsCreating(false);
    setNewCoupon({
      code: "",
      description: "",
      discountType: "percentage",
      discountValue: 0,
      minOrderValue: 0,
      maxDiscount: 0,
      validFrom: new Date().toISOString().split("T")[0],
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      usageLimit: 0,
      isActive: true,
    });
    toast.success("Coupon created");
  };

  const handleDeleteCoupon = (id: string) => {
    deleteCoupon(id);
    toast.success("Coupon deleted");
  };

  const handleToggleActive = (id: string, isActive: boolean) => {
    updateCoupon(id, { isActive });
    toast.success(isActive ? "Coupon activated" : "Coupon deactivated");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Coupons & Promotions</h1>
          <p className="text-zinc-500">Create and manage discount codes</p>
        </div>
        <Button
          className="gap-2 bg-purple-600 hover:bg-purple-700"
          onClick={() => setIsCreating(true)}
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/20">
              <Ticket className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{coupons.length}</p>
              <p className="text-sm text-zinc-500">Total Coupons</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/20">
              <Check className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCoupons}</p>
              <p className="text-sm text-zinc-500">Active Coupons</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-500/20">
              <Percent className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalUsage}</p>
              <p className="text-sm text-zinc-500">Total Usage</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <Input
          placeholder="Search coupons..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-zinc-900 border-zinc-800"
        />
      </div>

      <div className="grid gap-4">
        {filteredCoupons.map((coupon, index) => {
          const safeDate = (dateVal: any) => {
            const date = new Date(dateVal);
            return isNaN(date.getTime()) ? new Date() : date;
          };
          const isExpired = safeDate(coupon.validUntil) < new Date();
          const usagePercent = coupon.usageLimit ? (coupon.usedCount / coupon.usageLimit) * 100 : 0;

          return (
            <motion.div
              key={coupon.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`bg-zinc-900/50 border rounded-xl p-4 ${
                coupon.isActive && !isExpired ? "border-zinc-800" : "border-zinc-800/50 opacity-60"
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${
                    coupon.discountType === "percentage"
                      ? "bg-purple-500/20"
                      : "bg-green-500/20"
                  }`}>
                    {coupon.discountType === "percentage" ? (
                      <Percent className="w-6 h-6 text-purple-400" />
                    ) : (
                      <IndianRupee className="w-6 h-6 text-green-400" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => handleCopyCode(coupon.code)}
                        className="font-mono text-lg font-bold bg-zinc-800 px-3 py-1 rounded-lg hover:bg-zinc-700 transition-colors flex items-center gap-2"
                      >
                        {coupon.code}
                        {copiedCode === coupon.code ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-zinc-500" />
                        )}
                      </button>
                      {!coupon.isActive && (
                        <Badge className="bg-zinc-500/20 text-zinc-400 border-zinc-500/30">Inactive</Badge>
                      )}
                      {isExpired && (
                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Expired</Badge>
                      )}
                    </div>
                    <p className="text-sm text-zinc-400 mt-1">{coupon.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {safeDate(coupon.validFrom).toLocaleDateString("en-IN")} - {safeDate(coupon.validUntil).toLocaleDateString("en-IN")}
                      </span>
                      {coupon.minOrderValue && (
                        <span>Min: {formatPrice(coupon.minOrderValue)}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-2xl font-bold">
                      {coupon.discountType === "percentage"
                        ? `${coupon.discountValue}%`
                        : formatPrice(coupon.discountValue)}
                    </p>
                    {coupon.maxDiscount && coupon.discountType === "percentage" && (
                      <p className="text-xs text-zinc-500">Max: {formatPrice(coupon.maxDiscount)}</p>
                    )}
                    <p className="text-xs text-zinc-500 mt-1">
                      Used: {coupon.usedCount}{coupon.usageLimit ? `/${coupon.usageLimit}` : ""}
                    </p>
                    {coupon.usageLimit && (
                      <div className="w-24 h-1.5 bg-zinc-800 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-purple-500 rounded-full"
                          style={{ width: `${Math.min(usagePercent, 100)}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Switch
                      checked={coupon.isActive}
                      onCheckedChange={(checked) => handleToggleActive(coupon.id, checked)}
                    />
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => setEditingCoupon({ ...coupon })}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-red-400 hover:text-red-300"
                        onClick={() => handleDeleteCoupon(coupon.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Dialog open={!!editingCoupon} onOpenChange={() => setEditingCoupon(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Coupon</DialogTitle>
          </DialogHeader>
          {editingCoupon && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Code</Label>
                  <Input
                    value={editingCoupon.code}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })}
                    className="bg-zinc-800 border-zinc-700 font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Discount Type</Label>
                  <Select
                    value={editingCoupon.discountType}
                    onValueChange={(value: "percentage" | "fixed") =>
                      setEditingCoupon({ ...editingCoupon, discountType: value })
                    }
                  >
                    <SelectTrigger className="bg-zinc-800 border-zinc-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={editingCoupon.description}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, description: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Discount Value</Label>
                  <Input
                    type="number"
                    value={editingCoupon.discountValue}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, discountValue: Number(e.target.value) })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Min Order (₹)</Label>
                  <Input
                    type="number"
                    value={editingCoupon.minOrderValue || ""}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, minOrderValue: Number(e.target.value) || undefined })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Discount (₹)</Label>
                  <Input
                    type="number"
                    value={editingCoupon.maxDiscount || ""}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, maxDiscount: Number(e.target.value) || undefined })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
              </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Valid From</Label>
                    <Input
                      type="date"
                      value={safeDate(editingCoupon.validFrom).toISOString().split("T")[0]}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, validFrom: new Date(e.target.value) })}
                      className="bg-zinc-800 border-zinc-700"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Valid Until</Label>
                    <Input
                      type="date"
                      value={safeDate(editingCoupon.validUntil).toISOString().split("T")[0]}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, validUntil: new Date(e.target.value) })}
                      className="bg-zinc-800 border-zinc-700"
                    />
                  </div>
                </div>
              <div className="space-y-2">
                <Label>Usage Limit (0 = unlimited)</Label>
                <Input
                  type="number"
                  value={editingCoupon.usageLimit || ""}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, usageLimit: Number(e.target.value) || undefined })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingCoupon(null)} className="border-zinc-700">
                  Cancel
                </Button>
                <Button onClick={handleSaveCoupon} className="bg-purple-600 hover:bg-purple-700 gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Create Coupon</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Code *</Label>
                <Input
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  className="bg-zinc-800 border-zinc-700 font-mono"
                  placeholder="e.g., SAVE20"
                />
              </div>
              <div className="space-y-2">
                <Label>Discount Type</Label>
                <Select
                  value={newCoupon.discountType}
                  onValueChange={(value: "percentage" | "fixed") =>
                    setNewCoupon({ ...newCoupon, discountType: value })
                  }
                >
                  <SelectTrigger className="bg-zinc-800 border-zinc-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description *</Label>
              <Input
                value={newCoupon.description}
                onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., 20% off on all products"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Discount Value *</Label>
                <Input
                  type="number"
                  value={newCoupon.discountValue || ""}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Min Order (₹)</Label>
                <Input
                  type="number"
                  value={newCoupon.minOrderValue || ""}
                  onChange={(e) => setNewCoupon({ ...newCoupon, minOrderValue: Number(e.target.value) })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Max Discount (₹)</Label>
                <Input
                  type="number"
                  value={newCoupon.maxDiscount || ""}
                  onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscount: Number(e.target.value) })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Valid From</Label>
                <Input
                  type="date"
                  value={newCoupon.validFrom}
                  onChange={(e) => setNewCoupon({ ...newCoupon, validFrom: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Valid Until</Label>
                <Input
                  type="date"
                  value={newCoupon.validUntil}
                  onChange={(e) => setNewCoupon({ ...newCoupon, validUntil: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Usage Limit (0 = unlimited)</Label>
              <Input
                type="number"
                value={newCoupon.usageLimit || ""}
                onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: Number(e.target.value) })}
                className="bg-zinc-800 border-zinc-700"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={newCoupon.isActive}
                onCheckedChange={(checked) => setNewCoupon({ ...newCoupon, isActive: checked })}
              />
              <Label>Active</Label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsCreating(false)} className="border-zinc-700">
                Cancel
              </Button>
              <Button onClick={handleCreateCoupon} className="bg-purple-600 hover:bg-purple-700 gap-2">
                <Plus className="w-4 h-4" /> Create Coupon
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
