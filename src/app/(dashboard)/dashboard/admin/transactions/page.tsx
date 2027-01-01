"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAdminTransactions, type AdminTransactionFilters } from "@/lib/services/dashboard";
import { formatDate, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type TransactionStatusFilter = "" | NonNullable<AdminTransactionFilters["status"]>;
type PaymentMethodFilter = "" | NonNullable<AdminTransactionFilters["paymentMethod"]>;

type TransactionRecord = Record<string, unknown>;

const STATUS_OPTIONS: Array<{ value: TransactionStatusFilter; label: string }> = [
  { value: "", label: "All statuses" },
  { value: "initiated", label: "Initiated" },
  { value: "pending", label: "Pending" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

const PAYMENT_METHOD_OPTIONS: Array<{ value: PaymentMethodFilter; label: string }> = [
  { value: "", label: "All payment methods" },
  { value: "cod", label: "Cash on Delivery" },
  { value: "sslcommerz", label: "SSLCommerz" },
];

function asRecord(value: unknown): TransactionRecord | undefined {
  return value && typeof value === "object" ? (value as TransactionRecord) : undefined;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function getTransactionId(txn: TransactionRecord): string {
  const id = asString(txn.id) ?? asString(txn._id);
  const transactionId = asString(txn.transactionId);
  return transactionId || id || "unknown";
}

function getOrderNumber(txn: TransactionRecord): string {
  const direct = asString(txn.orderNumber);
  if (direct) return direct;
  const order = asRecord(txn.order) ?? asRecord(txn.orderId);
  return asString(order?.orderNumber) || "—";
}

function getCustomerName(txn: TransactionRecord): string {
  const customer = asRecord(txn.customer) ?? asRecord(txn.customerId) ?? asRecord(txn.user);
  return asString(customer?.name) || "—";
}

function getAmount(txn: TransactionRecord): number {
  const amount = txn.amount ?? txn.total;
  const numeric = typeof amount === "number" ? amount : Number(amount ?? 0);
  return Number.isFinite(numeric) ? numeric : 0;
}

function getStatus(txn: TransactionRecord): string {
  return asString(txn.paymentStatus) || asString(txn.status) || "—";
}

function getCreatedAt(txn: TransactionRecord): string | undefined {
  return asString(txn.createdAt);
}

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState<TransactionStatusFilter>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodFilter>("");
  const [appliedFilters, setAppliedFilters] = useState<AdminTransactionFilters>({});

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["admin-transactions", appliedFilters],
    queryFn: () => getAdminTransactions(appliedFilters),
  });

  const payload = (data as { data?: unknown })?.data;
  const txns: TransactionRecord[] = Array.isArray(payload)
    ? (payload as TransactionRecord[])
    : Array.isArray((payload as { items?: unknown[] } | undefined)?.items)
      ? ((payload as { items: unknown[] }).items as TransactionRecord[])
      : [];

  const hasActiveFilters = Boolean(appliedFilters.status || appliedFilters.paymentMethod);

  const applyFilters = () => {
    setAppliedFilters({
      ...(status ? { status } : {}),
      ...(paymentMethod ? { paymentMethod } : {}),
    });
  };

  const resetFilters = () => {
    setStatus("");
    setPaymentMethod("");
    setAppliedFilters({});
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Admin</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Transactions</h1>
        <p className="mt-2 text-muted-foreground">Review payment transactions.</p>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[520px]">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-foreground">Payment status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TransactionStatusFilter)}
                className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
                aria-label="Filter by payment status"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value || "all-status"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2 text-sm">
              <span className="font-medium text-foreground">Payment method</span>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodFilter)}
                className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
                aria-label="Filter by payment method"
              >
                {PAYMENT_METHOD_OPTIONS.map((option) => (
                  <option key={option.value || "all-method"} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={resetFilters} disabled={isFetching && !hasActiveFilters && !status && !paymentMethod}>
              Reset
            </Button>
            <Button type="button" onClick={applyFilters} disabled={isFetching}>
              {isFetching ? "Applying..." : "Apply Filters"}
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        ) : isError ? (
          <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load transactions."}</p>
        ) : txns.length === 0 ? (
          <p className="text-muted-foreground">
            {hasActiveFilters ? "No transactions found for the selected filters." : "No transactions found."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/70 text-left text-muted-foreground">
                  <th className="py-3 pr-4">Transaction ID</th>
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {txns.map((t) => {
                  const createdAt = getCreatedAt(t);
                  return (
                    <tr key={getTransactionId(t)} className="border-b border-border/50 last:border-0">
                      <td className="py-4 pr-4 font-medium">{asString(t.transactionId) || asString(t.id)?.slice(0, 8) || "—"}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{getOrderNumber(t)}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{getCustomerName(t)}</td>
                      <td className="py-4 pr-4">{formatPrice(getAmount(t))}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{getStatus(t)}</td>
                      <td className="py-4 text-muted-foreground">{createdAt ? formatDate(createdAt) : "—"}</td>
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
