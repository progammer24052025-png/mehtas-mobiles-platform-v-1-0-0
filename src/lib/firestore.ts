import {
  ref,
  get,
  set,
  push,
  update,
  remove,
  query,
  orderByChild,
  equalTo,
  limitToLast,
  onValue,
  off,
  DataSnapshot,
} from "firebase/database";
import { db } from "./firebase";
import { 
  Product, 
  ProductVariant, 
  OpenBoxItem, 
  Order, 
  OrderItem, 
  OrderStatus, 
  Banner, 
  Coupon, 
  ReviewModeration,
  DeliveryAgent,
  DeliveryAssignment,
  CourierShipment,
  Brand,
  Category
} from "./types";

// Brands & Categories
export async function getBrands(): Promise<Brand[]> {
  if (!db) return [];
  try {
    const brandsRef = ref(db, "brands");
    const snapshot = await get(brandsRef);
    if (!snapshot.exists()) return [];
    const brands: Brand[] = [];
    snapshot.forEach((child) => {
      brands.push({ id: child.key!, ...child.val() });
    });
    return brands;
  } catch (error) {
    console.error("Error fetching brands:", error);
    return [];
  }
}

export async function getCategories(): Promise<Category[]> {
  if (!db) return [];
  try {
    const categoriesRef = ref(db, "categories");
    const snapshot = await get(categoriesRef);
    if (!snapshot.exists()) return [];
    const categories: Category[] = [];
    snapshot.forEach((child) => {
      categories.push({ id: child.key!, ...child.val() });
    });
    return categories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

// Products
export async function getProducts(filters?: {
  categoryId?: string;
  brandId?: string;
  condition?: "new" | "open-box";
  minPrice?: number;
  maxPrice?: number;
  limitCount?: number;
  onlyActive?: boolean;
}): Promise<Product[]> {
  if (!db) return [];

  try {
    const productsRef = ref(db, "products");
    const snapshot = await get(productsRef);
    
    if (!snapshot.exists()) return [];
    
    const [brands, categories] = await Promise.all([
      getBrands().catch(() => []),
      getCategories().catch(() => [])
    ]);
    
    let products: Product[] = [];
    snapshot.forEach((child) => {
      const data = child.val();
      if (!data) return;

      const product = {
        id: child.key!,
        ...data,
      } as Product;

      // Join brand if missing
      if (!product.brand && product.brandId) {
        product.brand = brands.find(b => b.id === product.brandId) || { id: product.brandId, name: "Premium Brand", slug: "" };
      }
      
      // Join category if missing
      if (!product.category && product.categoryId) {
        product.category = categories.find(c => c.id === product.categoryId) || { id: product.categoryId, name: "Category", slug: "" };
      }

      products.push(product);
    });

    if (filters?.categoryId) {
      products = products.filter(p => p.categoryId === filters.categoryId);
    }
      if (filters?.brandId) {
        products = products.filter(p => p.brandId === filters.brandId);
      }
      if (filters?.onlyActive) {
        products = products.filter(p => p.isActive !== false);
      }
      if (filters?.condition === "open-box") {
      products = products.filter(p => p.openBoxItems && p.openBoxItems.length > 0);
    }
    if (filters?.limitCount) {
      products = products.slice(0, filters.limitCount);
    }

    return products.sort((a, b) => {
      const getTimestamp = (val: any) => {
        if (val instanceof Date) return val.getTime();
        const num = Number(val);
        return isNaN(num) ? 0 : num;
      };
      return getTimestamp(b.createdAt) - getTimestamp(a.createdAt);
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}

export async function createProduct(product: Omit<Product, "id">): Promise<Product | null> {
  if (!db) return null;
  try {
    const productsRef = ref(db, "products");
    const newProductRef = push(productsRef);
    const productData = {
      ...product,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await set(newProductRef, productData);
    return { id: newProductRef.key!, ...productData } as any;
  } catch (error) {
    console.error("Error creating product:", error);
    return null;
  }
}

export async function updateProduct(productId: string, data: Partial<Product>): Promise<void> {
  if (!db) return;
  try {
    const productRef = ref(db, `products/${productId}`);
    await update(productRef, { ...data, updatedAt: Date.now() });
  } catch (error) {
    console.error("Error updating product:", error);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  if (!db) return;
  try {
    const productRef = ref(db, `products/${productId}`);
    await remove(productRef);
  } catch (error) {
    console.error("Error deleting product:", error);
  }
}

export async function getProductById(productId: string, onlyActive = false): Promise<Product | null> {
  if (!db) return null;

  try {
    const productRef = ref(db, `products/${productId}`);
    const snapshot = await get(productRef);
    
    if (!snapshot.exists()) return null;
    
    const data = snapshot.val();
    if (onlyActive && data.isActive === false) return null;
    const product = {
      id: snapshot.key!,
      ...data,
    } as Product;

    // Join brand
    if (!product.brand && product.brandId) {
      const brands = await getBrands();
      product.brand = brands.find(b => b.id === product.brandId) || { id: product.brandId, name: "Premium Brand", slug: "" };
    }

    // Join category
    if (!product.category && product.categoryId) {
      const categories = await getCategories();
      product.category = categories.find(c => c.id === product.categoryId) || { id: product.categoryId, name: "Category", slug: "" };
    }

    return product;
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}

export async function getProductBySlug(slug: string, onlyActive = false): Promise<Product | null> {
  if (!db) return null;

  try {
    const productsRef = ref(db, "products");
    const snapshot = await get(productsRef);
    
    if (!snapshot.exists()) return null;
    
    let foundProduct: Product | null = null;
    
    const [brands, categories] = await Promise.all([
      getBrands(),
      getCategories()
    ]);

    snapshot.forEach((child) => {
      const data = child.val();
      if (data.slug === slug) {
        if (onlyActive && data.isActive === false) return;
        foundProduct = {
          id: child.key!,
          ...data,
        } as Product;

        // Join brand
        if (!foundProduct.brand && foundProduct.brandId) {
          foundProduct.brand = brands.find(b => b.id === foundProduct.brandId) || { id: foundProduct.brandId, name: "Premium Brand", slug: "" };
        }

        // Join category
        if (!foundProduct.category && foundProduct.categoryId) {
          foundProduct.category = categories.find(c => c.id === foundProduct.categoryId) || { id: foundProduct.categoryId, name: "Category", slug: "" };
        }
      }
    });
    
    return foundProduct;
  } catch (error) {
    console.error("Error fetching product by slug:", error);
    return null;
  }
}

// Banners
export async function getBanners(): Promise<Banner[]> {
  if (!db) return [];
  try {
    const bannersRef = ref(db, "banners");
    const snapshot = await get(bannersRef);
    if (!snapshot.exists()) return [];
    const banners: Banner[] = [];
    snapshot.forEach((child) => {
      banners.push({ id: child.key!, ...child.val() });
    });
    return banners.sort((a, b) => (a.position || 0) - (b.position || 0));
  } catch (error) {
    console.error("Error fetching banners:", error);
    return [];
  }
}

export async function updateBanner(id: string, data: Partial<Banner>): Promise<void> {
  if (!db) return;
  try {
    await update(ref(db, `banners/${id}`), data);
  } catch (error) {
    console.error("Error updating banner:", error);
  }
}

export async function addBanner(banner: Omit<Banner, "id">): Promise<void> {
  if (!db) return;
  try {
    await push(ref(db, "banners"), banner);
  } catch (error) {
    console.error("Error adding banner:", error);
  }
}

export async function deleteBanner(id: string): Promise<void> {
  if (!db) return;
  try {
    await remove(ref(db, `banners/${id}`));
  } catch (error) {
    console.error("Error deleting banner:", error);
  }
}

// Coupons
export async function getCoupons(): Promise<Coupon[]> {
  if (!db) return [];
  try {
    const couponsRef = ref(db, "coupons");
    const snapshot = await get(couponsRef);
    if (!snapshot.exists()) return [];
    const coupons: Coupon[] = [];
    snapshot.forEach((child) => {
      coupons.push({ id: child.key!, ...child.val() });
    });
    return coupons;
  } catch (error) {
    console.error("Error fetching coupons:", error);
    return [];
  }
}

// Orders
export async function getAllOrders(): Promise<Order[]> {
  if (!db) return [];
  try {
    const ordersRef = ref(db, "orders");
    const snapshot = await get(ordersRef);
    if (!snapshot.exists()) return [];
    const orders: Order[] = [];
    snapshot.forEach((child) => {
      const data = child.val();
      orders.push({
        id: child.key!,
        ...data,
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      });
    });
    return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.error("Error fetching all orders:", error);
    return [];
  }
}

// Helper to remove undefined properties recursively
function cleanObject(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(cleanObject);
  } else if (obj !== null && typeof obj === "object" && !(obj instanceof Date)) {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([_, value]) => value !== undefined)
        .map(([key, value]) => [key, cleanObject(value)])
    );
  }
  return obj;
}

export async function createOrder(orderData: {
  userId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  shippingAddress: any;
  shippingLocation?: { lat: number; lng: number };
  deliveryType: "in-house" | "courier";
  confirmationOTP?: string;
  deliveryOTP?: string;
  paymentId?: string;
  razorpayOrderId?: string;
  paymentStatus?: string;
}): Promise<Order | null> {
  if (!db) return null;

  try {
    const ordersRef = ref(db, "orders");
    const newOrderRef = push(ordersRef);
    const orderNumber = `MM${Date.now().toString(36).toUpperCase()}`;
    
    const order = cleanObject({
      ...orderData,
      orderNumber,
      tax: orderData.total * 0.18 / 1.18,
      status: "pending" as OrderStatus,
      paymentStatus: orderData.paymentStatus || "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    
    await set(newOrderRef, order);
    
    return {
      id: newOrderRef.key!,
      ...order,
    } as Order;
  } catch (error) {
    console.error("Error creating order:", error);
    return null;
  }
}

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  if (!db) return [];

  try {
    const ordersRef = ref(db, "orders");
    const snapshot = await get(ordersRef);
    
    if (!snapshot.exists()) return [];
    
    const orders: Order[] = [];
    snapshot.forEach((child) => {
      const data = child.val();
      if (data.userId === userId) {
        orders.push({
          id: child.key!,
          ...data,
          createdAt: new Date(data.createdAt),
          updatedAt: new Date(data.updatedAt),
        });
      }
    });
    
    return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.error("Error fetching orders:", error);
    return [];
  }
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  if (!db) return null;

  try {
    const orderRef = ref(db, `orders/${orderId}`);
    const snapshot = await get(orderRef);
    
    if (!snapshot.exists()) return null;
    
    const data = snapshot.val();
    return {
      id: snapshot.key!,
      ...data,
      createdAt: new Date(data.createdAt),
      updatedAt: new Date(data.updatedAt),
    };
  } catch (error) {
    console.error("Error fetching order:", error);
    return null;
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  trackingNumber?: string
): Promise<void> {
  if (!db) return;

  try {
    const orderRef = ref(db, `orders/${orderId}`);
    const updateData: Record<string, any> = {
      status,
      updatedAt: Date.now(),
    };
    
    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }
    
    await update(orderRef, updateData);
  } catch (error) {
    console.error("Error updating order status:", error);
  }
}

// Driver Functions
export async function getInHouseOrders(): Promise<Order[]> {
  if (!db) return [];
  try {
    const ordersRef = ref(db, "orders");
    const snapshot = await get(ordersRef);
    if (!snapshot.exists()) return [];
    
    const orders: Order[] = [];
    snapshot.forEach((child) => {
      const data = child.val();
      if (data.deliveryType === "in-house") {
        orders.push({
          id: child.key!,
          ...data,
          createdAt: new Date(data.createdAt),
          updatedAt: new Date(data.updatedAt),
        });
      }
    });
    return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.error("Error fetching in-house orders:", error);
    return [];
  }
}

import { sendOTPEmail, sendTrackingEmail } from "@/app/actions/emails";

// ... existing code ...

export async function acceptOrder(orderId: string, driverId: string, driverName: string): Promise<void> {
  if (!db) return;
  try {
    const orderRef = ref(db, `orders/${orderId}`);
    const snapshot = await get(orderRef);
    if (!snapshot.exists()) return;
    const order = snapshot.val();

    // Generate delivery OTP if it doesn't exist
    const deliveryOTP = order.deliveryOTP || Math.floor(100000 + Math.random() * 900000).toString();

    await update(orderRef, {
      status: "out_for_delivery" as OrderStatus,
      driverId,
      driverName,
      deliveryOTP,
      acceptedAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Send "Out for Delivery" emails
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const trackingUrl = `${baseUrl}/orders/${orderId}/track`;
    
    await sendTrackingEmail(order.shippingAddress.email, order.orderNumber, trackingUrl);

  } catch (error) {
    console.error("Error accepting order:", error);
    throw error;
  }
}

export async function updateDriverLocation(orderId: string, lat: number, lng: number): Promise<void> {
  if (!db) return;
  try {
    const locationRef = ref(db, `orders/${orderId}/driverLocation`);
    await set(locationRef, { lat, lng, updatedAt: Date.now() });
  } catch (error) {
    console.error("Error updating driver location:", error);
  }
}

export async function completeDelivery(orderId: string): Promise<void> {
  if (!db) return;
  try {
    const orderRef = ref(db, `orders/${orderId}`);
    await update(orderRef, {
      status: "delivered" as OrderStatus,
      deliveredAt: Date.now(),
      updatedAt: Date.now(),
      paymentStatus: "paid", // Assume paid if delivered via in-house (or handle COD)
    });
  } catch (error) {
    console.error("Error completing delivery:", error);
  }
}

// Reviews
export async function getReviews(productId?: string): Promise<ReviewModeration[]> {
  if (!db) return [];
  try {
    const reviewsRef = ref(db, "reviews");
    const snapshot = await get(reviewsRef);
    if (!snapshot.exists()) return [];
    const reviews: ReviewModeration[] = [];
    snapshot.forEach((child) => {
      const data = child.val();
      if (!productId || data.productId === productId) {
        reviews.push({ reviewId: child.key!, ...data });
      }
    });
    return reviews.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return [];
  }
}

// Users
export async function getAppUsers(): Promise<any[]> {
  if (!db) return [];
  try {
    const usersRef = ref(db, "users");
    const snapshot = await get(usersRef);
    if (!snapshot.exists()) return [];
    
    const users: any[] = [];
    snapshot.forEach((child) => {
      const data = child.val();
      users.push({
        id: child.key!,
        ...data,
        addresses: data.addresses ? Object.values(data.addresses) : [],
      });
    });
    return users;
  } catch (error) {
    console.error("Error fetching app users:", error);
    return [];
  }
}

export async function updateUserRole(userId: string, role: string): Promise<void> {
  if (!db) return;
  try {
    const userRef = ref(db, `users/${userId}`);
    await update(userRef, { role, updatedAt: Date.now() });
  } catch (error) {
    console.error("Error updating user role:", error);
    throw error;
  }
}

export async function moderateReview(reviewId: string, status: "approved" | "rejected", reason?: string): Promise<void> {
  if (!db) return;
  try {
    await update(ref(db, `reviews/${reviewId}`), {
      status,
      moderatedAt: Date.now(),
      rejectionReason: reason,
    });
  } catch (error) {
    console.error("Error moderating review:", error);
  }
}

// Delivery
export async function getDeliveryAgents(): Promise<DeliveryAgent[]> {
  if (!db) return [];
  try {
    const snapshot = await get(ref(db, "deliveryAgents"));
    if (!snapshot.exists()) return [];
    const agents: DeliveryAgent[] = [];
    snapshot.forEach((child) => {
      agents.push({ id: child.key!, ...child.val() });
    });
    return agents;
  } catch (error) {
    console.error("Error fetching agents:", error);
    return [];
  }
}

export async function verifyCoupon(code: string, orderTotal: number): Promise<{
  id: string;
  code: string;
  discount: number;
  description: string;
} | null> {
  if (!db) return null;

  try {
    const couponsRef = ref(db, "coupons");
    const snapshot = await get(couponsRef);
    
    if (!snapshot.exists()) return null;
    
    let foundCoupon: any = null;
    let couponId: string = "";
    
    snapshot.forEach((child) => {
      const data = child.val();
      if (data.code === code.toUpperCase() && data.isActive) {
        foundCoupon = data;
        couponId = child.key!;
      }
    });
    
    if (!foundCoupon) return null;
    
    const now = Date.now();
    if (foundCoupon.validFrom > now || foundCoupon.validUntil < now) {
      return null;
    }
    
    if (foundCoupon.minOrderValue && orderTotal < foundCoupon.minOrderValue) {
      return null;
    }
    
    if (foundCoupon.usageLimit && foundCoupon.usedCount >= foundCoupon.usageLimit) {
      return null;
    }
    
    let discount = 0;
    if (foundCoupon.discountType === "percentage") {
      discount = (orderTotal * foundCoupon.discountValue) / 100;
      if (foundCoupon.maxDiscount) {
        discount = Math.min(discount, foundCoupon.maxDiscount);
      }
    } else {
      discount = foundCoupon.discountValue;
    }
    
    return {
      id: couponId,
      code: foundCoupon.code,
      discount,
      description: foundCoupon.description,
    };
  } catch (error) {
    console.error("Error verifying coupon:", error);
    return null;
  }
}

export async function incrementCouponUsage(couponId: string): Promise<void> {
  if (!db) return;

  try {
    const couponRef = ref(db, `coupons/${couponId}`);
    const snapshot = await get(couponRef);
    
    if (!snapshot.exists()) return;
    
    const currentCount = snapshot.val().usedCount || 0;
    await update(couponRef, { usedCount: currentCount + 1 });
  } catch (error) {
    console.error("Error incrementing coupon usage:", error);
  }
}

