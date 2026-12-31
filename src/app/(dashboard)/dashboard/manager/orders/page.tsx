"use client";

import { useQuery } from "@tanstack/react-query";
import { getManagerOrders } from "@/lib/services/dashboard";
import { formatDate, formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { Order } from "@/types";

export default function ManagerOrdersPage() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["manager-orders"], queryFn: getManagerOrders });
  const orders: Order[] = ((data as unknown as { data?: Order[] })?.data || []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Store Manager</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Manage Orders</h1>
        <p className="mt-2 text-muted-foreground">View and track orders for your assigned store.</p>
      </div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load orders."}</p>
        : orders.length === 0 ? <p className="text-muted-foreground">No orders found for your store.</p>
        : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border/70 text-left text-muted-foreground"><th className="py-3 pr-4">Order</th><th className="py-3 pr-4">Customer</th><th className="py-3 pr-4">Date</th><th className="py-3 pr-4">Amount</th><th className="py-3 pr-4">Payment</th><th className="py-3">Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-border/50 last:border-0">
                    <td className="py-4 pr-4 font-medium text-foreground">{o.orderNumber || `#${o.id.slice(0,8)}`}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{o.user?.name || o.shippingAddress?.name || "—"}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{formatDate(o.createdAt)}</td>
                    <td className="py-4 pr-4 font-medium">{formatPrice(o.total)}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{o.paymentStatus}</td>
                    <td className="py-4 text-muted-foreground">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
