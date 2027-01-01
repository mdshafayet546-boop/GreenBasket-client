/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Loader2, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getWishlist, removeFromWishlist } from "@/lib/services/wishlist";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";
import { useCart } from "@/providers/cart-provider";
import { formatPrice } from "@/lib/utils";
import type { WishlistItem } from "@/lib/services/wishlist";

export default function CustomerWishlistPage() {
  const queryClient = useQueryClient();
  const { addItem } = useCart();
  const { data: session } = useSession();
  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role);

  // Wishlist endpoints are authorize("customer"): never request them from another role.
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => getWishlist({ limit: 50 }),
    refetchOnMount: "always",
    enabled: role === "customer",
  });

  const items: WishlistItem[] = ((data as unknown as { data?: WishlistItem[] })?.data || []) as WishlistItem[];

  const removeMutation = useMutation({
    mutationFn: (productId: string) => removeFromWishlist(productId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      await queryClient.invalidateQueries({ queryKey: ["wishlist-ids"] });
    },
  });

  const handleRemove = async (productId: string) => {
    try {
      await removeMutation.mutateAsync(productId);
      toast.success("Removed from wishlist");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to remove item");
    }
  };

  const handleAddToCart = (item: WishlistItem) => {
    const p = item.product as any;
    if (!p) return;
    if (p.stock <= 0 || p.isAvailable === false) {
      toast.error("This product is currently unavailable");
      return;
    }
    const storeId = typeof p.storeId === "object" ? (p.storeId?._id || p.storeId?.id || "") : (p.storeId || "");
    const result = addItem({
      productId: p._id || p.id,
      name: p.name,
      price: Number(p.discountedPrice ?? p.regularPrice ?? 0),
      image: p.image,
      stock: p.stock,
      unit: p.unit,
      storeId: String(storeId),
    }, 1);
    // addItem shows its own toast; only report explicit failure cases where needed.
    if (!result.ok && result.reason === "store_mismatch") {
      // toast already shown by cart provider
      return;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Customer</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal">My Wishlist</h1>
          <p className="mt-2 text-muted-foreground">Save products you love and add them to cart anytime.</p>
        </div>
        <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Refresh
        </Button>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 w-full rounded-2xl" />)}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            <p className="font-medium">Failed to load wishlist.</p>
            <p className="mt-1 text-sm">{error instanceof Error ? error.message : "Please try again."}</p>
            <Button variant="outline" className="mt-4" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-[#f8faf7] p-12 text-center">
            <Heart className="mx-auto h-8 w-8 text-primary/50" />
            <p className="mt-3 font-medium text-charcoal">Your wishlist is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">Browse products and tap the heart to save them for later.</p>
            <Link href="/shop" className="inline-block mt-5"><Button>Browse products</Button></Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => {
              const p = item.product as any;
              const id = p?._id || p?.id;
              const price = Number(p?.discountedPrice ?? p?.regularPrice ?? 0);
              const outOfStock = !p?.isAvailable || (p?.stock ?? 0) <= 0;
              return (
                <div key={item.id} className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm flex flex-col">
                  <Link href={`/products/${p?.slug || id}`} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#f7f9f5]">
                      <Image src={p?.image || "/placeholder.png"} alt={p?.name || "Product"} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                    </div>
                  </Link>
                  <div className="mt-4 flex-1">
                    <Link href={`/products/${p?.slug || id}`} className="font-semibold text-charcoal hover:text-primary line-clamp-2">{p?.name}</Link>
                    <p className="mt-1 text-sm text-muted-foreground">{p?.unit}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="font-semibold text-primary">{formatPrice(price)}</span>
                      {p?.discountedPrice ? <span className="text-xs text-muted-foreground line-through">{formatPrice(p.regularPrice)}</span> : null}
                    </div>
                    <p className={`mt-2 text-xs font-medium ${outOfStock ? "text-red-600" : "text-emerald-700"}`}>
                      {outOfStock ? "Out of stock" : `In stock (${p?.stock ?? 0} available)`}
                    </p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button className="flex-1" size="sm" onClick={() => handleAddToCart(item)} disabled={outOfStock}>
                      <ShoppingCart className="h-4 w-4" />
                      Add to cart
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => void handleRemove(String(id))}
                      disabled={removeMutation.isPending}
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
