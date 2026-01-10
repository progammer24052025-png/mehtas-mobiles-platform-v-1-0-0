"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Product,
  ProductVariant,
  OpenBoxItem,
  Order,
  OrderStatus,
  Coupon,
  Banner,
  ReviewModeration,
  DeliveryAgent,
  DeliveryAssignment,
  CourierShipment,
  RefundRequest,
  AnalyticsData,
  DeliverySLA,
  Brand,
  Category,
} from "./types";
import { ref, push, update, remove, get as firebaseGet } from "firebase/database";
import { db } from "./firebase";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "manager" | "delivery_ops";
  avatar?: string;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

import { 
  getProducts, 
  getAllOrders, 
  getCoupons, 
  getBanners, 
  getReviews, 
  getDeliveryAgents,
  getBrands,
    getCategories,
    getAppUsers,
    updateUserRole as firebaseUpdateUserRole,
    createProduct as firebaseCreateProduct,
  updateProduct as firebaseUpdateProduct,
  deleteProduct as firebaseDeleteProduct,
  updateOrderStatus as firebaseUpdateOrderStatus,
  addBanner as firebaseAddBanner,
  updateBanner as firebaseUpdateBanner,
  deleteBanner as firebaseDeleteBanner,
  moderateReview as firebaseModerateReview
} from "./firestore";

interface AdminStore {
  isAuthenticated: boolean;
  currentUser: AdminUser | null;
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  banners: Banner[];
  reviews: ReviewModeration[];
  deliveryAgents: DeliveryAgent[];
  deliveryAssignments: DeliveryAssignment[];
  courierShipments: CourierShipment[];
  refunds: RefundRequest[];
  analytics: AnalyticsData;
  slaData: DeliverySLA[];
  brands: Brand[];
  categories: Category[];
  users: any[];

  login: (email: string, password: string) => boolean;
  logout: () => void;

  updateProduct: (id: string, data: Partial<Product>) => void;
  addProduct: (product: Omit<Product, "id">) => void;
  deleteProduct: (id: string) => void;
  addVariant: (productId: string, variant: Omit<ProductVariant, "id" | "productId">) => void;
  updateVariant: (productId: string, variantId: string, data: Partial<ProductVariant>) => void;
  deleteVariant: (productId: string, variantId: string) => void;

  addOpenBoxItem: (productId: string, variantId: string, item: Omit<OpenBoxItem, "id" | "variantId">) => void;
  updateOpenBoxItem: (productId: string, itemId: string, data: Partial<OpenBoxItem>) => void;
  deleteOpenBoxItem: (productId: string, itemId: string) => void;

  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  processRefund: (refundId: string, approved: boolean, notes?: string) => void;

