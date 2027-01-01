import { api } from "@/lib/api-client";
import { extractList, normalizeProduct } from "@/lib/services/catalog";
import type { ApiResponse, DashboardStats, Order, Product, User, Category, Store } from "@/types";

// Backend list endpoints answer with { data: { items, meta } }, not a bare array.
// Normalize to a real array here so every consumer can safely call .map() / .length.
const toList = <T>(res: unknown): T[] => extractList<T>(res).items;

export async function getAdminStats() {
  return api.get<ApiResponse<DashboardStats>>("/dashboard/admin/stats");
}
export async function getManagerStats() {
  return api.get<ApiResponse<DashboardStats>>("/dashboard/manager/stats");
}
export async function getCustomerStats() {
  return api.get<ApiResponse<DashboardStats & { recentOrders?: Order[] }>>("/dashboard/customer/stats");
}
export async function getAdminManagers() {
  return api.get<ApiResponse<User[]>>("/users?role=store_manager");
}

export async function activateManager(managerId: string) {
  return api.patch<ApiResponse<User>>(`/users/managers/${managerId}/activate`, {});
}

export async function deactivateManager(managerId: string) {
  return api.patch<ApiResponse<User>>(`/users/managers/${managerId}/deactivate`, {});
}
export async function getAdminStores() {
  // Backend returns { data: { items, meta } } for this endpoint.
  return api.get<ApiResponse<Store[]>>("/stores");
}

export async function assignManagerToStore(storeId: string, managerId: string) {
  // Admin-only endpoint: PATCH /stores/:id/assign-manager  body: { managerId }
  return api.patch<ApiResponse<Store>>(`/stores/${storeId}/assign-manager`, { managerId });
}
export async function getAdminOrders() {
  // Backend exposes protected admin/store-manager order listing at /orders/store.
  // It answers with { data: { items, meta } }; normalize to an array and keep pagination meta.
  const res = await api.get<ApiResponse<Order[] | { items: Order[]; meta?: unknown }>>("/orders/store");
  const { items, meta } = extractList<Order>(res);
  return { ...res, data: items, meta };
}
export async function getManagerOrders() {
  const res = await api.get<ApiResponse<Order[] | { items: Order[]; meta?: unknown }>>("/orders/store");
  const { items, meta } = extractList<Order>(res);
  return { ...res, data: items, meta };
}
export async function getManagerProducts() {
  // Raw Mongo docs -> normalized Product (price/discountPrice/id/category/store).
  const res = await api.get<ApiResponse<Product[] | { items: Product[]; meta?: unknown }>>("/products/my-store");
  const { items, meta } = extractList<unknown>(res);
  return { ...res, data: items.map(normalizeProduct), meta };
}
export async function getAdminProducts() {
  const res = await api.get<ApiResponse<Product[] | { items: Product[]; meta?: unknown }>>("/products?limit=100");
  const { items, meta } = extractList<unknown>(res);
  return { ...res, data: items.map(normalizeProduct), meta };
}
export async function getAdminCategories() {
  const res = await api.get<ApiResponse<Category[] | { items: Category[]; meta?: unknown }>>("/categories");
  return { ...res, data: toList<Category>(res) };
}
export interface AdminTransactionFilters {
  status?: "initiated" | "pending" | "success" | "failed" | "cancelled";
  paymentMethod?: "cod" | "sslcommerz";
  page?: number;
  limit?: number;
}

export async function getAdminTransactions(filters: AdminTransactionFilters = {}) {
  // Backend returns { data: { items, meta } } for this endpoint.
  return api.get<ApiResponse<{ items: unknown[]; meta?: unknown }>>("/dashboard/admin/transactions", {
    params: {
      status: filters.status,
      paymentMethod: filters.paymentMethod,
      page: filters.page,
      limit: filters.limit,
    },
  });
}
