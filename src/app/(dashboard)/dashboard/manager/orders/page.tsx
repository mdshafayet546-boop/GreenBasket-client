"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getManagerOrders } from "@/lib/services/dashboard";
import { updateOrderStatus, type BackendOrderStatus } from "@/lib/services/orders";
import { formatDate, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Order } from "@/types";

const ORDER_STATUS_TRANSITIONS: Record<BackendOrderStatus, BackendOrderStatus[]> = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["ready_for_delivery", "cancelled"],
  ready_for_delivery: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

const STATUS_LABELS: Record<BackendOrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  cancelled: "Cancelled",
  ready_for_delivery: "Ready for Delivery",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
};

function toBackendOrderStatus(status: string): BackendOrderStatus | null {
  const normalized = status.trim().toLowerCase();
  if (normalized in ORDER_STATUS_TRANSITIONS) {
    return normalized as BackendOrderStatus;
  }
  return null;
}

function getNextStatuses(status: string): BackendOrderStatus[] {
  const backendStatus = toBackendOrderStatus(status);
  if (!backendStatus) return [];
  return ORDER_STATUS_TRANSITIONS[backendStatus];
}

function formatStatusLabel(status: string): string {
  const backendStatus = toBackendOrderStatus(status);
  if (backendStatus) return STATUS_LABELS[backendStatus];
  return status.replaceAll("_", " ");
}

export default function ManagerOrdersPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["manager-orders"], queryFn: getManagerOrders, refetchOnMount: "always" });
  const orders: Order[] = ((data as unknown as { data?: Order[] })?.data || []);
  const [selectedStatuses, setSelectedStatuses] = useState<Record<string, BackendOrderStatus | "">>({});
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const handleStatusChange = (orderId: string, value: string) => {
    const nextStatus = toBackendOrderStatus(value);
    setSelectedStatuses((previous) => ({
      ...previous,
      [orderId]: nextStatus ?? "",
    }));
  };

  const handleUpdateStatus = async (order: Order) => {
    if (updatingOrderId) return;

    const nextStatus = selectedStatuses[order.id];
    const allowedStatuses = getNextStatuses(order.status);
    if (!nextStatus || !allowedStatuses.includes(nextStatus)) {
      toast.error("Please select a valid next status.");
      return;
    }

    setUpdatingOrderId(order.id);
    try {
      const response = await updateOrderStatus(order.id, nextStatus);

      queryClient.setQueryData<{ data?: Order[] } | undefined>(["manager-orders"], (previous) => {
        if (!previous?.data) return previous;
        return {
          ...previous,
          data: previous.data.map((existing) =>
            existing.id === order.id
              ? {
                  ...existing,
                  status: (response.data?.status || nextStatus).toUpperCase() as Order["status"],
                  paymentStatus: (response.data?.paymentStatus || existing.paymentStatus).toUpperCase() as Order["paymentStatus"],
                }
              : existing,
          ),
        };
      });

      setSelectedStatuses((previous) => ({ ...previous, [order.id]: "" }));
      toast.success(response.message || "Order status updated successfully.");
      await queryClient.invalidateQueries({ queryKey: ["manager-orders"] });
    } catch (updateError) {
      toast.error(updateError instanceof Error ? updateError.message : "Failed to update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Store Manager</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Manage Orders</h1>
        <p className="mt-2 text-muted-foreground">View and update orders for your assigned store.</p>
      </div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load orders."}</p>
        : orders.length === 0 ? <p className="text-muted-foreground">No orders found for your store.</p>
        : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/70 text-left text-muted-foreground">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const allowedStatuses = getNextStatuses(o.status);
                  const selectedStatus = selectedStatuses[o.id] ?? "";
                  const isUpdating = updatingOrderId === o.id;

                  return (
                    <tr key={o.id} className="border-b border-border/50 last:border-0">
                      <td className="py-4 pr-4 font-medium text-foreground">{o.orderNumber || `#${o.id.slice(0,8)}`}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{o.user?.name || o.shippingAddress?.name || "—"}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{formatDate(o.createdAt)}</td>
                      <td className="py-4 pr-4 font-medium">{formatPrice(o.total)}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{o.paymentStatus}</td>
                      <td className="py-4 pr-4">
                        <span className="inline-flex rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                          {formatStatusLabel(o.status)}
                        </span>
                      </td>
                      <td className="py-4">
                        {allowedStatuses.length === 0 ? (
                          <span className="text-xs text-muted-foreground">No further updates</span>
                        ) : (
                          <div className="flex min-w-[260px] items-center gap-2">
                            <select
                              value={selectedStatus}
                              onChange={(e) => handleStatusChange(o.id, e.target.value)}
                              disabled={isUpdating || updatingOrderId !== null}
                              className="h-10 flex-1 rounded-xl border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary disabled:opacity-60"
                              aria-label={`Update status for order ${o.orderNumber || o.id}`}
                            >
                              <option value="">Select next status</option>
                              {allowedStatuses.map((status) => (
                                <option key={status} value={status}>
                                  {STATUS_LABELS[status]}
                                </option>
                              ))}
                            </select>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => void handleUpdateStatus(o)}
                              disabled={isUpdating || updatingOrderId !== null || !selectedStatus}
                            >
                              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                              {isUpdating ? "Updating..." : "Update"}
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
