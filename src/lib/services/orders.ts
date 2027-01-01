import { api } from "@/lib/api-client";
import type { ApiResponse, Order } from "@/types";

export interface CreateOrderPayload {
  deliveryName: string;
  contactNumber: string;
  deliveryAddress: string;
  paymentMethod: "cod" | "sslcommerz";
  notes?: string;
  items?: Array<{ productId: string; quantity: number }>;
}

export async function createOrder(payload: CreateOrderPayload) {
  return api.post<ApiResponse<{ order: Order; transaction?: unknown }>>("/orders", payload);
}

export async function getMyOrders() {
  return api.get<ApiResponse<Order[]>>("/orders/my-orders");
}

export async function getOrderById(id: string) {
  return api.get<ApiResponse<Order>>(`/orders/${id}`);
}

export async function initPayment(orderId: string) {
  return api.post<ApiResponse<{ paymentUrl?: string; gatewayUrl?: string; url?: string }>>(`/payments/initiate`, { orderId });
}

export async function cancelOrder(orderId: string, reason?: string) {
  return api.patch<ApiResponse<Order>>(`/orders/${orderId}/cancel`, reason ? { reason } : {});
}

export type BackendOrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "cancelled"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered";

export async function updateOrderStatus(orderId: string, status: BackendOrderStatus) {
  return api.patch<ApiResponse<Order>>(`/orders/${orderId}/status`, { status });
}
