"use client";

import { useQuery } from "@tanstack/react-query";
import { Package, CheckCircle2, AlertTriangle, XCircle, ShoppingCart, Clock, BadgeDollarSign } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { StatCard } from "@/components/dashboard/stat-card";
import { getManagerStats } from "@/lib/services/dashboard";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";
import type { DashboardStats } from "@/types";

type ManagerStats = DashboardStats & {
  availableProducts?: number;
  lowStockProducts?: number;
  outOfStockProducts?: number;
  completedOrders?: number;
  totalSales?: number;
  dailySales?: { month: string; revenue: number; orders: number }[];
};

export default function ManagerOverviewPage() {
  const { data: session } = useSession();
  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role);

  // Only store managers may hit /dashboard/manager/stats (backend enforces authorize("store_manager")).
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["manager-stats"],
    queryFn: getManagerStats,
    enabled: role === "store_manager",
  });

  const stats = data?.data as ManagerStats | undefined;

  if (isLoading) {
    return <div className="space-y-6"><div><h1 className="font-display text-3xl font-semibold text-charcoal">Store Manager Overview</h1></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:8}).map((_,i)=><Skeleton key={i} className="h-32 rounded-3xl" />)}</div></div>;
  }

  if (isError) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8">
        <h1 className="font-display text-2xl font-semibold text-charcoal">Store Manager Overview</h1>
        <p className="mt-3 text-red-700">Failed to load dashboard stats.</p>
        <p className="mt-1 text-sm text-red-600">{error instanceof Error ? error.message : "Make sure backend is running and this account is a store manager."}</p>
      </div>
    );
  }

  const salesData = stats?.monthlyRevenue || stats?.dailySales || [];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Dashboard</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">Store Manager Overview</h1>
        <p className="mt-2 text-muted-foreground">Manage your assigned store performance and orders.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Products" value={stats?.totalProducts ?? 0} icon={Package} tone="green" />
        <StatCard title="Available Products" value={stats?.availableProducts ?? 0} icon={CheckCircle2} tone="lime" />
        <StatCard title="Low Stock" value={stats?.lowStockProducts ?? 0} icon={AlertTriangle} tone="amber" />
        <StatCard title="Out of Stock" value={stats?.outOfStockProducts ?? 0} icon={XCircle} tone="amber" />
        <StatCard title="Total Orders" value={stats?.totalOrders ?? 0} icon={ShoppingCart} tone="blue" />
        <StatCard title="Pending Orders" value={stats?.pendingOrders ?? 0} icon={Clock} tone="amber" />
        <StatCard title="Completed Orders" value={stats?.completedOrders ?? 0} icon={CheckCircle2} tone="lime" />
        <StatCard title="Total Sales" value={formatPrice(Number(stats?.totalRevenue ?? stats?.totalSales ?? 0))} icon={BadgeDollarSign} tone="green" />
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-charcoal">Sales analytics</h2>
        <p className="text-sm text-muted-foreground mt-1">Revenue trend from your store.</p>
        <div className="mt-6 h-80">
          {salesData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2ed" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#1f6a45" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center rounded-2xl bg-[#f7f9f6] border border-dashed border-border text-muted-foreground">
              No sales data available yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
