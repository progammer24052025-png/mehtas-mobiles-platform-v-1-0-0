export type ProductCondition = "new" | "open-box";

export type ConditionGrade = "excellent" | "good" | "fair";

export type UserRole = "customer" | "admin" | "delivery_agent";

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  permissions: AdminPermission[];
  createdAt: number;
  lastLogin?: number;
}

export type AdminPermission =
  | "products:read"
  | "products:write"
  | "products:delete"
  | "orders:read"
  | "orders:write"
  | "orders:refund"
  | "users:read"
  | "users:write"
  | "users:delete"
  | "coupons:read"
  | "coupons:write"
  | "coupons:delete"
  | "banners:read"
  | "banners:write"
  | "banners:delete"
  | "reviews:read"
  | "reviews:moderate"
  | "delivery:read"
  | "delivery:assign"
  | "analytics:read"
  | "settings:read"
  | "settings:write";

export interface DeliveryAgent {
  id: string;
  uid: string;
  name: string;
  phone: string;
  email: string;
  isActive: boolean;
  currentOrders: string[];
  completedOrders: number;
  rating: number;
  zone: string;
  vehicleType: "bike" | "scooter" | "car";
  createdAt: number;
}

export interface DeliveryAssignment {
  id: string;
  orderId: string;
  orderNumber: string;
  agentId: string;
  agentName: string;
  status: DeliveryAssignmentStatus;
  assignedAt: number;
  pickedUpAt?: number;
  deliveredAt?: number;
  failedAt?: number;
  failureReason?: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: Address;
  estimatedDelivery: number;
  actualDelivery?: number;
  proofOfDelivery?: string;
  notes?: string;
}

export type DeliveryAssignmentStatus =
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "failed"
  | "returned";

export interface CourierShipment {
  id: string;
  orderId: string;
  orderNumber: string;
  courierPartner: string;
  trackingNumber: string;
  awbNumber: string;
  status: CourierStatus;
  weight: number;
  dimensions?: { length: number; width: number; height: number };
  shippingCost: number;
  estimatedDelivery: number;
  actualDelivery?: number;
  events: ShipmentEvent[];
  createdAt: number;
  updatedAt: number;
}

export type CourierStatus =
  | "booked"
  | "picked_up"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "rto_initiated"
  | "rto_delivered"
  | "lost";

export interface ShipmentEvent {
  status: string;
  location: string;
  timestamp: number;
  description: string;
}

export interface DeliverySLA {
  id: string;
  zone: string;
  deliveryType: DeliveryType;
  promisedHours: number;
  actualAvgHours: number;
  onTimePercentage: number;
  totalDeliveries: number;
  breachedDeliveries: number;
}

export interface AnalyticsData {
  period: "today" | "week" | "month" | "year";
  revenue: number;
  orders: number;
  avgOrderValue: number;
  conversionRate: number;
  cartAbandonment: number;
  newCustomers: number;
  returningCustomers: number;
  topProducts: { productId: string; name: string; sales: number; revenue: number }[];
  topCategories: { categoryId: string; name: string; sales: number; revenue: number }[];
  regionalDemand: { region: string; orders: number; revenue: number }[];
  inventoryVelocity: { productId: string; name: string; daysToSell: number; stock: number }[];
  hourlyOrders: { hour: number; orders: number }[];
  dailyRevenue: { date: string; revenue: number; orders: number }[];
}

export interface RefundRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  items: OrderItem[];
  reason: RefundReason;
  reasonDetails?: string;
  status: RefundStatus;
  amount: number;
  paymentMethod: string;
  requestedAt: number;
  processedAt?: number;
  processedBy?: string;
  refundId?: string;
  notes?: string;
}

export type RefundReason =
  | "defective"
  | "wrong_item"
  | "not_as_described"
  | "changed_mind"
  | "delivery_issue"
  | "other";

export type RefundStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "processed"
  | "failed";

export interface ReviewModeration {
  reviewId: string;
  productId: string;
  productName: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  content: string;
  images?: string[];
  status: "pending" | "approved" | "rejected";
  moderatedBy?: string;
  moderatedAt?: number;
  rejectionReason?: string;
  createdAt: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  image?: string;
  description?: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  ram?: string;
  storage?: string;
  color?: string;
  price: number;
  originalPrice?: number;
  stock: number;
  images: string[];
}

export interface OpenBoxItem {
  id: string;
  variantId: string;
  serialNumber: string;
  imei?: string;
  condition: ConditionGrade;
  conditionNotes?: string;
  price: number;
  originalPrice: number;
  images: string[];
  isAvailable: boolean;
}

export interface ProductSpecification {
  group: string;
  specs: { label: string; value: string }[];
}

export interface Product {
  id: string;
  brandId: string;
  brand: Brand;
  categoryId: string;
  category: Category;
  name: string;
  slug: string;
  description: string;
  highlights: string[];
  specifications: ProductSpecification[];
  images: string[];
  videos?: string[];
  variants: ProductVariant[];
  openBoxItems?: OpenBoxItem[];
  rating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  content: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: Date;
}

export interface Address {
  id: string;
  userId: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned";

export type DeliveryType = "in-house" | "courier";

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId: string;
  openBoxItemId?: string;
  productName: string;
  variantName: string;
  image?: string;
  price: number;
  quantity: number;
  condition: ProductCondition;
  serialNumber?: string;
}

export interface Order {
  id: string;
  userId: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  deliveryType: DeliveryType;
  shippingAddress: Address;
  shippingLocation?: { lat: number; lng: number };
  trackingNumber?: string;
  estimatedDelivery?: Date;
  paymentId?: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  phone?: string;
  name: string;
  avatar?: string;
  addresses: Address[];
  createdAt: Date;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderValue?: number;
  maxDiscount?: number;
  validFrom: Date;
  validUntil: Date;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  badge?: string;
  image: string;
  mobileImage?: string;
  link?: string;
  position: number;
  isActive: boolean;
}

export interface FilterOptions {
  brands: string[];
  categories: string[];
  priceRange: [number, number];
  conditions: ProductCondition[];
  ram: string[];
  storage: string[];
  ratings: number[];
}

export interface SearchParams {
  query?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ProductCondition;
  ram?: string;
  storage?: string;
  rating?: number;
  sort?: "relevance" | "price_asc" | "price_desc" | "rating" | "popularity";
  page?: number;
  limit?: number;
}
