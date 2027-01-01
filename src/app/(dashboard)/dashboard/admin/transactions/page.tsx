"use client";
import { useQuery } from "@tanstack/react-query";
import { getAdminTransactions } from "@/lib/services/dashboard";
import { formatDate, formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminTransactionsPage() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["admin-transactions"], queryFn: getAdminTransactions });
  const payload = (data as { data?: unknown })?.data;
  const txns: any[] = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { items?: unknown[] } | undefined)?.items)
      ? ((payload as { items: unknown[] }).items as any[])
      : [];
  return (
    <div className="space-y-6">
      <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Admin</p><h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Transactions</h1><p className="mt-2 text-muted-foreground">Review payment transactions.</p></div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load transactions."}</p>
        : txns.length === 0 ? <p className="text-muted-foreground">No transactions found.</p>
        : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border/70 text-left text-muted-foreground"><th className="py-3 pr-4">Transaction ID</th><th className="py-3 pr-4">Order</th><th className="py-3 pr-4">Customer</th><th className="py-3 pr-4">Amount</th><th className="py-3 pr-4">Status</th><th className="py-3">Date</th></tr></thead><tbody>{txns.map((t)=> <tr key={t.id || t.transactionId} className="border-b border-border/50 last:border-0"><td className="py-4 pr-4 font-medium">{t.transactionId || t.id?.slice?.(0,8) || "—"}</td><td className="py-4 pr-4 text-muted-foreground">{t.orderNumber || t.order?.orderNumber || "—"}</td><td className="py-4 pr-4 text-muted-foreground">{t.customer?.name || t.user?.name || "—"}</td><td className="py-4 pr-4">{formatPrice(Number(t.amount || t.total || 0))}</td><td className="py-4 pr-4 text-muted-foreground">{t.paymentStatus || t.status || "—"}</td><td className="py-4 text-muted-foreground">{t.createdAt ? formatDate(t.createdAt) : "—"}</td></tr>)}</tbody></table></div>}
      </div>
    </div>
  );
}