  addCoupon: (coupon: Omit<Coupon, "id" | "usedCount">) => void;
  updateCoupon: (id: string, data: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;

  addBanner: (banner: Omit<Banner, "id">) => void;
  updateBanner: (id: string, data: Partial<Banner>) => void;
    deleteBanner: (id: string) => void;
    reorderBanners: (bannerIds: string[]) => void;

    updateUserRole: (userId: string, role: string) => Promise<void>;

    moderateReview: (reviewId: string, status: "approved" | "rejected", reason?: string) => void;

  addDeliveryAgent: (agent: Omit<DeliveryAgent, "id" | "currentOrders" | "completedOrders" | "rating" | "createdAt">) => void;
  updateDeliveryAgent: (id: string, data: Partial<DeliveryAgent>) => void;
  assignDelivery: (orderId: string, agentId: string) => void;
  updateDeliveryStatus: (assignmentId: string, status: DeliveryAssignment["status"]) => void;

  updateShipmentStatus: (shipmentId: string, status: CourierShipment["status"], event?: { location: string; description: string }) => void;
  
  fetchProducts: () => Promise<void>;
  fetchOrders: () => Promise<void>;
  fetchCoupons: () => Promise<void>;
  fetchBanners: () => Promise<void>;
  fetchReviews: () => Promise<void>;
  fetchDeliveryAgents: () => Promise<void>;
  fetchBrands: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchUsers: () => Promise<void>;
  
  addBrand: (brand: Omit<Brand, "id">) => Promise<void>;
  updateBrand: (id: string, data: Partial<Brand>) => Promise<void>;
  deleteBrand: (id: string) => Promise<void>;
  
  addCategory: (category: Omit<Category, "id">) => Promise<void>;
  updateCategory: (id: string, data: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      currentUser: null,
      products: [],
      orders: [],
      coupons: [],
      banners: [],
      reviews: [],
      deliveryAgents: [],
      deliveryAssignments: [],
      courierShipments: [],
      refunds: [],
        brands: [],
        categories: [],
        users: [],
        analytics: {
          period: "month",
          revenue: 0,
          orders: 0,
          avgOrderValue: 0,
          conversionRate: 0,
          cartAbandonment: 0,
          newCustomers: 0,
          returningCustomers: 0,
          topProducts: [],
          topCategories: [],
          regionalDemand: [],
          inventoryVelocity: [],
          hourlyOrders: [],
          dailyRevenue: [],
        },
        slaData: [],


      fetchProducts: async () => {
        const products = await getProducts();
        set({ products });
      },
      fetchOrders: async () => {
        const orders = await getAllOrders();
        set({ orders });
      },
      fetchCoupons: async () => {
        const coupons = await getCoupons();
        set({ coupons });
      },
      fetchBanners: async () => {
        const banners = await getBanners();
        set({ banners });
      },
      fetchReviews: async () => {
        const reviews = await getReviews();
        set({ reviews });
      },
      fetchDeliveryAgents: async () => {
        const agents = await getDeliveryAgents();
        set({ deliveryAgents: agents });
      },
      fetchBrands: async () => {
        const brands = await getBrands();
        set({ brands });
      },
      fetchCategories: async () => {
        const categories = await getCategories();
        set({ categories });
      },
      fetchUsers: async () => {
        const users = await getAppUsers();
        set({ users });
      },

    login: (email, password) => {
      // Logic removed for security. Use AuthContext for authentication.
      return false;
    },

    setAuthenticated: (user: AdminUser | null) => {
      set({
        isAuthenticated: !!user,
        currentUser: user,
      });
    },

    logout: () => set({ isAuthenticated: false, currentUser: null }),

      updateProduct: async (id, data) => {
        await firebaseUpdateProduct(id, data);
        set((state) => ({
          products: state.products.map((p) => (p.id === id ? { ...p, ...data, updatedAt: new Date() } : p)),
        }));
      },

      addProduct: async (product) => {
        const newProduct = await firebaseCreateProduct(product);
        if (newProduct) {
          set((state) => ({
            products: [...state.products, newProduct],
          }));
        }
      },

      deleteProduct: async (id) => {
        await firebaseDeleteProduct(id);
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        }));
      },

      addVariant: async (productId, variant) => {
        const product = get().products.find(p => p.id === productId);
        if (!product) return;
        const variants = [...(product.variants || []), { ...variant, id: generateId(), productId }];
        await firebaseUpdateProduct(productId, { variants });
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, variants, updatedAt: new Date() } : p
          ),
        }));
      },

      updateVariant: async (productId, variantId, data) => {
        const product = get().products.find(p => p.id === productId);
        if (!product) return;
        const variants = (product.variants || []).map((v) => (v.id === variantId ? { ...v, ...data } : v));
        await firebaseUpdateProduct(productId, { variants });
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, variants, updatedAt: new Date() } : p
          ),
        }));
      },

      deleteVariant: async (productId, variantId) => {
        const product = get().products.find(p => p.id === productId);
        if (!product) return;
        const variants = (product.variants || []).filter((v) => v.id !== variantId);
        await firebaseUpdateProduct(productId, { variants });
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, variants, updatedAt: new Date() } : p
          ),
        }));
      },

      addOpenBoxItem: async (productId, variantId, item) => {
        const product = get().products.find(p => p.id === productId);
        if (!product) return;
        const openBoxItems = [...(product.openBoxItems || []), { ...item, id: generateId(), variantId }];
        await firebaseUpdateProduct(productId, { openBoxItems });
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, openBoxItems, updatedAt: new Date() } : p
          ),
        }));
      },

      updateOpenBoxItem: async (productId, itemId, data) => {
        const product = get().products.find(p => p.id === productId);
        if (!product) return;
        const openBoxItems = product.openBoxItems?.map((i) => (i.id === itemId ? { ...i, ...data } : i));
        await firebaseUpdateProduct(productId, { openBoxItems });
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, openBoxItems, updatedAt: new Date() } : p
          ),
        }));
      },

      deleteOpenBoxItem: async (productId, itemId) => {
        const product = get().products.find(p => p.id === productId);
        if (!product) return;
        const openBoxItems = product.openBoxItems?.filter((i) => i.id !== itemId);
        await firebaseUpdateProduct(productId, { openBoxItems });
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, openBoxItems, updatedAt: new Date() } : p
          ),
        }));
      },

      updateOrderStatus: async (orderId, status) => {
        await firebaseUpdateOrderStatus(orderId, status);
        set((state) => ({
          orders: state.orders.map((o) => (o.id === orderId ? { ...o, status, updatedAt: new Date() } : o)),
        }));
      },

      processRefund: async (refundId, approved, notes) => {
        if (!db) return;
        await update(ref(db, `refunds/${refundId}`), {
          status: approved ? "approved" : "rejected",
          processedAt: Date.now(),
          processedBy: get().currentUser?.id,
          notes,
        });
        set((state) => ({
          refunds: state.refunds.map((r) =>
            r.id === refundId
              ? {
                  ...r,
                  status: approved ? "approved" : "rejected",
                  processedAt: Date.now(),
                  processedBy: state.currentUser?.id,
                  notes,
                }
              : r
          ),
        }));
      },

      addCoupon: async (coupon) => {
        if (!db) return;
        await push(ref(db, "coupons"), { ...coupon, usedCount: 0 });
        const coupons = await getCoupons();
        set({ coupons });
      },

      updateCoupon: async (id, data) => {
        if (!db) return;
        await update(ref(db, `coupons/${id}`), data);
        set((state) => ({
          coupons: state.coupons.map((c) => (c.id === id ? { ...c, ...data } : c)),
        }));
      },

      deleteCoupon: async (id) => {
        if (!db) return;
        await remove(ref(db, `coupons/${id}`));
        set((state) => ({
          coupons: state.coupons.filter((c) => c.id !== id),
        }));
      },

      addBanner: async (banner) => {
        await firebaseAddBanner(banner);
        const banners = await getBanners();
        set({ banners });
      },

      updateBanner: async (id, data) => {
        await firebaseUpdateBanner(id, data);
        set((state) => ({
          banners: state.banners.map((b) => (b.id === id ? { ...b, ...data } : b)),
        }));
      },

      deleteBanner: async (id) => {
        await firebaseDeleteBanner(id);
        set((state) => ({
          banners: state.banners.filter((b) => b.id !== id),
        }));
      },

        reorderBanners: async (bannerIds) => {
          if (!db) return;
          const updates: Record<string, number> = {};
          bannerIds.forEach((id, index) => {
            updates[`banners/${id}/position`] = index + 1;
          });
          await update(ref(db), updates);
          const banners = await getBanners();
          set({ banners });
        },

        updateUserRole: async (userId, role) => {
          await firebaseUpdateUserRole(userId, role);
          set((state) => ({
            users: state.users.map((u) => (u.id === userId ? { ...u, role } : u)),
          }));
        },

        moderateReview: async (reviewId, status, reason) => {
        await firebaseModerateReview(reviewId, status, reason);
        set((state) => ({
          reviews: state.reviews.map((r) =>
            r.reviewId === reviewId
              ? {
                  ...r,
                  status,
                  moderatedAt: Date.now(),
                  moderatedBy: state.currentUser?.id,
                  rejectionReason: status === "rejected" ? reason : undefined,
                }
              : r
          ),
        }));
      },

      addDeliveryAgent: async (agent) => {
        if (!db) return;
        const newAgent = { ...agent, currentOrders: [], completedOrders: 0, rating: 5.0, createdAt: Date.now() };
        await push(ref(db, "deliveryAgents"), newAgent);
        const agents = await getDeliveryAgents();
        set({ deliveryAgents: agents });
      },

      updateDeliveryAgent: async (id, data) => {
        if (!db) return;
        await update(ref(db, `deliveryAgents/${id}`), data);
        set((state) => ({
          deliveryAgents: state.deliveryAgents.map((a) => (a.id === id ? { ...a, ...data } : a)),
        }));
      },

      assignDelivery: async (orderId, agentId) => {
        if (!db) return;
        const state = get();
        const order = state.orders.find((o) => o.id === orderId);
        const agent = state.deliveryAgents.find((a) => a.id === agentId);
        if (!order || !agent) return;

        const assignment: DeliveryAssignment = {
          id: generateId(),
          orderId,
          orderNumber: order.orderNumber,
          agentId,
          agentName: agent.name,
          status: "assigned",
          assignedAt: Date.now(),
          customerName: order.shippingAddress.name,
          customerPhone: order.shippingAddress.phone,
          deliveryAddress: order.shippingAddress,
          estimatedDelivery: Date.now() + 4 * 60 * 60 * 1000,
        };

        await push(ref(db, "deliveryAssignments"), assignment);
        await firebaseUpdateOrderStatus(orderId, "processing");
        
        const currentOrders = [...agent.currentOrders, orderId];
        await update(ref(db, `deliveryAgents/${agentId}`), { currentOrders });

        const snapshot = await firebaseGet(ref(db, "deliveryAssignments"));
        const assignments: DeliveryAssignment[] = [];
        snapshot.forEach((c) => { 
          assignments.push({ id: c.key!, ...c.val() }); 
        });
        
        const [agents, orders] = await Promise.all([
          getDeliveryAgents(),
          getAllOrders()
        ]);

        set({ deliveryAssignments: assignments, deliveryAgents: agents, orders });
      },

      updateDeliveryStatus: (assignmentId, status) =>
        set((state) => {
          const assignment = state.deliveryAssignments.find((a) => a.id === assignmentId);
          if (!assignment) return state;

          const updates: Partial<DeliveryAssignment> = { status };
          if (status === "picked_up") updates.pickedUpAt = Date.now();
          if (status === "delivered") updates.deliveredAt = Date.now();
          if (status === "failed") updates.failedAt = Date.now();

          return {
            deliveryAssignments: state.deliveryAssignments.map((a) =>
              a.id === assignmentId ? { ...a, ...updates } : a
            ),
            orders: state.orders.map((o) =>
              o.id === assignment.orderId
                ? { ...o, status: status === "delivered" ? "delivered" : status === "in_transit" ? "out_for_delivery" : o.status }
                : o
            ),
            deliveryAgents:
              status === "delivered"
                ? state.deliveryAgents.map((a) =>
                    a.id === assignment.agentId
                      ? {
                          ...a,
                          currentOrders: a.currentOrders.filter((id) => id !== assignment.orderId),
                          completedOrders: a.completedOrders + 1,
                        }
                      : a
                  )
                : state.deliveryAgents,
          };
        }),

      updateShipmentStatus: (shipmentId, status, event) =>
        set((state) => ({
          courierShipments: state.courierShipments.map((s) =>
            s.id === shipmentId
              ? {
                  ...s,
                  status,
                  events: event
                    ? [...s.events, { status, location: event.location, timestamp: Date.now(), description: event.description }]
                    : s.events,
                  updatedAt: Date.now(),
                  actualDelivery: status === "delivered" ? Date.now() : s.actualDelivery,
                }
              : s
          ),
        })),
        
      addBrand: async (brand) => {
        if (!db) return;
        await push(ref(db, "brands"), brand);
        const brands = await getBrands();
        set({ brands });
      },
      
      updateBrand: async (id, data) => {
        if (!db) return;
        await update(ref(db, `brands/${id}`), data);
        set((state) => ({
          brands: state.brands.map((b) => (b.id === id ? { ...b, ...data } : b)),
        }));
      },
      
      deleteBrand: async (id) => {
        if (!db) return;
        await remove(ref(db, `brands/${id}`));
        set((state) => ({
          brands: state.brands.filter((b) => b.id !== id),
        }));
      },
      
      addCategory: async (category) => {
        if (!db) return;
        await push(ref(db, "categories"), category);
        const categories = await getCategories();
        set({ categories });
      },
      
      updateCategory: async (id, data) => {
        if (!db) return;
        await update(ref(db, `categories/${id}`), data);
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...data } : c)),
        }));
      },
      
      deleteCategory: async (id) => {
        if (!db) return;
        await remove(ref(db, `categories/${id}`));
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        }));
      },
      }),
      { 
        name: "mehta-admin-store",
        partialize: (state) => ({ 
          isAuthenticated: state.isAuthenticated, 
          currentUser: state.currentUser 
        }),
      }
    )
  );
