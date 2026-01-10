"use client";

import { useState, useEffect } from "react";
import { motion, Reorder } from "framer-motion";
import Image from "next/image";
import {
  Plus,
  Edit2,
  Trash2,
  GripVertical,
  ImageIcon,
  Link,
  Save,
  Eye,
  EyeOff,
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
import { useAdminStore } from "@/lib/admin-store";
import { toast } from "sonner";
import { Banner } from "@/lib/types";

export default function BannersPage() {
  const { banners, addBanner, updateBanner, deleteBanner, reorderBanners, fetchBanners } = useAdminStore();
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [orderedBanners, setOrderedBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [newBanner, setNewBanner] = useState({
    title: "",
    subtitle: "",
    description: "",
    badge: "",
    image: "",
    mobileImage: "",
    link: "",
    isActive: true,
  });

  useEffect(() => {
    async function loadData() {
      await fetchBanners();
      setLoading(false);
    }
    loadData();
  }, [fetchBanners]);

  useEffect(() => {
    setOrderedBanners(banners);
  }, [banners]);

  const handleSaveBanner = async () => {
    if (!editingBanner) return;
    await updateBanner(editingBanner.id, editingBanner);
    setEditingBanner(null);
    toast.success("Banner updated");
  };

    const handleCreateBanner = async () => {
      if (!newBanner.title || !newBanner.image) {
        toast.error("Title and image are required");
        return;
      }
      
      const bannerData: Omit<Banner, "id"> = {
        title: newBanner.title,
        subtitle: newBanner.subtitle || "",
        description: newBanner.description || "",
        badge: newBanner.badge || "",
        image: newBanner.image,
        mobileImage: newBanner.mobileImage || "",
        link: newBanner.link || "/products",
        position: banners.length + 1,
        isActive: newBanner.isActive,
      };

      await addBanner(bannerData);
      setIsCreating(false);
    setNewBanner({
      title: "",
      subtitle: "",
      description: "",
      badge: "",
      image: "",
      mobileImage: "",
      link: "",
      isActive: true,
    });
    toast.success("Banner created");
  };

  const handleDeleteBanner = async (id: string) => {
    await deleteBanner(id);
    setOrderedBanners(orderedBanners.filter((b) => b.id !== id));
    toast.success("Banner deleted");
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    await updateBanner(id, { isActive });
    toast.success(isActive ? "Banner activated" : "Banner deactivated");
  };

  const handleReorder = (newOrder: Banner[]) => {
    setOrderedBanners(newOrder);
    reorderBanners(newOrder.map((b) => b.id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-zinc-500">Loading banners...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Homepage Banners</h1>
          <p className="text-zinc-500">Manage hero banners and promotional content</p>
        </div>
        <Button
          className="gap-2 bg-purple-600 hover:bg-purple-700"
          onClick={() => setIsCreating(true)}
        >
          <Plus className="w-4 h-4" /> Add Banner
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/20">
              <ImageIcon className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{banners.length}</p>
              <p className="text-sm text-zinc-500">Total Banners</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/20">
              <Eye className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{banners.filter((b) => b.isActive).length}</p>
              <p className="text-sm text-zinc-500">Active Banners</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-500/20">
              <Link className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{banners.filter((b) => b.link).length}</p>
              <p className="text-sm text-zinc-500">With Links</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
        {orderedBanners.length === 0 ? (
          <div className="text-center py-16">
            <ImageIcon className="w-16 h-16 mx-auto text-zinc-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Banners Yet</h3>
            <p className="text-zinc-500 mb-6">Add your first banner to display on the homepage</p>
            <Button
              className="gap-2 bg-purple-600 hover:bg-purple-700"
              onClick={() => setIsCreating(true)}
            >
              <Plus className="w-4 h-4" /> Add Banner
            </Button>
          </div>
        ) : (
          <>
            <p className="text-sm text-zinc-500 mb-4">Drag to reorder banners. The first active banner will be displayed as the hero.</p>
            <Reorder.Group
              axis="y"
              values={orderedBanners}
              onReorder={handleReorder}
              className="space-y-3"
            >
              {orderedBanners.map((banner, index) => (
                <Reorder.Item
                  key={banner.id}
                  value={banner}
                  className="bg-zinc-800/50 border border-zinc-700 rounded-xl overflow-hidden cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center gap-4 p-4">
                    <div className="flex items-center gap-2 text-zinc-500">
                      <GripVertical className="w-5 h-5" />
                      <span className="text-lg font-bold">{index + 1}</span>
                    </div>
                      <div className="relative w-32 h-20 rounded-lg overflow-hidden bg-zinc-700 flex-shrink-0">
                        {banner.image ? (
                          <Image
                            src={banner.image || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                            alt={banner.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-8 h-8 text-zinc-500" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold truncate">{banner.title}</h3>
                        {!banner.isActive && (
                          <Badge className="bg-zinc-500/20 text-zinc-400 border-zinc-500/30">Inactive</Badge>
                        )}
                      </div>
                      {banner.subtitle && (
                        <p className="text-sm text-zinc-500 truncate">{banner.subtitle}</p>
                      )}
                      {banner.link && (
                        <p className="text-xs text-purple-400 truncate mt-1">{banner.link}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={banner.isActive}
                        onCheckedChange={(checked) => handleToggleActive(banner.id, checked)}
                      />
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => setEditingBanner({ 
                            ...banner,
                            subtitle: banner.subtitle || "",
                            description: banner.description || "",
                            badge: banner.badge || "",
                            mobileImage: banner.mobileImage || "",
                            link: banner.link || ""
                          })}
                        >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-red-400 hover:text-red-300"
                        onClick={() => handleDeleteBanner(banner.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </>
        )}
      </div>

      <Dialog open={!!editingBanner} onOpenChange={() => setEditingBanner(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Banner</DialogTitle>
          </DialogHeader>
          {editingBanner && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input
                  value={editingBanner.title}
                  onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
                <div className="space-y-2">
                  <Label>Subtitle</Label>
                  <Input
                    value={editingBanner.subtitle || ""}
                    onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    value={editingBanner.description || ""}
                    onChange={(e) => setEditingBanner({ ...editingBanner, description: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Badge Text</Label>
                  <Input
                    value={editingBanner.badge || ""}
                    onChange={(e) => setEditingBanner({ ...editingBanner, badge: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                    placeholder="e.g., New Arrival"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Image URL *</Label>
                  <Input
                    value={editingBanner.image}
                    onChange={(e) => setEditingBanner({ ...editingBanner, image: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                    placeholder="https://..."
                  />
                    {editingBanner.image && (
                      <div className="relative w-full h-32 rounded-lg overflow-hidden bg-zinc-800 mt-2">
                        <Image
                          src={editingBanner.image || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                          alt="Preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                </div>
                <div className="space-y-2">
                  <Label>Mobile Image URL</Label>
                  <Input
                    value={editingBanner.mobileImage || ""}
                    onChange={(e) => setEditingBanner({ ...editingBanner, mobileImage: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Link URL</Label>
                  <Input
                    value={editingBanner.link || ""}
                    onChange={(e) => setEditingBanner({ ...editingBanner, link: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                    placeholder="/products/..."
                  />
                </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={editingBanner.isActive}
                  onCheckedChange={(checked) => setEditingBanner({ ...editingBanner, isActive: checked })}
                />
                <Label>Active</Label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingBanner(null)} className="border-zinc-700">
                  Cancel
                </Button>
                <Button onClick={handleSaveBanner} className="bg-purple-600 hover:bg-purple-700 gap-2">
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
            <DialogTitle>Add Banner</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                value={newBanner.title}
                onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., iPhone 15 Pro Max"
              />
            </div>
            <div className="space-y-2">
              <Label>Subtitle</Label>
              <Input
                value={newBanner.subtitle}
                onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., Now available at best prices"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={newBanner.description}
                onChange={(e) => setNewBanner({ ...newBanner, description: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., Discover amazing features..."
              />
            </div>
            <div className="space-y-2">
              <Label>Badge Text</Label>
              <Input
                value={newBanner.badge}
                onChange={(e) => setNewBanner({ ...newBanner, badge: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., New Arrival"
              />
            </div>
            <div className="space-y-2">
              <Label>Image URL *</Label>
              <Input
                value={newBanner.image}
                onChange={(e) => setNewBanner({ ...newBanner, image: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>Mobile Image URL</Label>
              <Input
                value={newBanner.mobileImage}
                onChange={(e) => setNewBanner({ ...newBanner, mobileImage: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>Link URL</Label>
              <Input
                value={newBanner.link}
                onChange={(e) => setNewBanner({ ...newBanner, link: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="/products/..."
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={newBanner.isActive}
                onCheckedChange={(checked) => setNewBanner({ ...newBanner, isActive: checked })}
              />
              <Label>Active</Label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsCreating(false)} className="border-zinc-700">
                Cancel
              </Button>
              <Button onClick={handleCreateBanner} className="bg-purple-600 hover:bg-purple-700 gap-2">
                <Plus className="w-4 h-4" /> Add Banner
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
