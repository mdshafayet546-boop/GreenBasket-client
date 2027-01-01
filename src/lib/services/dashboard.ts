import { api } from "@/lib/api-client";
import type { ApiResponse, DashboardStats, Order, Product, User, Category } from "@/types";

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
  return api.get<ApiResponse<User[]>>("/users?role=STORE_MANAGER");
}
export async function getAdminStores() {
  return api.get<ApiResponse<any[]>>("/stores");
}
export async function getAdminOrders() {
  // Backend exposes protected admin/store-manager order listing at /orders/store.
  return api.get<ApiResponse<Order[]>>("/orders/store");
}
export async function getManagerOrders() {
  return api.get<ApiResponse<Order[]>>("/orders/store");
}
export async function getManagerProducts() {
  return api.get<ApiResponse<Product[]>>("/products/my-store");
}
export async function getAdminProducts() {
  return api.get<ApiResponse<Product[]>>("/products?limit=100");
}
export async function getAdminCategories() {
  return api.get<ApiResponse<Category[]>>("/categories");
}
export async function getAdminTransactions() {
  // Backend returns { data: { items, meta } } for this endpoint.
  return api.get<ApiResponse<{ items: unknown[]; meta?: unknown }>>("/dashboard/admin/transactions");
}
