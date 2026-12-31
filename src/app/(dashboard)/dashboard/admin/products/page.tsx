"use client";
import { useQuery } from "@tanstack/react-query";
import { getAdminProducts } from "@/lib/services/dashboard";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@/types";

export default function AdminProductsPage() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["admin-products"], queryFn: getAdminProducts });
  const products: Product[] = ((data as any)?.data || []);
  return (
    <div className="space-y-6">
      <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Admin</p><h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Products</h1><p className="mt-2 text-muted-foreground">View all products across stores.</p></div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load products."}</p>
        : products.length === 0 ? <p className="text-muted-foreground">No products found.</p>
        : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border/70 text-left text-muted-foreground"><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Category</th><th className="py-3 pr-4">Price</th><th className="py-3 pr-4">Stock</th><th className="py-3">Store</th></tr></thead><tbody>{products.map((p)=> <tr key={p.id} className="border-b border-border/50 last:border-0"><td className="py-4 pr-4 font-medium">{p.name}</td><td className="py-4 pr-4 text-muted-foreground">{p.category?.name || "—"}</td><td className="py-4 pr-4">{formatPrice(p.discountPrice ?? p.price)}</td><td className="py-4 pr-4 text-muted-foreground">{p.stock}</td><td className="py-4 text-muted-foreground">{p.store?.name || "—"}</td></tr>)}</tbody></table></div>}
      </div>
    </div>
  );
}
