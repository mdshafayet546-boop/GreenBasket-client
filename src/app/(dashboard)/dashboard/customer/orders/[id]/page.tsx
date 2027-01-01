/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Package, RotateCcw, Truck, CheckCircle2, Clock, XCircle, MapPin, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrderById, cancelOrder } from "@/lib/services/orders";
import { getProductById } from "@/lib/services/catalog";
import { useCart } from "@/providers/cart-provider";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

const STATUS_STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "READY_FOR_DELIVERY", "OUT_FOR_DELIVERY", "DELIVERED"] as const;

function statusIndex(status: string) {
  const idx = STATUS_STEPS.indexOf(status.toUpperCase() as any);
  return idx;
}

function label(status: string) {
  return (status || "").replaceAll("_", " ");
}

export default function CustomerOrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addItem } = useCart();

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["order", id],
    queryFn: () => getOrderById(id as string),
    enabled: !!id,
    refetchOnMount: "always",
  });

  const order = (data as any)?.data as (Order & {
    _id?: string;
    orderNumber?: string;
    items?: any[];
    subtotal?: number;
    deliveryCharge?: number;
    discount?: number;
    totalAmount?: number;
    deliveryAddress?: string;
    deliveryName?: string;
    contactNumber?: string;
    notes?: string;
    cancelReason?: string | null;
    transactionId?: any;
    storeId?: any;
    createdAt: string;
    updatedAt: string;
  }) | undefined;

  const cancelMutation = useMutation({
    mutationFn: () => cancelOrder(order!.id, "Cancelled by customer"),
    onSuccess: async () => {
      toast.success("Order cancelled");
      await queryClient.invalidateQueries({ queryKey: ["order", id] });
      await queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to cancel order"),
  });

  const reorderMutation = useMutation({
    mutationFn: async () => {
      if (!order?.items?.length) return { added: 0, skipped: ["No items"] };
      let added = 0;
      const skipped: string[] = [];
      for (const item of order.items as any[]) {
        const productId = String(item.productId?._id || item.productId?.id || item.productId || "");
        if (!/^[a-fA-F0-9]{24}$/.test(productId)) {
          skipped.push(item.name || "Item");
          continue;
        }
        try {
          const p = await getProductById(productId);
          if (!p || (p as any).isAvailable === false || (p as any).stock <= 0) {
            skipped.push(`${item.name} (unavailable)`);
            continue;
          }
          const stock = Number((p as any).stock ?? 0);
          const requested = Math.max(1, Number(item.quantity || 1));
          const qty = Math.min(requested, stock);
          if (qty <= 0) {
            skipped.push(`${item.name} (out of stock)`);
            continue;
          }
          const price = Number((p as any).discountedPrice ?? (p as any).discountPrice ?? (p as any).regularPrice ?? (p as any).price ?? item.unitPrice ?? 0);
          const storeId = typeof (p as any).storeId === "object" ? String((p as any).storeId?._id || (p as any).storeId?.id || "") : String((p as any).storeId || "");
          const result = addItem({
            productId,
            name: (p as any).name || item.name,
            price,
            image: (p as any).image || item.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop",
            unit: (p as any).unit || item.unit || "",
            stock,
            storeId,
          }, qty);
          if (result.ok) {
            added += 1;
            if (qty < requested) skipped.push(`${item.name} (only ${qty} added of ${requested})`);
          } else {
            const reason =
              result.reason === "store_mismatch"
                ? "different store in cart"
                : result.reason === "max_stock"
                  ? "already at max stock in cart"
                  : result.reason === "out_of_stock"
                    ? "out of stock"
                    : "could not be added";
            skipped.push(`${item.name} (${reason})`);
          }
        } catch {
          skipped.push(`${item.name} (unavailable)`);
        }
      }
      return { added, skipped };
    },
    onSuccess: ({ added, skipped }) => {
      if (added > 0) toast.success(`Added ${added} item(s) to cart`);
      if (skipped.length > 0) toast.info(`Some items not fully added: ${skipped.slice(0, 2).join(", ")}${skipped.length > 2 ? "…" : ""}`);
      if (added > 0) router.push("/cart");
      if (added === 0 && skipped.length > 0) toast.error("No items could be reordered right now.");
    },
    onError: (e: any) => toast.error(e?.message || "Failed to reorder"),
  });

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-10 w-48" /><Skeleton className="h-64 w-full rounded-3xl" /><Skeleton className="h-64 w-full rounded-3xl" /></div>;
  }

  if (isError || !order) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8">
        <h1 className="font-display text-2xl font-semibold text-charcoal">Order not found</h1>
        <p className="mt-2 text-red-700">{error instanceof Error ? error.message : "Could not load this order."}</p>
        <div className="mt-4 flex gap-3">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>Retry</Button>
          <Link href="/dashboard/customer/orders"><Button>Back to orders</Button></Link>
        </div>
      </div>
    );
  }

  const status = String(order.status || "").toUpperCase();
  const isCancelled = status === "CANCELLED";
  const currentIdx = statusIndex(status);
  const canCancel = ["PENDING", "CONFIRMED"].includes(status);
  const storeName = typeof order.storeId === "object" ? (order.storeId?.name || "Store") : "Store";
  const orderIdLabel = order.orderNumber || `#${order.id.slice(0, 8)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/dashboard/customer/orders" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary mb-3">
            <ArrowLeft className="h-4 w-4" /> Back to my orders
          </Link>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Order details</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal">{orderIdLabel}</h1>
          <p className="mt-2 text-muted-foreground">Placed on {formatDate(order.createdAt)} • {storeName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => reorderMutation.mutate()} disabled={reorderMutation.isPending}>
            {reorderMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
            Reorder
          </Button>
          {canCancel && (
            <Button
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
              onClick={() => { if (window.confirm("Cancel this order?")) cancelMutation.mutate(); }}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
              Cancel order
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-charcoal">Order tracking</h2>
          <p className="mt-1 text-sm text-muted-foreground">Status is based on real order updates.</p>

          {isCancelled ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
              <div className="flex items-center gap-3 text-red-700">
                <XCircle className="h-5 w-5" />
                <p className="font-semibold">Order cancelled</p>
              </div>
              <p className="mt-2 text-sm text-red-700/90">
                {order.cancelReason || "This order was cancelled."}
              </p>
              <p className="mt-2 text-xs text-red-700/80">Last updated: {formatDate(order.updatedAt)}</p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {STATUS_STEPS.map((step, idx) => {
                const done = currentIdx >= idx && currentIdx !== -1;
                const current = currentIdx === idx;
                const Icon = step === "DELIVERED" ? CheckCircle2 : step === "OUT_FOR_DELIVERY" ? Truck : step === "PENDING" ? Clock : Package;
                return (
                  <div key={step} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-full border ${done ? "bg-primary text-white border-primary" : "bg-white text-muted-foreground border-border"}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      {idx < STATUS_STEPS.length - 1 && <div className={`mt-1 h-8 w-px ${currentIdx > idx ? "bg-primary" : "bg-border"}`} />}
                    </div>
                    <div className="pb-2">
                      <p className={`font-medium ${done ? "text-foreground" : "text-muted-foreground"}`}>{label(step)} {current ? <span className="ml-2 text-xs rounded-full bg-primary/10 text-primary px-2 py-0.5">Current</span> : null}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {step === "PENDING" ? `Placed: ${formatDate(order.createdAt)}` : current ? `Last updated: ${formatDate(order.updatedAt)}` : done ? "Completed" : "Waiting"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <p className="mt-6 text-xs text-muted-foreground">Note: Only actual order status and timestamps are shown. Per-stage timestamps are not stored by the current system.</p>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-charcoal">Delivery & payment</h2>
            <div className="mt-4 space-y-4 text-sm">
              <div className="flex gap-3">
                <MapPin className="h-4 w-4 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">{order.deliveryName || (order as any).shippingAddress?.name}</p>
                  <p className="text-muted-foreground">{order.contactNumber || (order as any).shippingAddress?.phone}</p>
                  <p className="text-muted-foreground mt-1">{order.deliveryAddress || (order as any).shippingAddress?.address}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CreditCard className="h-4 w-4 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">Payment: {String(order.paymentMethod || "").toUpperCase()}</p>
                  <p className="text-muted-foreground">Payment status: {String(order.paymentStatus || "").toUpperCase()}</p>
                  <p className="text-muted-foreground">Order status: {status}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-charcoal">Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(Number(order.subtotal ?? order.total ?? 0))}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{formatPrice(Number(order.deliveryCharge ?? 0))}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span>-{formatPrice(Number(order.discount ?? 0))}</span></div>
              <div className="flex justify-between border-t border-border/70 pt-2 font-semibold text-foreground"><span>Total</span><span className="text-primary">{formatPrice(Number(order.totalAmount ?? order.total ?? 0))}</span></div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-charcoal">Items</h2>
        <div className="mt-4 divide-y divide-border/60">
          {(order.items || []).map((item: any, idx: number) => (
            <div key={`${item.productId?._id || item.productId || idx}-${idx}`} className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="font-medium text-foreground truncate">{item.name}</p>
                <p className="text-sm text-muted-foreground">{item.quantity} × {formatPrice(Number(item.unitPrice || 0))}{item.unit ? ` • ${item.unit}` : ""}</p>
              </div>
              <p className="font-medium text-foreground">{formatPrice(Number(item.lineTotal || (item.unitPrice * item.quantity) || 0))}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
