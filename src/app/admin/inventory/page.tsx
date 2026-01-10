"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Tag,
  Folder,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useAdminStore } from "@/lib/admin-store";
import { toast } from "sonner";
import { Brand, Category } from "@/lib/types";

export default function InventoryPage() {
  const { 
    brands, 
    categories, 
    fetchBrands, 
    fetchCategories,
    addBrand,
    updateBrand,
    deleteBrand,
    addCategory,
    updateCategory,
    deleteCategory
  } = useAdminStore();
  
  const [loading, setLoading] = useState(true);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreatingBrand, setIsCreatingBrand] = useState(false);
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newBrand, setNewBrand] = useState({ name: "", slug: "", logo: "" });
  const [newCategory, setNewCategory] = useState({ name: "", slug: "", description: "" });

  useEffect(() => {
    async function loadData() {
      await Promise.all([fetchBrands(), fetchCategories()]);
      setLoading(false);
    }
    loadData();
  }, [fetchBrands, fetchCategories]);

  const handleCreateBrand = async () => {
    if (!newBrand.name) {
      toast.error("Brand name is required");
      return;
    }
    const slug = newBrand.slug || newBrand.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    await addBrand({ name: newBrand.name, slug, logo: newBrand.logo || undefined });
    setIsCreatingBrand(false);
    setNewBrand({ name: "", slug: "", logo: "" });
    toast.success("Brand created");
  };

  const handleUpdateBrand = async () => {
    if (!editingBrand) return;
    await updateBrand(editingBrand.id, editingBrand);
    setEditingBrand(null);
    toast.success("Brand updated");
  };

  const handleDeleteBrand = async (id: string) => {
    await deleteBrand(id);
    toast.success("Brand deleted");
  };

  const handleCreateCategory = async () => {
    if (!newCategory.name) {
      toast.error("Category name is required");
      return;
    }
    const slug = newCategory.slug || newCategory.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    await addCategory({ name: newCategory.name, slug, description: newCategory.description || undefined });
    setIsCreatingCategory(false);
    setNewCategory({ name: "", slug: "", description: "" });
    toast.success("Category created");
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory) return;
    await updateCategory(editingCategory.id, editingCategory);
    setEditingCategory(null);
    toast.success("Category updated");
  };

  const handleDeleteCategory = async (id: string) => {
    await deleteCategory(id);
    toast.success("Category deleted");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-zinc-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inventory Settings</h1>
        <p className="text-zinc-500">Manage brands and categories for your products</p>
      </div>

      <Tabs defaultValue="brands" className="space-y-6">
        <TabsList className="bg-zinc-900 border border-zinc-800">
          <TabsTrigger value="brands" className="gap-2">
            <Tag className="w-4 h-4" /> Brands
          </TabsTrigger>
          <TabsTrigger value="categories" className="gap-2">
            <Folder className="w-4 h-4" /> Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="brands" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-zinc-500">{brands.length} brands</p>
            <Button 
              className="gap-2 bg-purple-600 hover:bg-purple-700"
              onClick={() => setIsCreatingBrand(true)}
            >
              <Plus className="w-4 h-4" /> Add Brand
            </Button>
          </div>

          {brands.length === 0 ? (
            <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800 rounded-xl">
              <Tag className="w-16 h-16 mx-auto text-zinc-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Brands Yet</h3>
              <p className="text-zinc-500 mb-6">Add brands to organize your products</p>
              <Button 
                className="gap-2 bg-purple-600 hover:bg-purple-700"
                onClick={() => setIsCreatingBrand(true)}
              >
                <Plus className="w-4 h-4" /> Add Brand
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {brands.map((brand) => (
                <div 
                  key={brand.id} 
                  className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-semibold">{brand.name}</h3>
                    <p className="text-xs text-zinc-500">/{brand.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => setEditingBrand({ ...brand })}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-red-400 hover:text-red-300"
                      onClick={() => handleDeleteBrand(brand.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-zinc-500">{categories.length} categories</p>
            <Button 
              className="gap-2 bg-purple-600 hover:bg-purple-700"
              onClick={() => setIsCreatingCategory(true)}
            >
              <Plus className="w-4 h-4" /> Add Category
            </Button>
          </div>

          {categories.length === 0 ? (
            <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800 rounded-xl">
              <Folder className="w-16 h-16 mx-auto text-zinc-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Categories Yet</h3>
              <p className="text-zinc-500 mb-6">Add categories to organize your products</p>
              <Button 
                className="gap-2 bg-purple-600 hover:bg-purple-700"
                onClick={() => setIsCreatingCategory(true)}
              >
                <Plus className="w-4 h-4" /> Add Category
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <div 
                  key={category.id} 
                  className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-semibold">{category.name}</h3>
                    <p className="text-xs text-zinc-500">/{category.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => setEditingCategory({ ...category })}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-red-400 hover:text-red-300"
                      onClick={() => handleDeleteCategory(category.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isCreatingBrand} onOpenChange={setIsCreatingBrand}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Add Brand</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newBrand.name}
                onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., Apple"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug (optional)</Label>
              <Input
                value={newBrand.slug}
                onChange={(e) => setNewBrand({ ...newBrand, slug: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., apple (auto-generated if empty)"
              />
            </div>
            <div className="space-y-2">
              <Label>Logo URL (optional)</Label>
              <Input
                value={newBrand.logo}
                onChange={(e) => setNewBrand({ ...newBrand, logo: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="https://..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsCreatingBrand(false)} className="border-zinc-700">
                Cancel
              </Button>
              <Button onClick={handleCreateBrand} className="bg-purple-600 hover:bg-purple-700 gap-2">
                <Plus className="w-4 h-4" /> Add Brand
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingBrand} onOpenChange={() => setEditingBrand(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Brand</DialogTitle>
          </DialogHeader>
          {editingBrand && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={editingBrand.name}
                  onChange={(e) => setEditingBrand({ ...editingBrand, name: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input
                  value={editingBrand.slug}
                  onChange={(e) => setEditingBrand({ ...editingBrand, slug: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Logo URL</Label>
                <Input
                  value={editingBrand.logo || ""}
                  onChange={(e) => setEditingBrand({ ...editingBrand, logo: e.target.value || undefined })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingBrand(null)} className="border-zinc-700">
                  Cancel
                </Button>
                <Button onClick={handleUpdateBrand} className="bg-purple-600 hover:bg-purple-700 gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreatingCategory} onOpenChange={setIsCreatingCategory}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Add Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., Smartphones"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug (optional)</Label>
              <Input
                value={newCategory.slug}
                onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., smartphones (auto-generated if empty)"
              />
            </div>
            <div className="space-y-2">
              <Label>Description (optional)</Label>
              <Input
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="Category description..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsCreatingCategory(false)} className="border-zinc-700">
                Cancel
              </Button>
              <Button onClick={handleCreateCategory} className="bg-purple-600 hover:bg-purple-700 gap-2">
                <Plus className="w-4 h-4" /> Add Category
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>
          {editingCategory && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input
                  value={editingCategory.slug}
                  onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={editingCategory.description || ""}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value || undefined })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingCategory(null)} className="border-zinc-700">
                  Cancel
                </Button>
                <Button onClick={handleUpdateCategory} className="bg-purple-600 hover:bg-purple-700 gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
