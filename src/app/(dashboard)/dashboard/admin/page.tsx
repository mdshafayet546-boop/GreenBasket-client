"use client";

import { useQuery } from "@tanstack/react-query";
import { Users, Store, Package, ShoppingCart, Clock, CheckCircle2, DollarSign, UserCog } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { StatCard } from "@/components/dashboard/stat-card";
import { getAdminStats } from "@/lib/services/dashboard";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";

const COLORS = ["#1f6a45", "#b9dd5b", "#f59e0b", "#ef4444", "#60a5fa", "#8b5cf6"];

type MonthlyRevenuePoint = {
  month: string;
  revenue: number;
  orders?: number;
  successfulPayments?: number;
  orderValue?: number;
};

type OrderStatusPoint = {
  status: string;
  count: number;
};

type TopProductPoint = {
  productId?: string | null;
  name: string;
  totalSold: number;
  revenue: number;
};

type AdminStatsResponse = {
  totalCustomers?: number;
  totalStoreManagers?: number;
  totalManagers?: number;
  totalStores?: number;
  totalProducts?: number;
  totalOrders?: number;
  pendingOrders?: number;
  deliveredOrders?: number;
  totalRevenue?: number;
  monthlyRevenue?: MonthlyRevenuePoint[];
  revenueByMonth?: MonthlyRevenuePoint[];
  ordersByStatus?: OrderStatusPoint[];
  topProducts?: TopProductPoint[];
};

export default function AdminOverviewPage() {
  const { data: session } = useSession();
  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role);

  // Only admins may hit /dashboard/admin/stats (backend enforces authorize("admin")).
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: getAdminStats,
    enabled: role === "admin",
  });

  const stats = ((data as { data?: AdminStatsResponse } | undefined)?.data) ?? {};

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-charcoal">Admin Overview</h1>
          <p className="mt-2 text-muted-foreground">Monitor your marketplace performance.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8">
        <h1 className="font-display text-2xl font-semibold text-charcoal">Admin Overview</h1>
        <p className="mt-3 text-red-700">Failed to load dashboard stats.</p>
        <p className="mt-1 text-sm text-red-600">{error instanceof Error ? error.message : "Please make sure the backend is running and you are logged in as admin."}</p>
      </div>
    );
  }

  const monthly = stats.monthlyRevenue || stats.revenueByMonth || [];
  const statusData = stats.ordersByStatus || [];
  const topProducts = stats.topProducts || [];
  const hasRevenueData = monthly.some((item) => item.revenue > 0 || (item.orders ?? 0) > 0);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Dashboard</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">Admin Overview</h1>
        <p className="mt-2 text-muted-foreground">Track customers, stores, orders, and revenue in one place.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Customers" value={stats.totalCustomers ?? 0} icon={Users} tone="green" />
        <StatCard title="Store Managers" value={stats.totalStoreManagers ?? stats.totalManagers ?? 0} icon={UserCog} tone="lime" />
        <StatCard title="Total Stores" value={stats.totalStores ?? 0} icon={Store} tone="blue" />
        <StatCard title="Total Products" value={stats.totalProducts ?? 0} icon={Package} tone="amber" />
        <StatCard title="Total Orders" value={stats.totalOrders ?? 0} icon={ShoppingCart} tone="green" />
        <StatCard title="Pending Orders" value={stats.pendingOrders ?? 0} icon={Clock} tone="amber" />
        <StatCard title="Delivered Orders" value={stats.deliveredOrders ?? 0} icon={CheckCircle2} tone="lime" />
        <StatCard title="Total Revenue" value={formatPrice(Number(stats.totalRevenue ?? 0))} icon={DollarSign} tone="green" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-charcoal">Revenue overview</h2>
          <p className="text-sm text-muted-foreground mt-1">Monthly successful-payment revenue (last 6 months).</p>
          <div className="mt-6 h-80">
            {monthly.length > 0 && hasRevenueData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf2ed" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#1f6a45" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center rounded-2xl bg-[#f7f9f6] border border-dashed border-border text-muted-foreground">
                No revenue chart data available yet.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-charcoal">Order status</h2>
          <p className="text-sm text-muted-foreground mt-1">Distribution of orders by status.</p>
          <div className="mt-6 h-80">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="count" nameKey="status" outerRadius={100} label>
                    {statusData.map((entry, index) => (
                      <Cell key={`${entry.status}-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center rounded-2xl bg-[#f7f9f6] border border-dashed border-border text-muted-foreground text-center px-4">
                No order status data available yet.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-charcoal">Top products</h2>
        <p className="text-sm text-muted-foreground mt-1">Most ordered products (excluding cancelled orders).</p>
        {topProducts.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/70 text-left text-muted-foreground">
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Units sold</th>
                  <th className="py-3">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product) => (
                  <tr key={`${product.productId || product.name}`} className="border-b border-border/50 last:border-0">
                    <td className="py-4 pr-4 font-medium text-foreground">{product.name}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{product.totalSold}</td>
                    <td className="py-4 text-muted-foreground">{formatPrice(product.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-border bg-[#f7f9f6] p-8 text-center text-muted-foreground">
            No product order analytics available yet.
          </div>
        )}
      </div>
    </div>
  );
}
