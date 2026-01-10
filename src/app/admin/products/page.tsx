"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  ChevronDown,
  X,
  Save,
  AlertTriangle,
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
import { Textarea } from "@/components/ui/textarea";
import { useAdminStore } from "@/lib/admin-store";
import { formatPrice } from "@/lib/data";
import { toast } from "sonner";
import { Product, ProductVariant } from "@/lib/types";

export default function ProductsPage() {
  const { 
    products, 
    brands, 
    categories, 
    updateProduct, 
    deleteProduct, 
    addProduct,
    addVariant, 
    updateVariant, 
    deleteVariant, 
    fetchProducts,
    fetchBrands,
    fetchCategories
  } = useAdminStore();
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      await Promise.all([
        fetchProducts(),
        fetchBrands(),
        fetchCategories()
      ]);
      setLoading(false);
    }
    loadData();
  }, [fetchProducts, fetchBrands, fetchCategories]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [brandFilter, setBrandFilter] = useState<string>("all");
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
  const [editingVariant, setEditingVariant] = useState<{ productId: string; variant: ProductVariant } | null>(null);
  const [addingVariant, setAddingVariant] = useState<string | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    slug: "",
    description: "",
    brandId: "",
    categoryId: "",
    images: [""],
  });
  const [newVariant, setNewVariant] = useState({
    sku: "",
    name: "",
    ram: "",
    storage: "",
    color: "",
    price: 0,
    originalPrice: 0,
    stock: 0,
  });

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.brand?.name?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchesCategory = categoryFilter === "all" || p.categoryId === categoryFilter;
    const matchesBrand = brandFilter === "all" || p.brandId === brandFilter;
    return matchesSearch && matchesCategory && matchesBrand;
  });

  const handleToggleActive = (productId: string, isActive: boolean) => {
    updateProduct(productId, { isActive });
    toast.success(isActive ? "Product activated" : "Product deactivated");
  };

  const handleDeleteProduct = (productId: string) => {
    deleteProduct(productId);
    toast.success("Product deleted");
  };

  const handleSaveVariant = () => {
    if (!editingVariant) return;
    updateVariant(editingVariant.productId, editingVariant.variant.id, editingVariant.variant);
    setEditingVariant(null);
    toast.success("Variant updated");
  };

  const handleAddVariant = (productId: string) => {
    if (!newVariant.sku || !newVariant.name) {
      toast.error("SKU and name are required");
      return;
    }
    addVariant(productId, {
      sku: newVariant.sku,
      name: newVariant.name,
      ram: newVariant.ram || undefined,
      storage: newVariant.storage || undefined,
      color: newVariant.color || undefined,
      price: newVariant.price,
      originalPrice: newVariant.originalPrice || undefined,
      stock: newVariant.stock,
      images: [],
    });
    setAddingVariant(null);
    setNewVariant({ sku: "", name: "", ram: "", storage: "", color: "", price: 0, originalPrice: 0, stock: 0 });
    toast.success("Variant added");
  };

  const handleDeleteVariant = (productId: string, variantId: string) => {
    deleteVariant(productId, variantId);
    toast.success("Variant deleted");
  };

  const handleCreateProduct = async () => {
    if (!newProduct.name || !newProduct.brandId || !newProduct.categoryId) {
      toast.error("Name, brand, and category are required");
      return;
    }
    
    const brand = brands.find(b => b.id === newProduct.brandId);
    const category = categories.find(c => c.id === newProduct.categoryId);
    
    if (!brand || !category) {
      toast.error("Invalid brand or category");
      return;
    }
    
    const slug = newProduct.slug || newProduct.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    
    await addProduct({
      name: newProduct.name,
      slug,
      description: newProduct.description || "",
      brandId: newProduct.brandId,
      categoryId: newProduct.categoryId,
      brand,
      category,
      images: newProduct.images.filter(img => img.trim() !== ''),
      variants: [],
      isActive: true,
      rating: 0,
      reviewCount: 0,
    });
    
    setIsCreatingProduct(false);
    setNewProduct({ name: "", slug: "", description: "", brandId: "", categoryId: "", images: [""] });
    toast.success("Product created");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-zinc-500">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-zinc-500">Manage your product catalog and variants</p>
        </div>
        <Button 
          className="gap-2 bg-purple-600 hover:bg-purple-700"
          onClick={() => setIsCreatingProduct(true)}
        >
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-zinc-900 border-zinc-800"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48 bg-zinc-900 border-zinc-800">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={brandFilter} onValueChange={setBrandFilter}>
          <SelectTrigger className="w-full sm:w-48 bg-zinc-900 border-zinc-800">
            <SelectValue placeholder="Brand" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {brands.map((brand) => (
              <SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800 rounded-xl">
          <Package className="w-16 h-16 mx-auto text-zinc-600 mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Products Found</h3>
          <p className="text-zinc-500 mb-6">
            {products.length === 0 
              ? "Add your first product to get started" 
              : "No products match your search criteria"}
          </p>
          {products.length === 0 && (
            <Button 
              className="gap-2 bg-purple-600 hover:bg-purple-700"
              onClick={() => setIsCreatingProduct(true)}
            >
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              layout
              className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden"
            >
              <div
                className="p-4 flex items-center gap-4 cursor-pointer hover:bg-zinc-800/30 transition-colors"
                onClick={() => setExpandedProduct(expandedProduct === product.id ? null : product.id)}
              >
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
                      {product.images && product.images.length > 0 ? (
                        <Image
                          src={product.images[0] || "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&q=80"}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-8 h-8 text-zinc-600" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{product.name}</h3>
                    {!product.isActive && (
                      <Badge variant="outline" className="text-xs border-zinc-700 text-zinc-500">Inactive</Badge>
                    )}
                  </div>
                  <p className="text-sm text-zinc-500">
                    {product.brand?.name || "No Brand"} • {product.category?.name || "No Category"}
                  </p>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-zinc-400">{product.variants?.length || 0} variants</span>
                    <span className="text-xs text-zinc-400">
                      {product.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0} in stock
                    </span>
                    {product.openBoxItems && product.openBoxItems.length > 0 && (
                      <Badge className="text-xs bg-purple-500/20 text-purple-400 border-purple-500/30">
                        {product.openBoxItems.filter(i => i.isAvailable).length} Open Box
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">Active</span>
                    <Switch
                      checked={product.isActive}
                      onCheckedChange={(checked) => {
                        handleToggleActive(product.id, checked);
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-zinc-500 transition-transform ${expandedProduct === product.id ? "rotate-180" : ""}`}
                  />
                </div>
              </div>

              <AnimatePresence>
                {expandedProduct === product.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 pt-0 border-t border-zinc-800">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-medium text-zinc-400">Variants</h4>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1 h-8 border-zinc-700"
                            onClick={() => setAddingVariant(product.id)}
                          >
                            <Plus className="w-3 h-3" /> Add Variant
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1 h-8 border-red-700 text-red-400 hover:bg-red-500/10"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            <Trash2 className="w-3 h-3" /> Delete Product
                          </Button>
                        </div>
                      </div>
                      {product.variants && product.variants.length > 0 ? (
                        <div className="space-y-2">
                          {product.variants.map((variant) => (
                            <div
                              key={variant.id}
                              className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-medium">{variant.name}</p>
                                  <span className="text-xs text-zinc-500">SKU: {variant.sku}</span>
                                </div>
                                <div className="flex items-center gap-4 mt-1">
                                  <span className="text-sm text-purple-400">{formatPrice(variant.price)}</span>
                                  {variant.originalPrice && variant.originalPrice > variant.price && (
                                    <span className="text-xs text-zinc-500 line-through">
                                      {formatPrice(variant.originalPrice)}
                                    </span>
                                  )}
                                  <span className={`text-xs ${variant.stock < 5 ? "text-red-400" : "text-zinc-400"}`}>
                                    {variant.stock < 5 && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                                    Stock: {variant.stock}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8"
                                  onClick={() => setEditingVariant({ productId: product.id, variant: { ...variant } })}
                                >
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 text-red-400 hover:text-red-300"
                                  onClick={() => handleDeleteVariant(product.id, variant.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-zinc-500">
                          <p>No variants added yet</p>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1 mt-2 border-zinc-700"
                            onClick={() => setAddingVariant(product.id)}
                          >
                            <Plus className="w-3 h-3" /> Add First Variant
                          </Button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={!!editingVariant} onOpenChange={() => setEditingVariant(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Variant</DialogTitle>
          </DialogHeader>
          {editingVariant && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>SKU</Label>
                  <Input
                    value={editingVariant.variant.sku}
                    onChange={(e) => setEditingVariant({
                      ...editingVariant,
                      variant: { ...editingVariant.variant, sku: e.target.value }
                    })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    value={editingVariant.variant.name}
                    onChange={(e) => setEditingVariant({
                      ...editingVariant,
                      variant: { ...editingVariant.variant, name: e.target.value }
                    })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>RAM</Label>
                  <Input
                    value={editingVariant.variant.ram || ""}
                    onChange={(e) => setEditingVariant({
                      ...editingVariant,
                      variant: { ...editingVariant.variant, ram: e.target.value }
                    })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Storage</Label>
                  <Input
                    value={editingVariant.variant.storage || ""}
                    onChange={(e) => setEditingVariant({
                      ...editingVariant,
                      variant: { ...editingVariant.variant, storage: e.target.value }
                    })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Color</Label>
                  <Input
                    value={editingVariant.variant.color || ""}
                    onChange={(e) => setEditingVariant({
                      ...editingVariant,
                      variant: { ...editingVariant.variant, color: e.target.value }
                    })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Price (₹)</Label>
                  <Input
                    type="number"
                    value={editingVariant.variant.price}
                    onChange={(e) => setEditingVariant({
                      ...editingVariant,
                      variant: { ...editingVariant.variant, price: Number(e.target.value) }
                    })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Original Price (₹)</Label>
                  <Input
                    type="number"
                    value={editingVariant.variant.originalPrice || ""}
                    onChange={(e) => setEditingVariant({
                      ...editingVariant,
                      variant: { ...editingVariant.variant, originalPrice: Number(e.target.value) || undefined }
                    })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Stock</Label>
                  <Input
                    type="number"
                    value={editingVariant.variant.stock}
                    onChange={(e) => setEditingVariant({
                      ...editingVariant,
                      variant: { ...editingVariant.variant, stock: Number(e.target.value) }
                    })}
                    className="bg-zinc-800 border-zinc-700"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingVariant(null)} className="border-zinc-700">
                  Cancel
                </Button>
                <Button onClick={handleSaveVariant} className="bg-purple-600 hover:bg-purple-700 gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!addingVariant} onOpenChange={() => setAddingVariant(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Add New Variant</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>SKU *</Label>
                <Input
                  value={newVariant.sku}
                  onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="e.g., IP15PM-256-BLK"
                />
              </div>
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={newVariant.name}
                  onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="e.g., 256GB Black"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>RAM</Label>
                <Input
                  value={newVariant.ram}
                  onChange={(e) => setNewVariant({ ...newVariant, ram: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="e.g., 8GB"
                />
              </div>
              <div className="space-y-2">
                <Label>Storage</Label>
                <Input
                  value={newVariant.storage}
                  onChange={(e) => setNewVariant({ ...newVariant, storage: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="e.g., 256GB"
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Input
                  value={newVariant.color}
                  onChange={(e) => setNewVariant({ ...newVariant, color: e.target.value })}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="e.g., Black"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Price (₹) *</Label>
                <Input
                  type="number"
                  value={newVariant.price || ""}
                  onChange={(e) => setNewVariant({ ...newVariant, price: Number(e.target.value) })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Original Price (₹)</Label>
                <Input
                  type="number"
                  value={newVariant.originalPrice || ""}
                  onChange={(e) => setNewVariant({ ...newVariant, originalPrice: Number(e.target.value) })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Stock *</Label>
                <Input
                  type="number"
                  value={newVariant.stock || ""}
                  onChange={(e) => setNewVariant({ ...newVariant, stock: Number(e.target.value) })}
                  className="bg-zinc-800 border-zinc-700"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setAddingVariant(null)} className="border-zinc-700">
                Cancel
              </Button>
              <Button
                onClick={() => addingVariant && handleAddVariant(addingVariant)}
                className="bg-purple-600 hover:bg-purple-700 gap-2"
              >
                <Plus className="w-4 h-4" /> Add Variant
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isCreatingProduct} onOpenChange={setIsCreatingProduct}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Product Name *</Label>
              <Input
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., iPhone 15 Pro Max"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug (optional)</Label>
              <Input
                value={newProduct.slug}
                onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g., iphone-15-pro-max (auto-generated if empty)"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Brand *</Label>
                <Select value={newProduct.brandId} onValueChange={(v) => setNewProduct({ ...newProduct, brandId: v })}>
                  <SelectTrigger className="bg-zinc-800 border-zinc-700">
                    <SelectValue placeholder="Select brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={newProduct.categoryId} onValueChange={(v) => setNewProduct({ ...newProduct, categoryId: v })}>
                  <SelectTrigger className="bg-zinc-800 border-zinc-700">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                placeholder="Product description..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Image URLs</Label>
              {newProduct.images.map((img, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    value={img}
                    onChange={(e) => {
                      const newImages = [...newProduct.images];
                      newImages[idx] = e.target.value;
                      setNewProduct({ ...newProduct, images: newImages });
                    }}
                    className="bg-zinc-800 border-zinc-700"
                    placeholder="https://..."
                  />
                  {newProduct.images.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-400"
                      onClick={() => {
                        const newImages = newProduct.images.filter((_, i) => i !== idx);
                        setNewProduct({ ...newProduct, images: newImages });
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="border-zinc-700"
                onClick={() => setNewProduct({ ...newProduct, images: [...newProduct.images, ""] })}
              >
                <Plus className="w-3 h-3 mr-1" /> Add Image URL
              </Button>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsCreatingProduct(false)} className="border-zinc-700">
                Cancel
              </Button>
              <Button onClick={handleCreateProduct} className="bg-purple-600 hover:bg-purple-700 gap-2">
                <Plus className="w-4 h-4" /> Create Product
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
