import { api } from "@/lib/api-client";
import type { ApiResponse, Order } from "@/types";

export interface CreateOrderPayload {
  items: Array<{ productId: string; quantity: number }>;
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    city: string;
    area?: string;
    postalCode?: string;
  };
  paymentMethod: "COD" | "SSLCOMMERZ";
  note?: string;
}

export async function createOrder(payload: CreateOrderPayload) {
  return api.post<ApiResponse<{ order: Order; paymentUrl?: string; gatewayUrl?: string }>>("/orders", payload);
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
