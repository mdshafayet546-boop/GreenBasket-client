"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Package } from "lucide-react";
import { toast } from "sonner";
import { cancelOrder, getMyOrders } from "@/lib/services/orders";
import { formatDate, formatPrice } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Order } from "@/types";

const CANCELLABLE_ORDER_STATUSES = new Set(["PENDING", "CONFIRMED"]);

function canCancelOrder(status: string) {
  return CANCELLABLE_ORDER_STATUSES.has((status || "").toUpperCase());
}

export default function CustomerOrdersPage() {
  const queryClient = useQueryClient();
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const { data: session } = useSession();
  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role);

  // /orders/my is authorize("customer"): never request it from another role.
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["my-orders"],
    queryFn: getMyOrders,
    refetchOnMount: "always",
    enabled: role === "customer",
  });

  const orders: Order[] = ((data as unknown as { data?: Order[] })?.data || []) as Order[];

  const handleCancelOrder = async (order: Order) => {
    if (!canCancelOrder(order.status) || cancellingOrderId) return;

    const confirmed = window.confirm("Are you sure you want to cancel this order?");
    if (!confirmed) return;

    setCancellingOrderId(order.id);
    try {
      const response = await cancelOrder(order.id);
      const cancelledOrder = response.data;

      queryClient.setQueryData<{ data?: Order[] } | undefined>(["my-orders"], (previous) => {
        if (!previous?.data) return previous;
        return {
          ...previous,
          data: previous.data.map((existing) =>
            existing.id === order.id
              ? {
                  ...existing,
                  status: (cancelledOrder?.status || "CANCELLED").toUpperCase() as Order["status"],
                  paymentStatus: (cancelledOrder?.paymentStatus || existing.paymentStatus).toUpperCase() as Order["paymentStatus"],
                }
              : existing,
          ),
        };
      });

      toast.success(response.message || "Order cancelled successfully.");
      await queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    } catch (cancelError) {
      const message = cancelError instanceof Error ? cancelError.message : "Failed to cancel order.";
      toast.error(message);
    } finally {
      setCancellingOrderId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Customer</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal">My Orders</h1>
        <p className="mt-2 text-muted-foreground">Track your order history and payment status.</p>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}</div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            <p className="font-medium">Failed to load orders.</p>
            <p className="text-sm mt-1">{error instanceof Error ? error.message : "Please try again."}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-[#f8faf7] p-12 text-center">
            <Package className="mx-auto h-8 w-8 text-primary/50" />
            <p className="mt-3 font-medium text-charcoal">No orders found</p>
            <p className="mt-1 text-sm text-muted-foreground">You haven&apos;t placed any orders yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/70 text-left text-muted-foreground">
                  <th className="py-3 pr-4 font-medium">Order</th>
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Items</th>
                  <th className="py-3 pr-4 font-medium">Total</th>
                  <th className="py-3 pr-4 font-medium">Payment</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isCancelling = cancellingOrderId === order.id;
                  const isCancellable = canCancelOrder(order.status);
                  return (
                    <tr key={order.id} className="border-b border-border/50 last:border-0">
                      <td className="py-4 pr-4 font-medium text-foreground">{order.orderNumber || `#${order.id.slice(0, 8)}`}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{formatDate(order.createdAt)}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{order.items?.length ?? 0}</td>
                      <td className="py-4 pr-4 font-medium text-foreground">{formatPrice(order.total)}</td>
                      <td className="py-4 pr-4"><StatusPill value={order.paymentStatus} /></td>
                      <td className="py-4 pr-4"><StatusPill value={order.status} /></td>
                      <td className="py-4">
                        {isCancellable ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                            disabled={isCancelling || cancellingOrderId !== null}
                            onClick={() => void handleCancelOrder(order)}
                          >
                            {isCancelling ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Cancelling...
                              </>
                            ) : (
                              "Cancel Order"
                            )}
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {order.status.toUpperCase() === "CANCELLED" ? "Cancelled" : "Not cancellable"}
                          </span>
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

function StatusPill({ value }: { value: string }) {
  const v = (value || "").toUpperCase();
  const styles: Record<string, string> = {
    PAID: "bg-emerald-50 text-emerald-700",
    DELIVERED: "bg-emerald-50 text-emerald-700",
    PENDING: "bg-amber-50 text-amber-700",
    UNPAID: "bg-amber-50 text-amber-700",
    PROCESSING: "bg-sky-50 text-sky-700",
    CONFIRMED: "bg-sky-50 text-sky-700",
    SHIPPED: "bg-indigo-50 text-indigo-700",
    CANCELLED: "bg-red-50 text-red-700",
    FAILED: "bg-red-50 text-red-700",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[v] || "bg-gray-100 text-gray-700"}`}>{v.replaceAll("_", " ") || "—"}</span>;
}
