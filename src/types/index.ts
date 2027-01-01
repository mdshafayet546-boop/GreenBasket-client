// Canonical roles as stored in MongoDB / exposed by the Better Auth session.
// Kept lowercase so any uppercase comparison becomes a TypeScript error
// (uppercase literals are exactly what caused the store-manager/customer mix-up).
export type Role = "admin" | "store_manager" | "customer";

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  phone?: string | null;
  address?: string | null;
  isBanned?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string | null;
  productCount?: number;
}

export interface Product {
  id: string;
  name: string;
  slug?: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  unit: string; // e.g. "1 kg", "500g", "1 pc"
  stock: number;
  images: string[];
  categoryId: string;
  category?: Category;
  storeId?: string;
  store?: Store;
  isFeatured?: boolean;
  isActive?: boolean;
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
  /** Client-only fallback marker (never persisted to backend). */
  isDemo?: boolean;
}

export interface Store {
  id: string;
  name: string;
  description?: string;
  logo?: string | null;
  address?: string;
  phone?: string;
  isActive?: boolean;
  ownerId?: string;
  owner?: User;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PAID" | "FAILED" | "REFUNDED";
export type PaymentMethod = "COD" | "SSLCOMMERZ";

export interface OrderItem {
  id: string;
  productId: string;
  product?: Product;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  unit?: string;
}

export interface Order {
  id: string;
  orderNumber?: string;
  userId: string;
  user?: User;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  shippingAddress: ShippingAddress;
  note?: string;
  transactionId?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  area?: string;
  postalCode?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  unit: string;
  quantity: number;
  stock: number;
  storeId?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  totalManagers?: number;
  pendingOrders?: number;
  monthlyRevenue?: { month: string; revenue: number; orders: number }[];
  ordersByStatus?: { status: string; count: number }[];
  topProducts?: { name: string; sold: number; revenue: number }[];
  recentOrders?: Order[];
}

export interface ProductFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
  featured?: boolean;
}
