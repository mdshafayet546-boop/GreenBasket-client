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
  // Backend returns the created Mongo order document (includes _id) plus transaction.
  return api.post<ApiResponse<{ order: Order & { _id?: string }; transaction?: unknown }>>("/orders", payload);
}

export async function getMyOrders() {
  return api.get<ApiResponse<Order[]>>("/orders/my-orders");
}

export async function getOrderById(id: string) {
  return api.get<ApiResponse<Order>>(`/orders/${id}`);
}

export async function initPayment(orderId: string) {
  // Backend returns { data: { gatewayUrl, tranId, orderId, amount } }.
  return api.post<ApiResponse<{ gatewayUrl?: string; paymentUrl?: string; url?: string; tranId?: string; orderId?: string; amount?: number }>>(
    "/payments/initiate",
    { orderId }
  );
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
