"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ShoppingCart, Clock, CheckCircle2, XCircle, Package, ArrowRight } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { getCustomerStats } from "@/lib/services/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { formatPrice, formatDate } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";
import type { DashboardStats, Order } from "@/types";

type CustomerStats = DashboardStats & {
  recentOrders?: Order[];
  completedOrders?: number;
  cancelledOrders?: number;
  deliveredOrders?: number;
};

export default function CustomerOverviewPage() {
  const { data: session } = useSession();
  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role);

  // Only customers may hit /dashboard/customer/stats (backend enforces authorize("customer")).
  // Never issue this request from another role, even if this page is briefly mounted
  // because of a stale/missing session role.
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["customer-stats"],
    queryFn: getCustomerStats,
    enabled: role === "customer",
  });

  const stats = data?.data as CustomerStats | undefined;
  const recentOrders: Order[] = stats?.recentOrders ?? [];

  if (isLoading) {
    return <div className="space-y-6"><h1 className="font-display text-3xl font-semibold text-charcoal">My Dashboard</h1><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-32 rounded-3xl" />)}</div></div>;
  }

  if (isError) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8">
        <h1 className="font-display text-2xl font-semibold text-charcoal">My Dashboard</h1>
        <p className="mt-3 text-red-700">Failed to load your dashboard.</p>
        <p className="mt-1 text-sm text-red-600">{error instanceof Error ? error.message : "Please make sure you are logged in."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Dashboard</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">Welcome back!</h1>
          <p className="mt-2 text-muted-foreground">Track your orders and manage your GreenBasket account.</p>
        </div>
        <Link href="/shop">
          <Button className="group">Shop now <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Orders" value={stats?.totalOrders ?? 0} icon={ShoppingCart} tone="green" />
        <StatCard title="Pending Orders" value={stats?.pendingOrders ?? 0} icon={Clock} tone="amber" />
        <StatCard title="Completed Orders" value={stats?.completedOrders ?? stats?.deliveredOrders ?? 0} icon={CheckCircle2} tone="lime" />
        <StatCard title="Cancelled Orders" value={stats?.cancelledOrders ?? 0} icon={XCircle} tone="amber" />
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-charcoal">Recent orders</h2>
            <p className="text-sm text-muted-foreground mt-1">Your latest grocery orders.</p>
          </div>
          <Link href="/dashboard/customer/orders" className="text-sm font-semibold text-primary hover:underline">View all</Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-[#f8faf7] p-10 text-center">
            <Package className="mx-auto h-8 w-8 text-primary/50" />
            <p className="mt-3 font-medium text-charcoal">No orders yet</p>
            <p className="mt-1 text-sm text-muted-foreground">When you place an order, it will appear here.</p>
            <Link href="/shop" className="inline-block mt-5"><Button variant="outline">Start shopping</Button></Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/70 text-left text-muted-foreground">
                  <th className="py-3 pr-4 font-medium">Order</th>
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Total</th>
                  <th className="py-3 pr-4 font-medium">Payment</th>
                  <th className="py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border/50 last:border-0">
                    <td className="py-4 pr-4 font-medium text-foreground">{order.orderNumber || `#${order.id.slice(0, 8)}`}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{formatDate(order.createdAt)}</td>
                    <td className="py-4 pr-4 font-medium text-foreground">{formatPrice(order.total)}</td>
                    <td className="py-4 pr-4"><StatusPill value={order.paymentStatus} /></td>
                    <td className="py-4"><StatusPill value={order.status} /></td>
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

function StatusPill({ value }: { value: string }) {
  const v = (value || "").toUpperCase();
  const styles: Record<string, string> = {
    PAID: "bg-emerald-50 text-emerald-700",
    DELIVERED: "bg-emerald-50 text-emerald-700",
    COMPLETED: "bg-emerald-50 text-emerald-700",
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
